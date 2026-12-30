/* Общее для функций: ответы, хранилище, проверка запроса. Имён, почты и IP в хранилище нет */
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

export const DAY = 864e5;
export const sha = s => createHash('sha256').update(s).digest();
export const json = (o, status = 200, headers = {}) => Response.json(o, { status, headers: { 'cache-control': 'no-store', ...headers } });
export const store = (name, ctx) => getStore({ name: ctx?.deploy?.context && ctx.deploy.context !== 'production' ? name + '-preview' : name, consistency: 'strong' });
export const keys = async (s, prefix) => (await s.list({ prefix })).blobs.map(b => b.key);
export const same = (hex, buf) => { const a = Buffer.from(hex, 'hex'); return a.length === buf.length && timingSafeEqual(a, buf); };

/* Пускаем только запросы со своего сайта, короткие и с правильным номером. Вернёт тело или готовый отказ */
export async function body(req, max) {
  const origin = req.headers.get('origin');
  let host = ''; try { host = new URL(origin).host; } catch {}
  if (!host || host !== new URL(req.url).host) return { bad: json({ error: 'origin' }, 403) };
  const raw = await req.text();
  if (raw.length > max) return { bad: json({ error: 'size' }, 400) };
  let b; try { b = JSON.parse(raw); } catch { return { bad: json({ error: 'json' }, 400) }; }
  if (!b || !/^[0-9a-f]{12}$/.test(b.id) || !/^[0-9a-f]{32}$/.test(b.key)) return { bad: json({ error: 'id' }, 400) };
  return { b };
}
