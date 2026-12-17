// Провайдеры модели и выбор провайдера: без хранения данных, сначала дешёвые, с потолком цены.
import { ZvenoAIClient } from 'zvenoai';

const client = new ZvenoAIClient();

const { providers } = await client.models.listProviders({ vendor: 'anthropic', model: 'claude-sonnet-4.6' });
for (const p of providers) {
  console.log(`${p.provider.padEnd(30)} вход ${p.price_in_per_1k} ₽  выход ${p.price_out_per_1k} ₽ за 1000 токенов`);
}

const completion = await client.chat.send({
  model: 'anthropic/claude-sonnet-4.6',
  messages: [{ role: 'user', content: 'Одной фразой: зачем нужен ZDR?' }],
  provider: { zdr: true, sort: 'price', max_price: { prompt: 1, completion: 5 } },
});
console.log(completion.choices[0]?.message.content);
