# Примеры

```bash
npm install zvenoai
export ZVENOAI_API_KEY="sk-..."   # ключ из https://zveno.ai/api-keys
npx tsx examples/chat.ts
```

| Файл | Что показывает |
|---|---|
| `chat.ts` | Чат, стоимость генерации, стриминг |
| `routing.ts` | Провайдеры модели и цены, выбор провайдера |
| `balance.ts` | Баланс, лимит ключа, расход по моделям |

Каждый запуск тратит деньги с баланса ключа.
