import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

export interface RecordedRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  headers: Record<string, string | string[] | undefined>;
  json: any;
  /** Тело как есть; для multipart json не заполняется. */
  raw: string;
}

/** Ответ сервера в виде потока событий. */
export class SSE {
  /**
   * named — формат Anthropic Messages: строка event: с типом события и без [DONE] в конце.
   * cut — соединение рвётся после событий.
   */
  constructor(
    readonly events: unknown[],
    readonly named = false,
    readonly cut = false,
  ) {}

  encode(): string {
    if (this.named) {
      return this.events
        .map((e) => `event: ${(e as { type: string }).type}\ndata: ${JSON.stringify(e)}\n\n`)
        .join('');
    }
    return this.events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join('') + (this.cut ? '' : 'data: [DONE]\n\n');
  }
}

/** Ответ сервера с двоичным телом. */
export class Binary {
  constructor(
    readonly data: Buffer,
    readonly contentType: string,
  ) {}
}

/** Отказ долгого запроса: HTTP 200, пробелы удержания соединения и тело ошибки. */
export const held = (body: unknown): Binary =>
  new Binary(Buffer.from('\n         \n'.repeat(3) + JSON.stringify(body)), 'application/json');

/** Локальный мок-сервер ZvenoAI: записывает запросы и отдаёт заданные ответы. */
export class MockServer {
  readonly requests: RecordedRequest[] = [];
  private routes = new Map<string, { status: number; body: unknown }>();
  private once = new Map<string, { status: number; body: unknown }[]>();
  private server: Server;
  url = '';

  constructor() {
    this.server = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const u = new URL(req.url ?? '/', 'http://localhost');
        const raw = Buffer.concat(chunks).toString();
        this.requests.push({
          method: req.method ?? '',
          path: u.pathname,
          query: u.searchParams,
          headers: req.headers,
          json: raw && req.headers['content-type']?.includes('json') ? JSON.parse(raw) : undefined,
          raw,
        });
        const key = `${req.method} ${u.pathname}`;
        const route = this.once.get(key)?.shift() ?? this.routes.get(key) ?? {
          status: 404,
          body: { error: { code: 404, message: 'not found' } },
        };
        if (route.body instanceof SSE) {
          res.writeHead(route.status, { 'content-type': 'text/event-stream' });
          if (route.body.cut) res.write(route.body.encode(), () => res.destroy());
          else res.end(route.body.encode());
          return;
        }
        if (route.body instanceof Binary) {
          res.writeHead(route.status, { 'content-type': route.body.contentType });
          res.end(route.body.data);
          return;
        }
        res.writeHead(route.status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(route.body));
      });
    });
  }

  async start(): Promise<this> {
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve));
    this.url = `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`;
    return this;
  }

  stop(): Promise<void> {
    return new Promise((resolve) => this.server.close(() => resolve()));
  }

  on(method: string, path: string, body: unknown, status = 200): void {
    this.routes.set(`${method} ${path}`, { status, body });
  }

  /** Ответ на один следующий запрос; дальше отвечает маршрут из on(). */
  onOnce(method: string, path: string, body: unknown, status = 200): void {
    const key = `${method} ${path}`;
    this.once.set(key, [...(this.once.get(key) ?? []), { status, body }]);
  }

  get last(): RecordedRequest {
    return this.requests[this.requests.length - 1]!;
  }
}

export const CHAT_COMPLETION = {
  id: 'gen-1',
  object: 'chat.completion',
  created: 1,
  model: 'anthropic/claude-sonnet-4.5',
  choices: [{ index: 0, message: { role: 'assistant', content: 'ок' }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 3, completion_tokens: 1, total_tokens: 4 },
};
