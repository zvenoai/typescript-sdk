// Баланс, лимит ключа и расход за 30 дней.
import { ZvenoAIClient } from 'zvenoai';

const client = new ZvenoAIClient();

const { data: key } = await client.key.get();
console.log(`Баланс: ${key.balance} ₽, расход ключа за месяц: ${key.usage_monthly} ₽`);
if (key.limit != null) console.log(`Лимит ключа: ${key.limit} ₽, осталось ${key.limit_remaining} ₽`);

const { data } = await client.activity.get();
for (const row of data) console.log(row.date, row.model.padEnd(45), `${row.cost} ₽`, `${row.requests} запросов`);
