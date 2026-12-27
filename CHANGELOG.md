# Changelog

## Unreleased

- API contract 3.102.0. Tool containers: `client.containers` creates, lists, reads and deletes containers; `client.containers.files` lists, uploads, downloads, deletes and promotes container files.
- File download: `files.getContent()`.
- File upload accepts an expiry (`expires_after[anchor]`, `expires_after[seconds]`).
- `stop` in Responses requests accepts a string or an array of strings; the model catalogue can be filtered by `embeddings`.
- Streaming no longer stops when the model writes `[DONE]` in its answer.
- An error that arrives inside a 200 response of a long non-streaming request is raised as its usual error class and retried like any other error status. Before, it looked like a successful response without `choices`.
- The default timeout is 10 minutes instead of 60 seconds, so long generations are not cut off.
- Every POST carries an `Idempotency-Key`, the same one on retries: a retried `videos.create` returns the first job instead of paying for a second video.
- `audio.transcribe`: `timestamp_granularities[]`, `include[]`, `known_speaker_names[]` and `known_speaker_references[]` are arrays and take effect. Before, they were sent under names the API does not read.
- `images.generateStream`: image streaming with typed events: partial images, the finished image and an error.
- Transcription `usage.seconds` accepts fractions of a second.
- The client works from browsers: it no longer sends headers that the API's CORS policy rejects.
- Tools in the Anthropic Messages API: the `signature` of a thinking block is typed, so a dialogue can be continued with it; server tools such as `web_search_20250305` no longer require `input_schema`; requests accept `provider`, `models`, `fallbacks`, `plugins` and a top-level `cache_control`.
- Responses stream events are typed with `item_id`, `text`, `refusal`, `arguments`, `annotation`, `code` and `message`; output items with `encrypted_content`. `truncation` accepts `"auto"` and `"disabled"`.
- Model providers list `routes`: the vendors behind a provider with their prices. The `endpoints` field is gone, the API never filled it. Responses results carry `service_tier`, `reasoning`, `text`, `tool_choice`, `parallel_tool_calls` and `truncation`.
- Requests name the SDK and its version in `User-Agent` (outside browsers); your own value is kept.
- A connection lost in the middle of a stream and a malformed stream event throw `ZvenoAIError` with the original error in `cause`. Before, they were a bare `TypeError` or `SyntaxError`. Aborting the request still throws `AbortError`.
- Responses stream events: `response` is always a `ResponsesResponse`, so `usage` and `output` need no type check. `output_text` is optional: the API omits it when there is no text.
- The error class follows the HTTP status in every method, also when a proxy answers with an HTML page. Before, a wrong key in the credits, key or models methods and an HTML 502 were a bare `ZvenoAIError`.
- An HTML page or an empty body with status 200 throws `ZvenoAIError`. Before, the call returned `{ ok: false, ... }` or `undefined` as if it were the result.

## 0.2.0

- Chat streaming: a mid-stream error is typed as `chunk.error` on the last chunk (`finish_reason: "error"`); README shows how to check it.
- `messages.sendStream`: streaming for the Anthropic Messages API, typed events (`message_start`, `content_block_delta`, `message_delta`, `message_stop` and others).
- README: `rerank` is marked unavailable until the API supports it (it answers 501).
- License changed to Apache-2.0.

## 0.1.0

- First release. Client generated from the ZvenoAI OpenAPI specification (API contract 3.98.0): chat, Responses, Anthropic Messages, embeddings, rerank, images, video, speech recognition, files, moderation, models and providers, generations, key, credits, activity.
- Streaming for chat and Responses (`sendStream`).
- Typed provider routing (`provider`) and fallback models (`models`).
- ESM and CommonJS builds, no runtime dependencies.
