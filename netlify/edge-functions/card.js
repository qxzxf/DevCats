/* Картинка, которую соцсети показывают к ссылке на сайт. На праздниках отдаём новогоднюю,
   в остальное время запрос идёт дальше, к обычному card.png. Сроки те же, что в js/season.js */
export const inside = d => { const m = d.getUTCMonth(), n = d.getUTCDate(); return m === 11 ? n > 14 : m === 0 && n < 15; };
export default req => inside(new Date()) ? new URL('/c/ny.png', req.url) : undefined;
export const config = { path: '/card.png', onError: 'bypass' };
