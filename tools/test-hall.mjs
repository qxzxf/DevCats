/* Проверка сервера зала на настоящем хранилище Blobs в памяти */
import { BlobsServer } from '@netlify/blobs/server';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hall-')), srv = new BlobsServer({ directory: dir, token: 't' }), { port } = await srv.start();
const edge = `http://localhost:${port}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ siteID: 's', token: 't', edgeURL: edge, uncachedEdgeURL: edge })).toString('base64');
const { default: hall } = await import('../netlify/functions/hall.mjs');
const O = 'https://devcats.netlify.app', ctx = { deploy: { context: 'production' } };
const post = async (b, h = { origin: O }) => { const r = await hall(new Request(O + '/api/hall', { method: 'POST', headers: h, body: typeof b === 'string' ? b : JSON.stringify(b) }), ctx); return { s: r.status, ...(await r.json()) }; };
const get = async () => (await hall(new Request(O + '/api/hall'), ctx)).json();
const A = { id: 'a'.repeat(12), key: '1'.repeat(32) }, B = { id: 'b'.repeat(12), key: '2'.repeat(32) };
try {
  assert.equal((await get()).total, 0);
  assert.equal((await post({ a: 'join', ...A, score: 25, coat: 'ginger' })).days, 1);
  assert.equal((await post({ a: 'join', ...B, score: 40, coat: 'black' })).s, 200);
  assert.equal((await post({ a: 'join', ...A, score: 30, coat: 'ginger' })).days, 1, 'повтор в тот же день не добавляет дежурство');
  let l = await get(); assert.equal(l.total, 2); assert.equal(l.fresh.find(c => c.id === A.id).score, 30);
  assert.equal((await post({ a: 'join', id: A.id, key: B.key, score: 1, coat: 'black' })).s, 403, 'чужой паспорт не переписать');
  // локальный эмулятор Blobs не атомарен, поэтому при одновременных кликах проверяем не ответы, а итоговый счёт
  await Promise.all(Array.from({ length: 8 }, () => post({ a: 'pet', ...A, to: B.id })));
  assert.equal((await get()).top[0].p, 1, 'восемь кликов сразу — одно поглаживание');
  assert.equal((await post({ a: 'pet', ...A, to: B.id })).s, 409, 'второй раз за день нельзя');
  await Promise.all(Array.from({ length: 6 }, () => post({ a: 'fish', ...A, to: B.id })));
  for (let i = 0; i < 3; i++) await post({ a: 'fish', ...A, to: B.id });
  assert.equal((await get()).top[0].f, 3, 'не больше трёх рыбок');
  assert.equal((await post({ a: 'fish', ...A, to: B.id })).error, 'nofish');
  assert.equal((await post({ a: 'pet', ...A, to: A.id })).s, 400, 'себя не погладить');
  l = await get(); assert.deepEqual([l.top[0].id, l.top[0].p, l.top[0].f], [B.id, 1, 3]);
  assert.deepEqual(Object.values((await post({ a: 'duty', ...B })).got), [[1, 3]]);
  for (const [b, h, code] of [[{ a: 'join', ...A, score: 99, coat: 'ginger' }, , 400], [{ a: 'join', ...A, score: 5, coat: '../x' }, , 400], [{ a: 'pet', ...A, to: '../../k' }, , 400], ['{', , 400], ['x'.repeat(600), , 400], [{ a: 'pet', ...A, to: B.id }, { origin: 'https://evil.example' }, 403], [{ a: 'pet', ...A, to: B.id }, {}, 403]])
    assert.equal((await post(b, h)).s, code);
  await post({ a: 'leave', ...B }); l = await get(); assert.equal(l.total, 1); assert.equal((await post({ a: 'duty', ...B })).s, 403);
  assert.ok(!/key|1{32}|2{32}/.test(JSON.stringify(l)), 'секреты наружу не уходят');
  console.log('ok   сервер зала');
} finally { await srv.stop(); fs.rmSync(dir, { recursive: true, force: true }); }
