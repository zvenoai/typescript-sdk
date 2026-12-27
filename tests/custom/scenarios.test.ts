import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZvenoAI, ZvenoAIClient, ZvenoAIEnvironment, ZvenoAIError } from '../../src';
import { CHAT_COMPLETION, MockServer, SSE } from './mock-server';

let server: MockServer;
beforeEach(async () => {
  server = await new MockServer().start();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await server.stop();
});

const messages = [{ role: 'user' as const, content: 'hi' }];
const KEY = {
  label: 'prod',
  limit: null,
  limit_reset: null,
  limit_remaining: null,
  include_byok_in_limit: false,
  usage: 150.5,
  usage_daily: 1,
  usage_weekly: 2,
  usage_monthly: 3,
  byok_usage: 0,
  byok_usage_daily: 0,
  byok_usage_weekly: 0,
  byok_usage_monthly: 0,
  is_free_tier: false,
  is_management_key: false,
  is_provisioning_key: false,
  expires_at: null,
  rate_limit: { requests: -1, interval: '10s', note: 'deprecated' },
  currency: 'RUB',
  balance: 1000,
};

describe('ZvenoAI SDK', () => {
  it('targets production and reads ZVENOAI_API_KEY', async () => {
    expect(ZvenoAIEnvironment.Production).toBe('https://api.zveno.ai');
    vi.stubEnv('ZVENOAI_API_KEY', 'zv-env');
    server.on('GET', '/v1/key', { data: KEY });
    await new ZvenoAIClient({ baseUrl: server.url }).key.get();
    expect(server.last.headers['authorization']).toBe('Bearer zv-env');
  });

  it('sends typed provider routing and fallback models in chat', async () => {
    server.on('POST', '/v1/chat/completions', CHAT_COMPLETION);
    const client = new ZvenoAIClient({ apiKey: 'zv-test', baseUrl: server.url });
    const out = await client.chat.send({
      model: 'anthropic/claude-sonnet-4.5',
      models: ['openai/gpt-5'],
      messages,
      provider: { zdr: true, sort: 'price', max_price: { prompt: 0.5 } },
    });
    expect(out.choices[0]!.message.content).toBe('ок');
    expect(server.last.json.provider).toEqual({ zdr: true, sort: 'price', max_price: { prompt: 0.5 } });
    expect(server.last.json.models).toEqual(['openai/gpt-5']);
    expect(server.last.headers['authorization']).toBe('Bearer zv-test');
  });

  it('streams chat chunks', async () => {
    const chunk = (content: string) => ({
      id: 'g',
      object: 'chat.completion.chunk',
      created: 1,
      model: 'm/x',
      choices: [{ index: 0, delta: { content }, finish_reason: null }],
    });
    server.on('POST', '/v1/chat/completions', new SSE([chunk('при'), chunk('вет')]));
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url });
    let text = '';
    for await (const c of await client.chat.sendStream({ model: 'm/x', messages })) {
      text += c.choices[0]?.delta?.content ?? '';
    }
    expect(text).toBe('привет');
    expect(server.last.json.stream).toBe(true);
  });

  it('exposes a mid-stream error on the last chat chunk', async () => {
    const chunk = {
      id: 'g',
      object: 'chat.completion.chunk',
      created: 1,
      model: 'm/x',
      choices: [{ index: 0, delta: { content: 'при' }, finish_reason: null }],
    };
    const failed = {
      ...chunk,
      choices: [{ index: 0, delta: { content: '' }, finish_reason: 'error' }],
      error: { code: 502, message: 'upstream connection reset' },
    };
    server.on('POST', '/v1/chat/completions', new SSE([chunk, failed]));
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url });
    const chunks: ZvenoAI.ChatCompletionStreamChunk[] = [];
    for await (const c of await client.chat.sendStream({ model: 'm/x', messages })) {
      chunks.push(c);
    }
    expect(chunks[0]?.error).toBeUndefined();
    expect(chunks.at(-1)?.choices[0]?.finish_reason).toBe('error');
    expect(chunks.at(-1)?.error?.code).toBe(502);
    expect(chunks.at(-1)?.error?.message).toBe('upstream connection reset');
  });

  it('streams Responses events until [DONE], including error events', async () => {
    const response = { id: 'r', object: 'response', created_at: 1, model: 'm/x', output: [], status: 'in_progress' };
    server.on(
      'POST',
      '/v1/responses',
      new SSE([
        { type: 'response.created', sequence_number: 0, response },
        { type: 'response.output_text.delta', sequence_number: 1, output_index: 0, content_index: 0, delta: 'при' },
        { type: 'response.output_text.delta', sequence_number: 2, output_index: 0, content_index: 0, delta: 'вет' },
        { type: 'error', error: { code: 'rate_limit_exceeded', message: 'slow down' } },
      ]),
    );
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url });
    const events: ZvenoAI.ResponsesStreamEvent[] = [];
    for await (const e of await client.responses.sendStream({ model: 'm/x', input: 'hi' })) {
      events.push(e);
    }
    expect(events.map((e) => e.type)).toEqual([
      'response.created',
      'response.output_text.delta',
      'response.output_text.delta',
      'error',
    ]);
    expect(events.map((e) => e.delta ?? '').join('')).toBe('привет');
    expect(events.at(-1)?.error?.message).toBe('slow down');
    expect(events[0]?.response?.usage).toBeUndefined();
    expect(events[0]?.response?.status).toBe('in_progress');
    expect(server.last.json.stream).toBe(true);
    expect(server.last.json.input).toBe('hi');
  });

  it('streams Anthropic Messages events with named SSE and no [DONE]', async () => {
    const events = [
      { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'anthropic/claude-sonnet-4.5', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 5, output_tokens: 0 } } },
      { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
      { type: 'ping' },
      { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'при' } },
      { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'вет' } },
      { type: 'content_block_stop', index: 0 },
      { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 2 } },
      { type: 'message_stop' },
    ];
    server.on('POST', '/v1/messages', new SSE(events, true));
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url });
    const got: ZvenoAI.AnthropicMessagesStreamEvent[] = [];
    for await (const e of await client.messages.sendStream({
      model: 'anthropic/claude-sonnet-4.5',
      max_tokens: 64,
      messages: [{ role: 'user', content: 'hi' }],
    })) {
      got.push(e);
    }
    expect(got.map((e) => e.type)).toEqual(events.map((e) => e.type));
    expect(got[0]?.message?.id).toBe('msg_1');
    expect(got.filter((e) => e.type === 'content_block_delta').map((e) => e.delta?.text ?? '').join('')).toBe('привет');
    expect(got.at(-2)?.delta?.stop_reason).toBe('end_turn');
    expect(got.at(-2)?.usage?.output_tokens).toBe(2);
    expect(server.last.json.stream).toBe(true);
  });

  it('reads key, generation and model providers', async () => {
    server.on('GET', '/v1/key', { data: KEY });
    server.on('GET', '/v1/generation', {
      data: { id: 'gen-1', model: 'openai/gpt-5', provider: 'openai', total_cost: '1.2345', currency: 'RUB', created_at: 'x', status: 'success' },
    });
    const route = { provider: 'DeepInfra', context_length: 131072, pricing: { base: { prompt_per_1k: '0.3', completion_per_1k: '1.5' } } };
    server.on('GET', '/v1/models/anthropic/claude-sonnet-4.5/providers', {
      model_id: '1',
      model_slug: 'anthropic/claude-sonnet-4.5',
      model_name: 'Claude Sonnet 4.5',
      providers: [{ id: 'p1', provider: 'anthropic', provider_model_id: 'c', updated_at: 'x', routes: [route] }],
    });
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url });
    expect((await client.key.get()).data.balance).toBe(1000);
    const gen = await client.generations.get({ id: 'gen-1' });
    expect(server.last.query.get('id')).toBe('gen-1');
    expect(gen.data.total_cost).toBe('1.2345');
    const providers = await client.models.listProviders({ vendor: 'anthropic', model: 'claude-sonnet-4.5' });
    expect(providers.providers[0]!.provider).toBe('anthropic');
    expect(providers.providers[0]!.routes?.[0]?.pricing.base.prompt_per_1k).toBe('0.3');
  });

  it('lists models with catalogue filters', async () => {
    server.on('GET', '/v1/models', { object: 'list', data: [] });
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url });
    await client.models.list({ search: 'claude', model_type: 'chat', per_page: 10 });
    expect(Object.fromEntries(server.last.query)).toEqual({ search: 'claude', model_type: 'chat', per_page: '10' });
  });

  it('raises PaymentRequiredError on 402 with error metadata', async () => {
    server.on(
      'POST',
      '/v1/chat/completions',
      { error: { code: 402, message: 'Недостаточно средств', metadata: { reason: 'insufficient_balance' } } },
      402,
    );
    const client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url, maxRetries: 0 });
    const err = await client.chat.send({ model: 'm/x', messages }).catch((e: any) => e);
    expect(err).toBeInstanceOf(ZvenoAI.PaymentRequiredError);
    expect(err).toBeInstanceOf(ZvenoAIError);
    expect(err.statusCode).toBe(402);
    expect(err.body.error.metadata.reason).toBe('insufficient_balance');
  });
});
