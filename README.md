# ZvenoAI SDK для TypeScript и JavaScript

[English](https://github.com/zvenoai/typescript-sdk/blob/main/README.en.md) · [Справочник методов](https://github.com/zvenoai/typescript-sdk/blob/main/REFERENCE.md)

Официальный SDK [ZvenoAI](https://zveno.ai): сотни моделей (Claude, GPT, Gemini, DeepSeek, Qwen и другие) через один ключ, оплата в рублях. Типизированный клиент для всех публичных методов API: чат, Responses, Anthropic Messages, эмбеддинги, изображения, видео, распознавание речи, файлы, модерация, каталог моделей с ценами в рублях, баланс, расход ключа и стоимость каждой генерации.

SDK генерируется из OpenAPI-спецификации ZvenoAI, поэтому типы запросов и ответов совпадают с API. Зависимостей нет: только `fetch`.

## Установка

```bash
npm install zvenoai
```

Работает в Node.js 18+, Bun, Deno, браузерах и edge-рантаймах. Ключ создаётся в [кабинете](https://zveno.ai/api-keys):

```bash
export ZVENOAI_API_KEY="sk-..."
```

## Быстрый старт

```ts
import { ZvenoAIClient } from 'zvenoai';

const client = new ZvenoAIClient(); // ключ из ZVENOAI_API_KEY или new ZvenoAIClient({ apiKey: 'sk-...' })

const completion = await client.chat.send({
  model: 'anthropic/claude-sonnet-4.6',
  messages: [{ role: 'user', content: 'Привет! Расскажи о себе в двух предложениях.' }],
});
console.log(completion.choices[0].message.content);
```

Модель всегда указывается как `vendor/model`. Список моделей — `client.models.list()` или [каталог на сайте](https://zveno.ai/models).

### Стриминг

```ts
const stream = await client.chat.sendStream({
  model: 'deepseek/deepseek-v4.1-flash',
  messages: [{ role: 'user', content: 'Напиши хайку про Москву' }],
});
for await (const chunk of stream) {
  if (chunk.error) throw new Error(`stream failed: ${chunk.error.message}`);
  process.stdout.write(chunk.choices[0]?.delta?.content ?? '');
}
```

Если ошибка случится посреди потока, HTTP-статус уже 200: она придёт последним чанком с `finish_reason: "error"` и полем `chunk.error`. Проверяйте его, иначе оборванный ответ выглядит как успешный.

Так же работают `client.responses.send()` и `client.responses.sendStream()`.

## Выбор провайдера

Одну модель обычно обслуживают несколько провайдеров с разной ценой, скоростью и политикой хранения данных. По умолчанию ZvenoAI выбирает маршрут сам и при сбое переключается на запасной. Управлять выбором можно в запросе:

```ts
await client.chat.send({
  model: 'anthropic/claude-sonnet-4.6',
  models: ['openai/gpt-5.3-codex'], // запасные модели по порядку
  messages: [{ role: 'user', content: '...' }],
  provider: {
    zdr: true, // только провайдеры, не сохраняющие запросы
    sort: 'price', // сначала самый дешёвый
    max_price: { prompt: 0.5, completion: 2 }, // ₽ за 1000 токенов
  },
});
```

| Ключ | Что делает |
|---|---|
| `order` | Порядок перебора провайдеров. Предпочтение: остальные остаются запасными |
| `only` / `ignore` | Использовать только перечисленных / не использовать перечисленных |
| `allow_fallbacks` | `false` — только первый подходящий маршрут, без запасных |
| `sort` | `price`, `throughput` или `latency`. Суффиксы модели `:floor` и `:nitro` — то же для `price` и `throughput` |
| `max_price` | Потолок цены в рублях за 1000 токенов (`prompt`, `completion`) |
| `zdr` | Только провайдеры, не сохраняющие данные запроса |
| `data_collection` | `deny` — только провайдеры, не использующие данные для обучения |
| `require_parameters` | Только провайдеры, поддерживающие все параметры запроса |
| `quantizations` | Допустимые квантования, например `['fp16', 'fp8']` |

Невыполнимое ограничение отклоняет запрос с ошибкой 400, а не подбирает замену молча. Провайдеры модели и их цены:

```ts
const { providers } = await client.models.listProviders({ vendor: 'anthropic', model: 'claude-sonnet-4.6' });
for (const p of providers) console.log(p.provider, p.price_in_per_1k, p.price_out_per_1k, p.data_retention_policy);
```

## Стоимость, баланс и расход

```ts
const { data: generation } = await client.generations.get({ id: completion.id });
console.log(generation.total_cost, generation.currency, generation.provider); // "1.2345" RUB ...

const { data: key } = await client.key.get();
console.log(key.balance, key.usage_monthly, key.limit_remaining); // рубли; limit_remaining null — лимита нет

console.log((await client.credits.get()).data.balance);
const activity = await client.activity.get(); // расход по дням и моделям за 30 дней
```

Денежные поля приходят так, как их отдаёт API: decimal-строки (`"15.50"`) у генераций, кредитов, активности и цен моделей, числа у ключа. Для точных расчётов используйте библиотеку десятичных чисел, а не `Number`.

## Каталог моделей

```ts
const page = await client.models.list({ search: 'claude', model_type: 'chat', sort_by: 'price', per_page: 20 });
for (const m of page.data) console.log(m.id, m.context_length, m.price_in_per_1k, m.price_out_per_1k);
```

`model_type`: `chat`, `audio_transcription`, `image_generation`, `video_generation`, `embeddings`; без него возвращаются чат и распознавание речи.

## Другие методы

| Метод | Что делает |
|---|---|
| `client.responses.send()` | Responses API |
| `client.messages.send()`, `sendStream()` | Anthropic Messages API, обычный ответ и поток событий |
| `client.embeddings.generate()` | Эмбеддинги |
| `client.rerank.rerank()` | Переранжирование документов по запросу. Пока недоступно: API отвечает 501 |
| `client.images.generate()`, `generateStream()` | Генерация изображений, обычный ответ и поток с промежуточными картинками |
| `client.videos.create()`, `get()`, `getContent()` | Генерация видео |
| `client.audio.transcribe()` | Распознавание речи |
| `client.files.upload()`, `list()`, `get()`, `getContent()`, `delete()` | Файлы |
| `client.containers.create()`, `list()`, `get()`, `delete()`, `client.containers.files.*` | Контейнеры для инструментов: создание, файлы, перенос результата в Files API |
| `client.moderations.create()` | Модерация |

Все параметры и типы — в [справочнике](https://github.com/zvenoai/typescript-sdk/blob/main/REFERENCE.md). Типы доступны через пространство имён `ZvenoAI`: `ZvenoAI.ChatCompletionRequest`, `ZvenoAI.ProviderPreferences` и другие.

## Ошибки

Ответ API с кодом 4xx или 5xx поднимает исключение своего класса: `ZvenoAI.BadRequestError`, `ZvenoAI.UnauthorizedError`, `ZvenoAI.PaymentRequiredError` (не хватает денег на балансе или в лимите ключа), `ZvenoAI.TooManyRequestsError` и другие. Все наследуют `ZvenoAIError` с полями `statusCode`, `body` и `rawResponse`.

```ts
import { ZvenoAI, ZvenoAIError } from 'zvenoai';

try {
  await client.chat.send({ model: 'anthropic/claude-sonnet-4.6', messages });
} catch (err) {
  if (err instanceof ZvenoAI.PaymentRequiredError) console.log('Пополните баланс: https://zveno.ai/balance');
  else if (err instanceof ZvenoAIError) console.log(err.statusCode, err.body);
  else throw err;
}
```

## Настройки

```ts
const client = new ZvenoAIClient({
  apiKey: 'sk-...', // по умолчанию ZVENOAI_API_KEY
  timeoutInSeconds: 600, // по умолчанию 600
  maxRetries: 2, // повторы при 408, 429 и 5xx
});
```

Вторым аргументом любого метода передаются `{ timeoutInSeconds, maxRetries, abortSignal, headers }`. Сырой ответ с заголовками — `await client.chat.send({...}).withRawResponse()`.

Повтор создания видео не приводит ко второй оплате: SDK отправляет `videos.create` с заголовком `Idempotency-Key`, и повтор вернёт первую задачу. Свой ключ можно передать в запросе.

## Известные ограничения

- `rerank` пока недоступен: API отвечает 501. Метод останется в SDK и заработает без обновления, когда его включат.
- `audio.transcribe` разбирает только JSON-ответ: используйте `response_format: "json"` или `"verbose_json"`. Форматы `text`, `srt` и `vtt` придут в SDK позже.

## Версии

SDK следует [semver](https://semver.org/lang/ru/). Пока версия `0.x`, минорный выпуск может менять публичный интерфейс; изменения описаны в [CHANGELOG](https://github.com/zvenoai/typescript-sdk/blob/main/CHANGELOG.md).

## Документация и поддержка

- Документация API: https://zveno.ai/docs
- Каталог моделей и цены: https://zveno.ai/models
- Поддержка: support@zveno.ai

## Лицензия

Apache-2.0
