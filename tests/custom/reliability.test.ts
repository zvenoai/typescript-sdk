import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ZvenoAI, ZvenoAIClient } from '../../src';
import { CHAT_COMPLETION, held, MockServer, SSE } from './mock-server';

let server: MockServer;
beforeEach(async () => {
  server = await new MockServer().start();
});
afterEach(() => server.stop());

const connect = (maxRetries = 0) => new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url, maxRetries });
const messages = [{ role: 'user' as const, content: 'hi' }];
const chunk = (content: string) => ({
  id: 'g',
  object: 'chat.completion.chunk',
  created: 1,
  model: 'm/x',
  choices: [{ index: 0, delta: { content }, finish_reason: null }],
});

describe('streaming', () => {
  it('keeps streaming when the model writes [DONE] in its answer', async () => {
    const parts = ['Поток заканчивается строкой ', 'data: [DONE]', ', после неё событий нет.'];
    server.on('POST', '/v1/chat/completions', new SSE(parts.map(chunk)));
    let text = '';
    for await (const c of await connect().chat.sendStream({ model: 'm/x', messages })) {
      text += c.choices[0]?.delta?.content ?? '';
    }
    expect(text).toBe(parts.join(''));
  });

  it('delivers an event of several megabytes, such as a generated image', async () => {
    const image = 'A'.repeat(3 * 1024 * 1024);
    server.on('POST', '/v1/chat/completions', new SSE([chunk(image)]));
    const got: string[] = [];
    for await (const c of await connect().chat.sendStream({ model: 'm/x', messages })) {
      got.push(c.choices[0]?.delta?.content ?? '');
    }
    expect(got.map((s) => s.length)).toEqual([image.length]);
  });
});

describe('error inside a 200 response of a long request', () => {
  it('raises the error class of the code in the body', async () => {
    const error = { error: { code: 502, message: 'upstream failed' } };
    server.on('POST', '/v1/chat/completions', held(error));
    const err = await connect()
      .chat.send({ model: 'm/x', messages })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ZvenoAI.BadGatewayError);
    expect(err).toMatchObject({ statusCode: 502, body: error });
  });

  it('raises Anthropic errors by their type', async () => {
    server.on('POST', '/v1/messages', held({ type: 'error', error: { type: 'permission_error', message: 'no access' } }));
    const request = connect().messages.send({ model: 'm/x', max_tokens: 8, messages: [{ role: 'user', content: 'hi' }] });
    await expect(request).rejects.toBeInstanceOf(ZvenoAI.ForbiddenError);
  });

  it('retries it like an ordinary error status', async () => {
    server.onOnce('POST', '/v1/chat/completions', held({ error: { code: 503, message: 'busy' } }));
    server.on('POST', '/v1/chat/completions', CHAT_COMPLETION);
    const out = await connect(1).chat.send({ model: 'm/x', messages });
    expect(out.choices[0]!.message.content).toBe('ок');
    expect(server.requests).toHaveLength(2);
  });

  it('returns a failed Responses result as a result', async () => {
    server.on(
      'POST',
      '/v1/responses',
      held({ error: { code: 'server_error', message: 'failed' }, id: 'resp_1', object: 'response', status: 'failed' }),
    );
    const out = await connect().responses.send({ model: 'm/x', input: 'hi' });
    expect(out).toMatchObject({ id: 'resp_1', status: 'failed' });
  });
});

describe('requests', () => {
  const JOB = { id: 'job_1', status: 'pending', polling_url: 'x' };

  it('retries video creation with the same idempotency key', async () => {
    server.onOnce('POST', '/v1/videos', { error: { code: 503, message: 'busy' } }, 503);
    server.on('POST', '/v1/videos', JOB, 202);
    await connect(1).videos.create({ model: 'm/x', prompt: 'cat' });
    await connect().videos.create({ model: 'm/x', prompt: 'cat' });
    const [first, retry, next] = server.requests.map((r) => r.headers['idempotency-key']);
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(retry).toBe(first);
    expect(next).not.toBe(first);
  });

  it('sends the idempotency key given by the caller', async () => {
    server.on('POST', '/v1/videos', JOB, 202);
    await connect().videos.create({ model: 'm/x', prompt: 'cat', 'Idempotency-Key': 'order-1' });
    expect(server.last.headers['idempotency-key']).toBe('order-1');
  });

  it('sends only headers the API allows for browsers', async () => {
    server.on('POST', '/v1/chat/completions', CHAT_COMPLETION);
    await connect().chat.send({ model: 'm/x', messages });
    // Список CORS из API; остальное добавляет сам fetch, и браузер его не проверяет.
    const allowed = ['accept', 'authorization', 'content-type', 'idempotency-key'];
    const byFetch = ['host', 'connection', 'accept-language', 'accept-encoding', 'content-length', 'user-agent'];
    const custom = Object.keys(server.last.headers).filter((h) => !byFetch.includes(h) && !h.startsWith('sec-fetch-'));
    expect(custom.filter((h) => !allowed.includes(h) && h !== 'cache-control' && h !== 'pragma')).toEqual([]);
  });
});
