import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ZvenoAIClient } from '../../src';
import { Binary, MockServer } from './mock-server';

let server: MockServer;
let client: ZvenoAIClient;
beforeEach(async () => {
  server = await new MockServer().start();
  client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url, maxRetries: 0 });
});
afterEach(() => server.stop());

describe('speech recognition', () => {
  it('sends lists under the names the API reads', async () => {
    server.on('POST', '/v1/audio/transcriptions', { text: 'привет', usage: { type: 'duration', seconds: 2.5 } });
    const out = await client.audio.transcribe({
      file: { data: Buffer.from('RIFF'), filename: 'a.wav', contentType: 'audio/wav' },
      model: 'openai/whisper-1',
      response_format: 'verbose_json',
      'timestamp_granularities[]': ['word', 'segment'],
      'known_speaker_names[]': ['Анна', 'Борис'],
    });
    expect(out.usage?.seconds).toBe(2.5);
    const fields = [...server.last.raw.matchAll(/name="([^"]+)"(?:; filename="[^"]*")?\r\n(?:.+\r\n)*\r\n([^\r]*)/g)];
    expect(fields.map(([, name, value]) => [name, value])).toEqual([
      ['file', 'RIFF'],
      ['model', 'openai/whisper-1'],
      ['response_format', 'verbose_json'],
      ['timestamp_granularities[]', 'word'],
      ['timestamp_granularities[]', 'segment'],
      ['known_speaker_names[]', 'Анна'],
      ['known_speaker_names[]', 'Борис'],
    ]);
  });
});

describe('image generation', () => {
  it('streams partial images, the finished one and an error', async () => {
    const events = [
      ['partial_image', { partial_image_index: 0, b64_json: 'QQ==' }],
      ['completed', { b64_json: 'QUI=', created: 1766000000, media_type: 'image/png', usage: { prompt_tokens: 1, completion_tokens: 2, total_tokens: 3, cost: 1.5 } }],
      ['error', { message: 'provider error' }],
    ] as const;
    const body = events.map(([type, data]) => `event: image_generation.${type}\ndata: ${JSON.stringify(data)}\n\n`);
    server.on('POST', '/v1/images', new Binary(Buffer.from(`${body.join('')}data: [DONE]\n\n`), 'text/event-stream'));
    const got = [];
    for await (const event of await client.images.generateStream({ model: 'openai/gpt-image-1', prompt: 'кот' })) {
      got.push(event);
    }
    expect(got).toEqual(events.map(([, data]) => data));
    expect(server.last.json).toMatchObject({ stream: true, prompt: 'кот' });
  });
});
