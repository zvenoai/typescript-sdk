import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ZvenoAI, ZvenoAIClient } from '../../src';
import { Binary, MockServer } from './mock-server';

let server: MockServer;
let client: ZvenoAIClient;
beforeEach(async () => {
  server = await new MockServer().start();
  client = new ZvenoAIClient({ apiKey: 'k', baseUrl: server.url, maxRetries: 0 });
});
afterEach(() => server.stop());

const FILE = {
  id: 'file_1',
  object: 'file',
  bytes: 5,
  created_at: 1766000000,
  filename: 'a.txt',
  purpose: 'user_data',
  status: 'processed',
};
const CONTAINER_FILE = {
  id: 'cfile_1',
  object: 'container.file',
  container_id: 'cntr_1',
  bytes: 5,
  created_at: 1766000000,
  path: '/home/a.txt',
  source: 'user',
};
const CONTAINER = {
  id: 'cntr_1',
  object: 'container',
  name: 'report',
  created_at: 1,
  status: 'expired',
  last_active_at: 1,
  expires_after: { anchor: 'last_active_at', minutes: 20 },
};

/** Поля multipart-тела: имя поля → заголовки и значение части. */
function formParts(raw: string): Record<string, string> {
  return Object.fromEntries(
    raw
      .split(/--[^\r\n]+\r\n/)
      .filter((part) => part.includes('name="'))
      .map((part) => [/name="([^"]+)"/.exec(part)![1]!, part.split('\r\n--')[0]!.trimEnd()]),
  );
}

describe('files and containers', () => {
  it('uploads a file with its name and expiry', async () => {
    server.on('POST', '/v1/files', FILE);
    const file = await client.files.upload({
      file: { data: Buffer.from('hello'), filename: 'a.txt', contentType: 'text/plain' },
      'expires_after[anchor]': 'created_at',
      'expires_after[seconds]': 3600,
    });
    expect((file as ZvenoAI.OpenAiFile).filename).toBe('a.txt');
    const parts = formParts(server.last.raw);
    expect(parts['file']).toContain('filename="a.txt"');
    expect(parts['file']).toMatch(/hello$/);
    expect(parts['expires_after[anchor]']).toMatch(/created_at$/);
    expect(parts['expires_after[seconds]']).toMatch(/3600$/);
  });

  it('downloads file content byte for byte', async () => {
    const data = Buffer.from([0, 255, 10, 13, 128]);
    server.on('GET', '/v1/files/file_1/content', new Binary(data, 'image/png'));
    const content = await client.files.getContent({ file_id: 'file_1' });
    expect(Buffer.from(await content.arrayBuffer())).toEqual(data);
  });

  it('creates a container, adds an existing file and promotes a result', async () => {
    server.on('POST', '/v1/containers', CONTAINER);
    server.on('POST', '/v1/containers/cntr_1/files', CONTAINER_FILE);
    server.on('POST', '/v1/containers/cntr_1/files/cfile_1/promote', FILE);

    const container = await client.containers.create({ name: 'report' });
    expect(server.last.json).toEqual({ name: 'report' });
    const added = await client.containers.files.upload({ container_id: container.id, file_id: 'file_1' });
    expect(added.path).toBe('/home/a.txt');
    expect(formParts(server.last.raw)['file_id']).toMatch(/file_1$/);
    const promoted = await client.containers.files.promote({ container_id: container.id, file_id: added.id });
    expect(promoted.id).toBe('file_1');
  });

  it('pages container files and maps 404 to NotFoundError', async () => {
    server.on('GET', '/v1/containers/cntr_1/files', {
      object: 'list',
      data: [CONTAINER_FILE],
      has_more: true,
      first_id: 'cfile_1',
      last_id: 'cfile_1',
    });
    const page = await client.containers.files.list({ container_id: 'cntr_1', limit: 1, after: 'cfile_0' });
    expect(Object.fromEntries(server.last.query)).toEqual({ limit: '1', after: 'cfile_0' });
    expect(page.has_more).toBe(true);
    await expect(client.containers.get({ container_id: 'cntr_2' })).rejects.toBeInstanceOf(ZvenoAI.NotFoundError);
  });

  it('reads and deletes containers and their files at the right URLs', async () => {
    const data = Buffer.from([0, 255, 10, 13, 128]);
    const file = { container_id: 'cntr_1', file_id: 'cfile_1' };
    server.on('GET', '/v1/containers', { object: 'list', data: [CONTAINER], has_more: false });
    server.on('GET', '/v1/containers/cntr_1/files/cfile_1', CONTAINER_FILE);
    server.on('GET', '/v1/containers/cntr_1/files/cfile_1/content', new Binary(data, 'image/png'));
    server.on('DELETE', '/v1/containers/cntr_1/files/cfile_1', {
      id: 'cfile_1',
      object: 'container.file.deleted',
      deleted: true,
    });
    server.on('DELETE', '/v1/containers/cntr_1', { id: 'cntr_1', object: 'container.deleted', deleted: true });

    expect((await client.containers.list()).data.map((container) => container.id)).toEqual(['cntr_1']);
    expect((await client.containers.files.get(file)).path).toBe('/home/a.txt');
    const content = await client.containers.files.getContent(file);
    expect(Buffer.from(await content.arrayBuffer())).toEqual(data);
    expect((await client.containers.files.delete(file)).deleted).toBe(true);
    expect((await client.containers.delete({ container_id: 'cntr_1' })).deleted).toBe(true);
  });
});
