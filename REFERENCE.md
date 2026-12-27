# Reference
## Activity
<details><summary><code>client.activity.<a href="/src/api/resources/activity/client/Client.ts">get</a>({ ...params }) -> ZvenoAI.V1ActivityResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает активность пользователя, сгруппированную по дате и модели,
за последние 30 завершённых UTC-дней.

Поддерживает фильтрацию по конкретной дате.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.activity.get();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetActivityRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ActivityClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Audio
<details><summary><code>client.audio.<a href="/src/api/resources/audio/client/Client.ts">transcribe</a>({ ...params }) -> ZvenoAI.AudioTranscriptionResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Транскрибирует аудиофайл в текст.
Совместим с OpenAI Audio Transcriptions API — можно использовать любой OpenAI SDK,
указав `base_url: "https://api.zveno.ai/v1"`.

Ограничение на размер файла: **25 MB**.

Поддерживаемые форматы входного аудио: `mp3`, `mp4`, `mpeg`, `mpga`, `m4a`, `wav`, `webm`.

Формат ответа (`response_format`) зависит от модели и подключения.
При прямом подключении:
- `openai/whisper-1` — `json`, `text`, `srt`, `verbose_json`, `vtt`
- `openai/gpt-4o-transcribe`, `openai/gpt-4o-mini-transcribe` — `json`, `text`
- `openai/gpt-4o-transcribe-diarize` — `json`, `text`, `diarized_json` (с сегментами по говорящим)

Для остальных подключений доступны только `json` и `text`. Неподдерживаемый формат возвращает 400 с `error.metadata.reason = response_format_unsupported` до обращения к поставщику.

Референсные аудио-сэмплы говорящих (`known_speaker_references`) передаются как data URLs
и принимают те же форматы, что и входной файл.

Модель указывается в формате `vendor/model` (например, `openai/whisper-1`).

Аутентификация: `Authorization: Bearer <api-key>`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.audio.transcribe({
    file: fs.createReadStream("/path/to/your/file"),
    model: "model"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.RoutesAudioTranscriptionMultipart` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AudioClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Chat
<details><summary><code>client.chat.<a href="/src/api/resources/chat/client/Client.ts">sendStream</a>({ ...params }) -> core.Stream&lt;ZvenoAI.ChatCompletionStreamChunk&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создает chat completion запрос к LLM-модели.
Совместим с OpenAI Chat Completions API — можно использовать любой OpenAI SDK,
указав `base_url: "https://api.zveno.ai/v1"`.

Поддерживает:
- Обычный и streaming (`stream: true`) режимы
- Function calling / tool use
- Vision (изображения в сообщениях)
- Structured output (JSON schema, grammar)
- Reasoning (extended thinking)
- Мульти-модельный fallback (`models: [...]`)
- Настройки выбора провайдера (`provider`)

Модель указывается в формате `vendor/model` (например, `openai/gpt-4o`, `anthropic/claude-sonnet-4-20250514`).

Аутентификация: `Authorization: Bearer <api-key>`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await client.chat.sendStream({});
for await (const item of response) {
    console.log(item);
}

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.SendChatStreamRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.chat.<a href="/src/api/resources/chat/client/Client.ts">send</a>({ ...params }) -> ZvenoAI.ChatCompletionResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создает chat completion запрос к LLM-модели.
Совместим с OpenAI Chat Completions API — можно использовать любой OpenAI SDK,
указав `base_url: "https://api.zveno.ai/v1"`.

Поддерживает:
- Обычный и streaming (`stream: true`) режимы
- Function calling / tool use
- Vision (изображения в сообщениях)
- Structured output (JSON schema, grammar)
- Reasoning (extended thinking)
- Мульти-модельный fallback (`models: [...]`)
- Настройки выбора провайдера (`provider`)

Модель указывается в формате `vendor/model` (например, `openai/gpt-4o`, `anthropic/claude-sonnet-4-20250514`).

Аутентификация: `Authorization: Bearer <api-key>`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.chat.send({});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.SendChatRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Containers
<details><summary><code>client.containers.<a href="/src/api/resources/containers/client/Client.ts">list</a>({ ...params }) -> ZvenoAI.ContainerList</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает контейнеры учётной записи, созданные через `POST /v1/containers`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ListContainersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ContainersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.<a href="/src/api/resources/containers/client/Client.ts">create</a>({ ...params }) -> ZvenoAI.Container</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создаёт контейнер.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.create({
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.CreateContainerRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ContainersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.<a href="/src/api/resources/containers/client/Client.ts">get</a>({ ...params }) -> ZvenoAI.Container</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает контейнер.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.get({
    container_id: "container_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetContainersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ContainersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.<a href="/src/api/resources/containers/client/Client.ts">delete</a>({ ...params }) -> ZvenoAI.ContainerDeleted</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Удаляет контейнер: дальше он и его файлы недоступны клиенту (404 в ручках
контейнера и в `/v1/responses`). Песочницу поставщик удаляет сам, через
30 дней после последнего использования.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.delete({
    container_id: "container_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.DeleteContainersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ContainersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Credits
<details><summary><code>client.credits.<a href="/src/api/resources/credits/client/Client.ts">get</a>() -> ZvenoAI.CreditsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает информацию о кредитах пользователя:
общую сумму зачислений, общую сумму списаний и текущий баланс.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.credits.get();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `CreditsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Embeddings
<details><summary><code>client.embeddings.<a href="/src/api/resources/embeddings/client/Client.ts">generate</a>({ ...params }) -> ZvenoAI.EmbeddingsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Генерирует векторные представления (embeddings) для текста.
Совместим с OpenAI Embeddings API — можно использовать любой OpenAI SDK,
указав `base_url: "https://api.zveno.ai/v1"`.

Поддерживает:
- Единичный и batch input (строка или массив строк)
- Выбор формата (float, base64)
- Настройки выбора провайдера (`provider`)

Модель указывается в формате `vendor/model` (например, `openai/text-embedding-3-small`).

Аутентификация: `Authorization: Bearer <api-key>`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.embeddings.generate({
    model: "model",
    input: {
        "key": "value"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.EmbeddingsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmbeddingsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.embeddings.<a href="/src/api/resources/embeddings/client/Client.ts">listModels</a>({ ...params }) -> ZvenoAI.EmbeddingsModelsListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает список доступных embedding моделей с информацией
о размерности, ценах и поддерживаемых возможностях.

Авторизация не требуется.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.embeddings.listModels();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ListModelsEmbeddingsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmbeddingsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Files
<details><summary><code>client.files.<a href="/src/api/resources/files/client/Client.ts">list</a>({ ...params }) -> ZvenoAI.ListFilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает файлы аккаунта от новых к старым.

Курсор — идентификатор последнего файла предыдущей страницы. Его принимают
равнозначные параметры `after` (OpenAI SDK), `after_id` и `page` (Anthropic SDK);
разные значения в одном запросе дают 400. `before_id` и `order=asc` не
поддерживаются (400).
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.files.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ListFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.files.<a href="/src/api/resources/files/client/Client.ts">upload</a>({ ...params }) -> ZvenoAI.UploadFilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Загружает файл. Тело передаётся потоком, файл появляется в списке только после
успешного ответа.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.files.upload({
    file: fs.createReadStream("/path/to/your/file")
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.RoutesFileUploadMultipart` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.files.<a href="/src/api/resources/files/client/Client.ts">get</a>({ ...params }) -> ZvenoAI.GetFilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает метаданные файла.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.files.get({
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.files.<a href="/src/api/resources/files/client/Client.ts">delete</a>({ ...params }) -> ZvenoAI.DeleteFilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Удаляет файл у поставщика и из списка аккаунта. Запросы со ссылкой на удалённый
файл получают 404.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.files.delete({
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.DeleteFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.files.<a href="/src/api/resources/files/client/Client.ts">getContent</a>({ ...params }) -> core.BinaryResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает содержимое файла потоком. Скачать можно только файл, созданный
сервисом; загруженный клиентом файл получает 400.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.files.getContent({
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetContentFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Generations
<details><summary><code>client.generations.<a href="/src/api/resources/generations/client/Client.ts">get</a>({ ...params }) -> ZvenoAI.GenerationResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает метаданные конкретной генерации (API-запроса):
модель, провайдер, токены, стоимость, задержку и статус.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.generations.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetGenerationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GenerationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Images
<details><summary><code>client.images.<a href="/src/api/resources/images/client/Client.ts">generateStream</a>({ ...params }) -> core.Stream&lt;ZvenoAI.ImageGenerationStreamEvent&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Синхронно генерирует изображения. stream=true отдаёт SSE image_generation.* events на том же route.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await client.images.generateStream({
    model: "model",
    prompt: "prompt"
});
for await (const item of response) {
    console.log(item);
}

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GenerateImagesStreamRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ImagesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.images.<a href="/src/api/resources/images/client/Client.ts">generate</a>({ ...params }) -> ZvenoAI.ImageGenerationResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Синхронно генерирует изображения. stream=true отдаёт SSE image_generation.* events на том же route.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.images.generate({
    model: "model",
    prompt: "prompt"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GenerateImagesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ImagesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.images.<a href="/src/api/resources/images/client/Client.ts">createGeneration</a>({ ...params }) -> ZvenoAI.ImageGenerationResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Тот же запрос, что `POST /v1/images`, по пути OpenAI Images API: сюда шлёт
`client.images.generate()` из OpenAI SDK при `base_url: "https://api.zveno.ai/v1"`.
Тело, ответы и списание совпадают с `POST /v1/images`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.images.createGeneration({
    model: "model",
    prompt: "prompt"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ImageGenerationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ImagesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Key
<details><summary><code>client.key.<a href="/src/api/resources/key/client/Client.ts">get</a>() -> ZvenoAI.KeyResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает лимит, расход текущего API-ключа и баланс аккаунта.
Все денежные суммы — числа JSON в рублях, currency = RUB.
Дневные, недельные и месячные окна расхода считаются по Москве (Europe/Moscow).
Без лимита limit и limit_remaining равны null.
Доступен при исчерпанном бюджете ключа.

Аутентификация: Authorization: Bearer <api-key>.
При входе по JWT возвращает 401, error.metadata.reason = api_key_required.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.key.get();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `KeyClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Messages
<details><summary><code>client.messages.<a href="/src/api/resources/messages/client/Client.ts">sendStream</a>({ ...params }) -> core.Stream&lt;ZvenoAI.AnthropicMessagesStreamEvent&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создает запрос к LLM-модели через Anthropic Messages API.
Совместим с Anthropic SDK и Claude Code — можно использовать любой Anthropic SDK,
указав `base_url: "https://api.zveno.ai"`.

Поддерживает:
- Обычный и streaming (`stream: true`) режимы
- Tool use (function calling)
- Vision (изображения в сообщениях)
- Extended thinking
- Prompt caching (`cache_control`)
- Computer use tools
- Автоматический failover между провайдерами

Модель указывается в формате `vendor/model` (например, `anthropic/claude-sonnet-4-20250514`).

Аутентификация: `Authorization: Bearer <api-key>` или `x-api-key: <api-key>`.
Заголовок `x-api-key` автоматически нормализуется для совместимости
с Claude Code и Anthropic SDK.

Тело запроса проксируется к провайдеру без конвертации формата,
единственное преобразование — замена поля `model` на provider-specific ID.
При включённой Маске дополнительно выполняются преобразования,
описанные в поле maska_enabled ключа API.

Ошибки возвращаются в формате Anthropic:
`{"type": "error", "error": {"type": "<error_type>", "message": "<message>"}}`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await client.messages.sendStream({
    model: "model",
    messages: [],
    max_tokens: 1
});
for await (const item of response) {
    console.log(item);
}

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.SendMessagesStreamRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MessagesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.messages.<a href="/src/api/resources/messages/client/Client.ts">send</a>({ ...params }) -> ZvenoAI.AnthropicMessagesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создает запрос к LLM-модели через Anthropic Messages API.
Совместим с Anthropic SDK и Claude Code — можно использовать любой Anthropic SDK,
указав `base_url: "https://api.zveno.ai"`.

Поддерживает:
- Обычный и streaming (`stream: true`) режимы
- Tool use (function calling)
- Vision (изображения в сообщениях)
- Extended thinking
- Prompt caching (`cache_control`)
- Computer use tools
- Автоматический failover между провайдерами

Модель указывается в формате `vendor/model` (например, `anthropic/claude-sonnet-4-20250514`).

Аутентификация: `Authorization: Bearer <api-key>` или `x-api-key: <api-key>`.
Заголовок `x-api-key` автоматически нормализуется для совместимости
с Claude Code и Anthropic SDK.

Тело запроса проксируется к провайдеру без конвертации формата,
единственное преобразование — замена поля `model` на provider-specific ID.
При включённой Маске дополнительно выполняются преобразования,
описанные в поле maska_enabled ключа API.

Ошибки возвращаются в формате Anthropic:
`{"type": "error", "error": {"type": "<error_type>", "message": "<message>"}}`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.messages.send({
    model: "model",
    messages: [],
    max_tokens: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.SendMessagesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MessagesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Models
<details><summary><code>client.models.<a href="/src/api/resources/models/client/Client.ts">list</a>({ ...params }) -> ZvenoAI.ModelsListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает список доступных LLM-моделей в формате, совместимом с OpenAI Models API.
Авторизация не требуется.

Поддерживает:
- Поиск по названию, вендору и описанию (`search`)
- Фильтрацию по типу модели (`model_type`: chat, audio_transcription, video_generation, image_generation, embeddings)
- Фильтрацию по выходным модальностям (`output_modality`: text, image, audio, embeddings, video)
- Гибкую сортировку (по цене, контексту, рейтингу и др.)
- Пагинацию

Каждая модель содержит информацию о вендоре, контекстном окне,
поддерживаемых модальностях, ценах и возможностях (tool use, vision, streaming и др.).
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.models.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ListModelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ModelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.models.<a href="/src/api/resources/models/client/Client.ts">listProviders</a>({ ...params }) -> ZvenoAI.ModelProvidersResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает список провайдеров для конкретной модели с информацией
о ценах, поддерживаемых возможностях (streaming, tool use) и статусе.

Путь: `/v1/models/{vendor}/{model}/providers`
(например, `/v1/models/anthropic/claude-sonnet-4-20250514/providers`).
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.models.listProviders({
    vendor: "vendor",
    model: "model"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ListProvidersModelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ModelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Moderations
<details><summary><code>client.moderations.<a href="/src/api/resources/moderations/client/Client.ts">create</a>({ ...params }) -> ZvenoAI.ModerationResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Модерация контента
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.moderations.create({
    input: {
        "key": "value"
    },
    model: "model"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.ModerationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ModerationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Rerank
<details><summary><code>client.rerank.<a href="/src/api/resources/rerank/client/Client.ts">rerank</a>({ ...params }) -> ZvenoAI.RerankResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Ранжирует документы по релевантности поисковому запросу.
Принимает строки или объекты с текстом и/или изображением.
Результаты отсортированы по убыванию релевантности.
usage.cost — фактически списанная сумма в рублях.

Ошибки 400: error.metadata.reason = empty_documents при пустом списке;
top_n_out_of_range, если top_n меньше 1 или больше количества документов.

Аутентификация: Authorization: Bearer <api-key>.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.rerank.rerank({
    model: "model",
    query: "query",
    documents: ["documents"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.RerankRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RerankClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Responses
<details><summary><code>client.responses.<a href="/src/api/resources/responses/client/Client.ts">sendStream</a>({ ...params }) -> core.Stream&lt;ZvenoAI.ResponsesStreamEvent&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создает response запрос к LLM-модели через OpenAI Responses API.
Совместим с OpenAI Responses API — можно использовать любой OpenAI SDK,
указав `base_url: "https://api.zveno.ai/v1"`.

Поддерживает:
- Текстовый, массивный и multi-turn input
- Обычный и streaming (`stream: true`) режимы
- Function calling / tool use
- Structured output (JSON schema)
- Reasoning (extended thinking)
- Мульти-модельный fallback (`models: [...]`)
- Настройки выбора провайдера (`provider`)

Запросы без состояния: ответы и диалоги не хранятся. Многоходовой диалог передаётся целиком в `input`.
400 до списания: `previous_response_id` (непустой), элементы `item_reference`, `store: true`,
`background: true`, `conversation`, `stream_options`, `prompt`.

Инструменты: `function`, `custom`, `namespace` (только с функциями внутри) и `web_search`.
Другие типы, в том числе внутри `namespace` и в `tool_choice`, дают 400 до списания.
В массивах `file_ids` допускаются только свои файлы (`file_…`), чужой или неизвестный id — 404.

Модель указывается в формате `vendor/model` (например, `openai/gpt-4o`, `anthropic/claude-sonnet-4-20250514`).

Аутентификация: `Authorization: Bearer <api-key>`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await client.responses.sendStream({});
for await (const item of response) {
    console.log(item);
}

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.SendResponsesStreamRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ResponsesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.responses.<a href="/src/api/resources/responses/client/Client.ts">send</a>({ ...params }) -> ZvenoAI.ResponsesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Создает response запрос к LLM-модели через OpenAI Responses API.
Совместим с OpenAI Responses API — можно использовать любой OpenAI SDK,
указав `base_url: "https://api.zveno.ai/v1"`.

Поддерживает:
- Текстовый, массивный и multi-turn input
- Обычный и streaming (`stream: true`) режимы
- Function calling / tool use
- Structured output (JSON schema)
- Reasoning (extended thinking)
- Мульти-модельный fallback (`models: [...]`)
- Настройки выбора провайдера (`provider`)

Запросы без состояния: ответы и диалоги не хранятся. Многоходовой диалог передаётся целиком в `input`.
400 до списания: `previous_response_id` (непустой), элементы `item_reference`, `store: true`,
`background: true`, `conversation`, `stream_options`, `prompt`.

Инструменты: `function`, `custom`, `namespace` (только с функциями внутри) и `web_search`.
Другие типы, в том числе внутри `namespace` и в `tool_choice`, дают 400 до списания.
В массивах `file_ids` допускаются только свои файлы (`file_…`), чужой или неизвестный id — 404.

Модель указывается в формате `vendor/model` (например, `openai/gpt-4o`, `anthropic/claude-sonnet-4-20250514`).

Аутентификация: `Authorization: Bearer <api-key>`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.responses.send({});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.SendResponsesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ResponsesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Videos
<details><summary><code>client.videos.<a href="/src/api/resources/videos/client/Client.ts">create</a>({ ...params }) -> ZvenoAI.VideoJobResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Отправляет асинхронный запрос на генерацию видео. Стоимость удерживается
на балансе при создании задачи; нехватка средств — 402.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.videos.create({
    model: "model",
    prompt: "prompt"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.CreateVideoRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VideosClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.videos.<a href="/src/api/resources/videos/client/Client.ts">listModels</a>() -> ZvenoAI.VideoModelsListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Каталог доступных видеомоделей. Публичный (auth не требуется), как и /v1/models. Модели упорядочены по popularity_users_30d desc, затем created_at desc, затем slug asc. Status codes: 200, 500
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.videos.listModels();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `VideosClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.videos.<a href="/src/api/resources/videos/client/Client.ts">get</a>({ ...params }) -> ZvenoAI.VideoJobResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает текущий статус и результат задачи видеогенерации. Status codes for GET /videos/{jobId}: 200, 401, 404, 500
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.videos.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetVideosRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VideosClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.videos.<a href="/src/api/resources/videos/client/Client.ts">getContent</a>({ ...params }) -> core.BinaryResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Стримит содержимое своей задачи: 200/206; неготовая, истёкшая или чужая — 404.
Range поддерживает 206 и 416. error.code числовой и совпадает с HTTP status.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.videos.getContent({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.GetContentVideosRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VideosClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Containers Files
<details><summary><code>client.containers.files.<a href="/src/api/resources/containers/resources/files/client/Client.ts">list</a>({ ...params }) -> ZvenoAI.ContainerFileList</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает файлы контейнера.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.files.list({
    container_id: "container_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.containers.ListFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.files.<a href="/src/api/resources/containers/resources/files/client/Client.ts">upload</a>({ ...params }) -> ZvenoAI.ContainerFile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Добавляет файл в контейнер: новый файл (multipart `file`) сохраняется в Files
API учётной записи (лимиты Files API), либо берётся свой `file_id`. Файл
появится в домашнем каталоге при следующем запросе с этим контейнером под
именем `<последние 8 символов id>-<имя файла>`; до этого его нет в списке
файлов контейнера. Только для контейнеров, созданных через `POST /v1/containers`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.files.upload({
    container_id: "container_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.containers.RoutesContainerFileUploadMultipart` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.files.<a href="/src/api/resources/containers/resources/files/client/Client.ts">get</a>({ ...params }) -> ZvenoAI.ContainerFile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Возвращает метаданные файла контейнера.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.files.get({
    container_id: "container_id",
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.containers.GetFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.files.<a href="/src/api/resources/containers/resources/files/client/Client.ts">delete</a>({ ...params }) -> ZvenoAI.ContainerFileDeleted</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Скрывает файл: он пропадает из списка и метаданных, содержимое больше не
отдаётся. Удалить файл внутри песочницы поставщик не даёт: модель видит его,
пока он не истечёт (30 дней после последнего использования контейнера).
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.files.delete({
    container_id: "container_id",
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.containers.DeleteFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.files.<a href="/src/api/resources/containers/resources/files/client/Client.ts">getContent</a>({ ...params }) -> core.BinaryResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Отдаёт содержимое файла контейнера потоком.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.files.getContent({
    container_id: "container_id",
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.containers.GetContentFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.containers.files.<a href="/src/api/resources/containers/resources/files/client/Client.ts">promote</a>({ ...params }) -> ZvenoAI.OpenAiFile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Сохраняет копию файла контейнера в Files API учётной записи. Новый файл
(`file_…`) можно скачать через `GET /v1/files/{file_id}/content` и подключать
к запросам. Копия входит в лимиты Files API (100 файлов и 500 МБ на учётную
запись, превышение — 400).
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.containers.files.promote({
    container_id: "container_id",
    file_id: "file_id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `ZvenoAI.containers.PromoteFilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

