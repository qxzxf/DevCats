/* Зал паспортов. Хранилище: Netlify Blobs, без счётчиков, каждая реакция — отдельный ключ,
   поэтому параллельные клики не затирают друг друга, а повтор не засчитывается.

   p/<id>/<время>.<счёт>.<окрас>.<дней>   паспорт целиком в имени ключа: зал читается одним списком
   k/<id>                                 хэш секрета владельца
   d/<id>/<день>                          дежурство
   r/<день>/<id>/<p|f>/<кто>              погладили / угостили
   f/<день>/<кто>/<0..2>                  три рыбки в день

   Имён, почты и IP здесь нет. */
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const DAY = 864e5, FISH = 3;
const COATS = ['ginger', 'tabby', 'black', 'tux', 'white', 'british', 'calico', 'siam', 'sphynx', 'norton'];
const day = (shift = 0) => new Date(Date.now() - shift * DAY).toISOString().slice(0, 10);
const week = () => [0, 1, 2, 3, 4, 5, 6].map(day);
const sha = s => createHash('sha256').update(s).digest();
const json = (o, status = 200, headers = {}) => Response.json(o, { status, headers: { 'cache-control': 'no-store', ...headers } });

const db = ctx => getStore({ name: ctx?.deploy?.context && ctx.deploy.context !== 'production' ? 'hall-preview' : 'hall', consistency: 'strong' });
const keys = async (s, prefix) => (await s.list({ prefix })).blobs.map(b => b.key);

function parse(key) {
  const [, id, rest] = key.split('/'), [t, score, coat, days] = (rest || '').split('.');
  return { id, t: parseInt(t, 36), score: +score, coat, days: +days };
}
async function mine(s, id) {
  const all = await keys(s, `p/${id}/`);
  return { all, last: all.map(parse).sort((a, b) => b.days - a.days)[0] };
}
async function put(s, id, o, old) {
  const key = `p/${id}/${o.t.toString(36)}.${o.score}.${o.coat}.${o.days}`;
  await s.set(key, '');
  await Promise.all(old.filter(k => k !== key).map(k => s.delete(k)));
}
async function owns(s, id, key) {
  const saved = await s.get(`k/${id}`);
  if (!saved) return false;
  const a = Buffer.from(saved, 'hex'), b = sha(key);
  return a.length === b.length && timingSafeEqual(a, b);
}
async function duty(s, id) {
  await s.set(`d/${id}/${day()}`, '', { onlyIfNew: true });
  return (await keys(s, `d/${id}/`)).length;
}
async function got(s, id) {
  const out = {};
  await Promise.all(week().map(async d => {
    const k = await keys(s, `r/${d}/${id}/`);
    if (k.length) out[d] = [k.filter(x => x.split('/')[3] === 'p').length, k.filter(x => x.split('/')[3] === 'f').length];
  }));
  return out;
}

async function list(s) {
  const [ps, ...rs] = await Promise.all([keys(s, 'p/'), ...week().map(d => keys(s, `r/${d}/`))]);
  const cats = new Map();
  for (const p of ps.map(parse)) { const o = cats.get(p.id); if (!o || p.days > o.days) cats.set(p.id, { ...p, p: 0, f: 0 }); }
  for (const k of rs.flat()) { const [, , id, kind] = k.split('/'), c = cats.get(id); if (c) c[kind]++; }
  const all = [...cats.values()], w = c => c.p + c.f * 3;
  return { total: all.length, top: all.filter(w).sort((a, b) => w(b) - w(a) || b.t - a.t).slice(0, 6), fresh: all.sort((a, b) => b.t - a.t).slice(0, 48) };
}

export default async (req, ctx) => {
  const s = db(ctx);
  if (req.method === 'GET') return json(await list(s), 200, { 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, s-maxage=20' });

  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== new URL(req.url).host) return json({ error: 'origin' }, 403);
  const raw = await req.text();
  if (raw.length > 500) return json({ error: 'size' }, 400);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: 'json' }, 400); }
  const { a, id, key, to } = b || {};
  if (!/^[0-9a-f]{12}$/.test(id) || !/^[0-9a-f]{32}$/.test(key)) return json({ error: 'id' }, 400);

  if (a === 'join') {
    if (!Number.isInteger(b.score) || b.score < 0 || b.score > 50 || !COATS.includes(b.coat)) return json({ error: 'data' }, 400);
    await s.set(`k/${id}`, sha(key).toString('hex'), { onlyIfNew: true });
    if (!await owns(s, id, key)) return json({ error: 'owner' }, 403);
    const m = await mine(s, id), days = await duty(s, id);
    await put(s, id, { t: m.last?.t || Date.now(), score: b.score, coat: b.coat, days }, m.all);
    return json({ days, got: await got(s, id) });
  }
  if (!await owns(s, id, key)) return json({ error: 'owner' }, 403);

  if (a === 'duty') {
    const m = await mine(s, id); if (!m.last) return json({ error: 'gone' }, 404);
    const days = await duty(s, id);
    if (days !== m.last.days) await put(s, id, { ...m.last, days }, m.all);
    return json({ days, got: await got(s, id) });
  }
  if (a === 'leave') {
    const ks = (await Promise.all([keys(s, `p/${id}/`), keys(s, `d/${id}/`), ...week().map(d => keys(s, `r/${d}/${id}/`))])).flat();
    await Promise.all([...ks, `k/${id}`].map(k => s.delete(k)));
    return json({ ok: 1 });
  }
  if (a === 'pet' || a === 'fish') {
    if (!/^[0-9a-f]{12}$/.test(to) || to === id) return json({ error: 'to' }, 400);
    if (!(await keys(s, `p/${to}/`)).length) return json({ error: 'gone' }, 404);
    const d = day();
    if (a === 'pet') {
      const { modified } = await s.set(`r/${d}/${to}/p/${id}`, '', { onlyIfNew: true });
      return modified ? json({ ok: 1 }) : json({ error: 'already' }, 409);
    }
    for (let i = 0; i < FISH; i++) {
      if ((await s.set(`f/${d}/${id}/${i}`, to, { onlyIfNew: true })).modified) {
        await s.set(`r/${d}/${to}/f/${id}-${i}`, '');
        return json({ ok: 1, left: FISH - 1 - i });
      }
    }
    return json({ error: 'nofish', left: 0 }, 409);
  }
  return json({ error: 'action' }, 400);
};

export const config = { path: '/api/hall', method: ['GET', 'POST'], rateLimit: { windowSize: 60, windowLimit: 60, aggregateBy: ['ip', 'domain'] } };
