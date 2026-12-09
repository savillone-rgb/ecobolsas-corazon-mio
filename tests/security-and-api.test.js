import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function withServer(fn) {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/health expone cabeceras de seguridad y cero secretos', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));

    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.security.secretsExposedToClient, false);
  });
});

test('POST /api/ai/parse-order interpreta pedido escolar y rechaza entradas inválidas', async () => {
  await withServer(async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/api/ai/parse-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'ab' }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/api/ai/parse-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Jardín Tallerato: 70 bolsas rojas con manijas amarillas y estampa blanca de 40x50, y 30 bolsas amarillas con manijas rojas y estampa roja de 30x40, y 10 mochilas de 40x30 rojas con cordón amarillo.',
      }),
    });
    assert.equal(okRes.status, 200);
    const payload = await okRes.json();
    assert.ok(Array.isArray(payload.data.items));
    assert.ok(payload.data.items.some((i) => i.productId === 'bolsa_friselina' && i.quantity === 70 && i.size === '40x50'));
    assert.ok(payload.data.items.some((i) => i.productId === 'bolsa_friselina' && i.quantity === 30 && i.size === '30x40'));
    assert.ok(payload.data.items.some((i) => i.productId === 'mochila' && i.quantity === 10));
  });
});

test('POST /api/ai/draft-reply respeta reglas de marca y valida payload', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/ai/draft-reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schoolOrClient: 'Escuela Sarmiento',
        items: [{ label: 'Bolsa de friselina gruesa', quantity: 50 }],
        estimatedTotal: 140000,
        showEstimatedPrice: true,
        tone: 'calido',
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.reply.includes('Ecobolsas Corazón Mío'));
    assert.ok(body.reply.includes('efectivo o transferencia'));
    assert.ok(!/estampador/i.test(body.reply));
  });
});

test('Build estático en dist/ no contiene claves API ni secretos embebidos', () => {
  const distDir = path.join(ROOT_DIR, 'dist');
  assert.ok(fs.existsSync(distDir), 'Debe existir dist/ luego de npm run build');

  const filesToScan = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(html|js|css)$/i.test(entry.name)) filesToScan.push(full);
    }
  }
  walk(distDir);

  assert.ok(filesToScan.length > 0, 'Debe haber archivos compilados en dist/');
  for (const file of filesToScan) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(!content.includes('GEMINI_API_KEY'), `Secreto encontrado en ${file}`);
    assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(content), `Posible API key de Google en ${file}`);
  }
});
