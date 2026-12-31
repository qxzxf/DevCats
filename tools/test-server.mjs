/* Проверка серверных функций на настоящем хранилище Blobs во временной папке */
import { BlobsServer } from '@netlify/blobs/server';
import fs from 'node:fs'; import vm from 'node:vm'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hall-')), srv = new BlobsServer({ directory: dir, token: 't' }), { port } = await srv.start();
const edge = `http://localhost:${port}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ siteID: 's', token: 't', edgeURL: edge, uncachedEdgeURL: edge })).toString('base64');
const { default: hall } = await import('../netlify/functions/hall.mjs');
const { default: play } = await import('../netlify/functions/play.mjs');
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
  // визы за тесты: чужие коды и повторы отбрасываем, дежурство их обновляет
  await post({ a: 'join', ...A, score: 30, coat: 'ginger', v: ['js3', 'sql1', 'js0', 'evil2', 'go9', '../k', 7, 'constructor1'] });
  assert.deepEqual((await get()).fresh.find(c => c.id === A.id).v, ['js3', 'sql1']);
  assert.equal((await post({ a: 'duty', ...A })).s, 200); assert.deepEqual((await get()).fresh.find(c => c.id === A.id).v, ['js3', 'sql1'], 'дежурство без виз ничего не стирает');
  await post({ a: 'duty', ...A, v: ['go2'] }); l = await get(); assert.deepEqual(l.fresh.find(c => c.id === A.id).v, ['go2']); assert.equal(l.total, 1);
  console.log('ok   сервер зала');

  const say = async (who, b, h = { origin: O }) => { const r = await play(new Request(O + '/api/play', { method: 'POST', headers: h, body: JSON.stringify({ ...who, ...b }) }), ctx); return { s: r.status, ...(await r.json()) }; };
  const no = Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.UTC(2026, 11, 29)) / 864e5) + 1, P = i => ({ id: String(i).repeat(12), key: String(i).repeat(32) });
  let r = await say(P(1), { game: 'case', day: no, score: 2 }); assert.deepEqual([r.n, r.better, r.same], [1, 0, 1]);
  r = await say(P(2), { game: 'case', day: no, score: 3 }); assert.deepEqual([r.n, r.better, r.same], [2, 0, 1]);
  r = await say(P(1), { game: 'case', day: no, score: 3 }); assert.deepEqual(r.hist, { 2: 1, 3: 1 }, 'задачу дня не переиграть');
  await say(P(1), { game: 'snake', day: no, score: 10 }); await say(P(1), { game: 'snake', day: no, score: 4 }); await say(P(2), { game: 'snake', day: no, score: 7 }); await say(P(1), { game: 'snake', day: no, score: 12 });
  r = await say(P(2), { game: 'snake', day: no, score: 7 }); assert.deepEqual([r.n, r.better, r.same, r.hist], [2, 1, 1, undefined], 'в аркаде у каждого один, лучший счёт');
  await say(P(1), { game: 'q-js-2', score: 2 }); r = await say(P(1), { game: 'q-js-2', score: 5 }); assert.deepEqual(r.hist, { 2: 1 }, 'в тестах считается первая попытка');
  for (const b of [{ game: 'case', day: no, score: 4 }, { game: 'case', day: no + 3, score: 1 }, { game: 'case', score: 1 }, { game: 'constructor', day: no, score: 1 }, { game: '../k', day: no, score: 1 }, { game: 'q-js-4', score: 1 }, { game: 'snake', day: no, score: 1.5 }, { game: 'snake', day: no, score: -1 }, { game: ['case'], day: no, score: 1 }]) assert.equal((await say(P(3), b)).s, 400, JSON.stringify(b));
  assert.equal((await say(P(3), { game: 'case', day: no, score: 1 }, { origin: 'https://evil.example' })).s, 403);
  assert.equal((await say({ id: 'x', key: 'y' }, { game: 'case', day: no, score: 1 })).s, 400);
  console.log('ok   сервер игр');

  // картинка к ссылке на сайт: новогодняя ровно в те дни, когда на сайте праздник
  const { default: card, inside } = await import('../netlify/edge-functions/card.js'), season = fs.readFileSync(new URL('../js/season.js', import.meta.url), 'utf8');
  for (let i = 0; i < 366; i++) {
    const d = new Date(Date.UTC(2026, 11, 1 + i, 12)), window = {}; vm.runInNewContext(season, { window, location: { search: '' }, Date: class extends Date { constructor() { super(d); } } });
    assert.equal(inside(d), window.Season.on, 'сроки праздника разошлись: ' + d.toISOString().slice(0, 10));
  }
  assert.equal(String(card(new Request(O + '/card.png')) || ''), inside(new Date()) ? O + '/c/ny.png' : '');
  console.log('ok   картинка к ссылке');
} finally { await srv.stop(); fs.rmSync(dir, { recursive: true, force: true }); }
