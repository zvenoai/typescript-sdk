# ZvenoAI SDK for TypeScript and JavaScript

[Русский](https://github.com/zvenoai/typescript-sdk/blob/main/README.md) · [API reference](https://github.com/zvenoai/typescript-sdk/blob/main/REFERENCE.md)

The official SDK for [ZvenoAI](https://zveno.ai): hundreds of models (Claude, GPT, Gemini, DeepSeek, Qwen and more) behind one API key, billed in rubles. A typed client for every public API method: chat, Responses, Anthropic Messages, embeddings, images, video, speech recognition, files, moderation, the model catalogue with ruble prices, balance, key spend and the cost of each generation.

The SDK is generated from the ZvenoAI OpenAPI specification, so request and response types match the API. No dependencies: just `fetch`.

## Install

```bash
npm install zvenoai
```

Runs on Node.js 18+, Bun, Deno, browsers and edge runtimes. Create a key in your [dashboard](https://zveno.ai/api-keys):

```bash
export ZVENOAI_API_KEY="sk-..."
```

## Quick start

```ts
import { ZvenoAIClient } from 'zvenoai';

const client = new ZvenoAIClient(); // reads ZVENOAI_API_KEY, or new ZvenoAIClient({ apiKey: 'sk-...' })

const completion = await client.chat.send({
  model: 'anthropic/claude-sonnet-4.6',
  messages: [{ role: 'user', content: 'Hi! Tell me about yourself in two sentences.' }],
});
console.log(completion.choices[0].message.content);
```

Models are always addressed as `vendor/model`. See `client.models.list()` or the [catalogue](https://zveno.ai/models).

### Streaming

```ts
const stream = await client.chat.sendStream({
  model: 'deepseek/deepseek-v4.1-flash',
  messages: [{ role: 'user', content: 'Write a haiku about Moscow' }],
});
for await (const chunk of stream) {
  if (chunk.error) throw new Error(`stream failed: ${chunk.error.message}`);
  process.stdout.write(chunk.choices[0]?.delta?.content ?? '');
}
```

If an error happens mid-stream, the HTTP status is already 200: it arrives as the last chunk with `finish_reason: "error"` and `chunk.error`. Check it, or a cut-off answer looks like a success.

`client.responses.send()` and `client.responses.sendStream()` work the same way.

## Provider routing

A model is usually served by several providers with different price, speed and data-retention policy. By default ZvenoAI picks the route and fails over automatically. You can steer it per request:

```ts
await client.chat.send({
  model: 'anthropic/claude-sonnet-4.6',
  models: ['openai/gpt-5.3-codex'], // fallback models, in order
  messages: [{ role: 'user', content: '...' }],
  provider: {
    zdr: true, // only providers that do not retain requests
    sort: 'price', // cheapest first
    max_price: { prompt: 0.5, completion: 2 }, // RUB per 1,000 tokens
  },
});
```

| Key | Effect |
|---|---|
| `order` | Provider order. A preference: the rest stay as fallbacks |
| `only` / `ignore` | Use only these / never use these |
| `allow_fallbacks` | `false` — first matching route only, no fallbacks |
| `sort` | `price`, `throughput` or `latency`. Model suffixes `:floor` and `:nitro` mean `price` and `throughput` |
| `max_price` | Price ceiling in RUB per 1,000 tokens (`prompt`, `completion`) |
| `zdr` | Only providers that do not retain request data |
| `data_collection` | `deny` — only providers that do not train on your data |
| `require_parameters` | Only providers that support every request parameter |
| `quantizations` | Allowed quantizations, e.g. `['fp16', 'fp8']` |

An unsatisfiable constraint fails with 400 instead of silently picking something else. Providers and prices for a model:

```ts
const { providers } = await client.models.listProviders({ vendor: 'anthropic', model: 'claude-sonnet-4.6' });
for (const p of providers) console.log(p.provider, p.price_in_per_1k, p.price_out_per_1k, p.data_retention_policy);
```

## Cost, balance and spend

```ts
const { data: generation } = await client.generations.get({ id: completion.id });
console.log(generation.total_cost, generation.currency, generation.provider); // "1.2345" RUB ...

const { data: key } = await client.key.get();
console.log(key.balance, key.usage_monthly, key.limit_remaining); // rubles; limit_remaining null means no limit

console.log((await client.credits.get()).data.balance);
const activity = await client.activity.get(); // spend by day and model, last 30 days
```

Money fields arrive as the API sends them: decimal strings (`"15.50"`) for generations, credits, activity and model prices, numbers for the key. Use a decimal library rather than `Number` for exact arithmetic.

## Model catalogue

```ts
const page = await client.models.list({ search: 'claude', model_type: 'chat', sort_by: 'price', per_page: 20 });
for (const m of page.data) console.log(m.id, m.context_length, m.price_in_per_1k, m.price_out_per_1k);
```

`model_type`: `chat`, `audio_transcription`, `image_generation`, `video_generation`, `embeddings`; without it you get chat and speech recognition.

## Other methods

| Method | What it does |
|---|---|
| `client.responses.send()` | Responses API |
| `client.messages.send()`, `sendStream()` | Anthropic Messages API, single response or event stream |
| `client.embeddings.generate()` | Embeddings |
| `client.rerank.rerank()` | Rerank documents against a query. Not available yet: the API answers 501 |
| `client.images.generate()`, `generateStream()` | Image generation, a plain response or a stream with partial images |
| `client.videos.create()`, `get()`, `getContent()` | Video generation |
| `client.audio.transcribe()` | Speech recognition |
| `client.files.upload()`, `list()`, `get()`, `getContent()`, `delete()` | Files |
| `client.containers.create()`, `list()`, `get()`, `delete()`, `client.containers.files.*` | Tool containers: lifecycle, files, promoting a result to the Files API |
| `client.moderations.create()` | Moderation |

All parameters and types are in the [reference](https://github.com/zvenoai/typescript-sdk/blob/main/REFERENCE.md). Types live in the `ZvenoAI` namespace: `ZvenoAI.ChatCompletionRequest`, `ZvenoAI.ProviderPreferences` and so on.

## Errors

A 4xx or 5xx response throws its own error class: `ZvenoAI.BadRequestError`, `ZvenoAI.UnauthorizedError`, `ZvenoAI.PaymentRequiredError` (not enough money on the balance or in the key limit), `ZvenoAI.TooManyRequestsError` and others. All extend `ZvenoAIError` with `statusCode`, `body` and `rawResponse`.

```ts
import { ZvenoAI, ZvenoAIError } from 'zvenoai';

try {
  await client.chat.send({ model: 'anthropic/claude-sonnet-4.6', messages });
} catch (err) {
  if (err instanceof ZvenoAI.PaymentRequiredError) console.log('Top up your balance: https://zveno.ai/balance');
  else if (err instanceof ZvenoAIError) console.log(err.statusCode, err.body);
  else throw err;
}
```

## Configuration

```ts
const client = new ZvenoAIClient({
  apiKey: 'sk-...', // defaults to ZVENOAI_API_KEY
  timeoutInSeconds: 600, // 600 by default
  maxRetries: 2, // retries on 408, 429 and 5xx
});
```

Every method takes `{ timeoutInSeconds, maxRetries, abortSignal, headers }` as its second argument. For the raw response with headers use `await client.chat.send({...}).withRawResponse()`.

A retried video is not paid for twice: the SDK sends `videos.create` with an `Idempotency-Key` header, and the retry returns the first job. You can pass your own key in the request.

## Known limitations

- `rerank` is not available yet: the API answers 501. The method stays in the SDK and will work without an upgrade once it is enabled.
- `audio.transcribe` parses JSON responses only: use `response_format: "json"` or `"verbose_json"`. `text`, `srt` and `vtt` will come in a later release.

## Versioning

The SDK follows [semver](https://semver.org/). While on `0.x`, a minor release may change the public surface; changes are listed in the [CHANGELOG](https://github.com/zvenoai/typescript-sdk/blob/main/CHANGELOG.md).

## Docs and support

- API docs: https://zveno.ai/docs
- Models and prices: https://zveno.ai/models
- Support: support@zveno.ai

## License

Apache-2.0
