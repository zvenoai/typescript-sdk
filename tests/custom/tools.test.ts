import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ZvenoAI, ZvenoAIClient } from '../../src';
import { Binary, MockServer } from './mock-server';

let server: MockServer;
let client: ZvenoAIClient;
beforeEach(async () => {
  server = await new MockServer().start();
  client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url, maxRetries: 0 });
});
afterEach(() => server.stop());

describe('Anthropic Messages with tools', () => {
  it('returns the signed thinking block unchanged and accepts a server tool without a schema', async () => {
    const content: ZvenoAI.AnthropicContentBlock[] = [
      { type: 'thinking', thinking: 'нужна погода', signature: 'c2ln' },
      { type: 'tool_use', id: 't1', name: 'weather', input: { city: 'Москва' } },
    ];
    const usage = { input_tokens: 1, output_tokens: 1 };
    server.on('POST', '/v1/messages', { id: 'm', type: 'message', role: 'assistant', content, model: 'x', stop_reason: 'tool_use', stop_sequence: null, usage });
    const request: ZvenoAI.AnthropicMessagesRequest = {
      model: 'anthropic/claude-sonnet-4.6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: 'Погода?' }],
      tools: [
        { name: 'weather', input_schema: { type: 'object' } },
        { name: 'web_search', type: 'web_search_20250305', max_uses: 2, allowed_domains: ['meteoinfo.ru'] },
      ],
      fallbacks: [{ model: 'anthropic/claude-haiku-4.5' }],
      provider: { zdr: true },
    };
    const first = await client.messages.send(request);
    expect(first.content[0]?.signature).toBe('c2ln');

    const messages = [
      ...request.messages,
      { role: 'assistant', content: first.content },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: 'дождь' }] },
    ];
    await client.messages.send({ ...request, messages });
    expect(server.last.json).toEqual({ ...request, messages, stream: false });
  });
});

describe('Responses with tools', () => {
  it('ties argument events to their call and keeps encrypted reasoning', async () => {
    const events = [
      { type: 'response.output_item.done', sequence_number: 1, output_index: 0, item: { type: 'reasoning', id: 'rs_1', summary: [], encrypted_content: 'ZW5j' } },
      { type: 'response.function_call_arguments.done', sequence_number: 2, output_index: 1, item_id: 'fc_1', arguments: '{"city":"Москва"}' },
      { type: 'response.refusal.done', sequence_number: 3, output_index: 2, content_index: 0, item_id: 'msg_1', refusal: 'не могу' },
      { type: 'error', code: 'server_error', message: 'сбой' },
    ];
    server.on('POST', '/v1/responses', new Binary(Buffer.from(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('')), 'text/event-stream'));
    const got: ZvenoAI.ResponsesStreamEvent[] = [];
    for await (const event of await client.responses.sendStream({
      model: 'openai/gpt-5.5',
      input: 'Погода?',
      truncation: 'auto',
      include: ['reasoning.encrypted_content'],
    })) {
      got.push(event);
    }
    expect(got).toEqual(events);
    expect(got[0]?.item?.encrypted_content).toBe('ZW5j');
    expect([got[1]?.item_id, got[1]?.arguments]).toEqual(['fc_1', '{"city":"Москва"}']);
    expect([got[2]?.refusal, got[3]?.message]).toEqual(['не могу', 'сбой']);
    expect(server.last.json).toMatchObject({ truncation: 'auto', stream: true });
  });
});
