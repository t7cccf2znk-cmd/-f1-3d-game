import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

test('Vite démarre et sert la page du jeu sur loopback', async () => {
  const server = await createServer({
    root: process.cwd(),
    logLevel: 'silent',
    server: {
      host: '127.0.0.1',
      port: 0,
    },
  });

  try {
    await server.listen();
    const address = server.httpServer?.address();
    assert.ok(address && typeof address === 'object' && 'port' in address);
    const response = await fetch(`http://127.0.0.1:${address.port}/`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /id="app"/);
    assert.match(html, /\/src\/main\.ts/);
  } finally {
    await server.close();
  }
});
