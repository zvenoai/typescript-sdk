// Чат, стриминг и стоимость генерации. Запуск: ZVENOAI_API_KEY=... npx tsx examples/chat.ts
import { ZvenoAIClient } from 'zvenoai';

const client = new ZvenoAIClient();

const completion = await client.chat.send({
  model: 'anthropic/claude-sonnet-4.6',
  messages: [{ role: 'user', content: 'Привет! Расскажи о себе в двух предложениях.' }],
});
console.log(completion.choices[0]?.message.content);

const { data: generation } = await client.generations.get({ id: completion.id });
console.log(`Стоимость: ${generation.total_cost} ${generation.currency}, провайдер: ${generation.provider}`);

const stream = await client.chat.sendStream({
  model: 'deepseek/deepseek-v4.1-flash',
  messages: [{ role: 'user', content: 'Напиши хайку про Москву' }],
});
for await (const chunk of stream) {
  if (chunk.error) throw new Error(`Поток оборвался: ${chunk.error.message}`);
  process.stdout.write(chunk.choices[0]?.delta?.content ?? '');
}
console.log();
