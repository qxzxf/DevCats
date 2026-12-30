/* Сравнение с остальными: «ты обошёл 62%». Хранится только число и обезличенный след игрока.

   s/<день>/<игра>/<кто>.<счёт>   игры: задача дня засчитывается один раз, в аркаде остаётся лучший счёт за день
   q/<стек>-<уровень>/<кто>.<счёт>  тесты: считается только первая попытка

   <кто> — хэш номера и секрета из браузера. По нему нельзя узнать ни человека, ни его паспорт в зале. */
import { DAY, sha, json, store, keys, body } from '../lib.mjs';

const DAILY = { case: 3, regex: 10, word: 10, wires: 10, mines: 10 };              // игра → наибольший возможный счёт
const ARCADE = { oncall: 1e4, merge: 1e7, lgtm: 1e5, snake: 1e4, stack: 1e4, tree: 1e5 };
const QUIZ = /^q-(js|ts|react|vue|css|node|php|py|java|kotlin|cs|go|rust|cpp|swift|1c|sql|algo|ds|git|linux|docker|net|qa)-([0-3])$/;
/* день 1 — 29 декабря 2026. У человека дата может отличаться от нашей на сутки */
const today = () => Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.UTC(2026, 11, 29)) / DAY) + 1;

export default async (req, ctx) => {
  const { b, bad } = await body(req, 300);
  if (bad) return bad;
  const { score } = b, game = typeof b.game === 'string' ? b.game : '', quiz = QUIZ.exec(game), arcade = Object.hasOwn(ARCADE, game);
  const max = quiz ? 5 : arcade ? ARCADE[game] : Object.hasOwn(DAILY, game) ? DAILY[game] : -1;
  if (!Number.isInteger(score) || score < 0 || score > max) return json({ error: 'data' }, 400);
  if (!quiz && (!Number.isInteger(b.day) || Math.abs(b.day - today()) > 1)) return json({ error: 'day' }, 400);

  const s = store('play', ctx), who = sha(b.id + b.key).toString('hex').slice(0, 16), at = quiz ? `q/${quiz[1]}-${quiz[2]}/` : `s/${b.day}/${game}/`;
  let rows = (await keys(s, at)).map(k => { const [w, n] = k.slice(at.length).split('.'); return { k, w, n: +n }; });
  const mine = rows.filter(r => r.w === who), old = mine.length ? Math.max(...mine.map(r => r.n)) : -1;
  if (!mine.length || arcade && score > old) {
    await s.set(`${at}${who}.${score}`, '');
    await Promise.all(mine.map(r => s.delete(r.k)));
    rows = rows.filter(r => r.w !== who).concat({ w: who, n: score });
  }
  // у каждого один, лучший счёт, даже если две вкладки записали два
  const best = new Map(); for (const r of rows) best.set(r.w, Math.max(r.n, best.get(r.w) ?? -1));
  const all = [...best.values()], hist = {};
  if (max <= 10) for (const n of all) hist[n] = (hist[n] || 0) + 1;
  return json({ n: all.length, better: all.filter(n => n > score).length, same: all.filter(n => n === score).length, ...(max <= 10 ? { hist } : {}) });
};

export const config = { path: '/api/play', method: 'POST', rateLimit: { windowSize: 60, windowLimit: 40, aggregateBy: ['ip', 'domain'] } };
