/* Проверка в настоящем браузере: npm test. Можно часть: node tools/test.js игры тесты */
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const HOME = path.join(__dirname, '..'), ROOT = process.env.DIST ? path.join(HOME, 'dist') : HOME, TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', webp: 'image/webp', avif: 'image/avif' };
const CSP = fs.readFileSync(path.join(HOME, 'netlify.toml'), 'utf8').match(/Content-Security-Policy = "([^"]+)"/)[1]; // защита та же, что на сайте
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'content-security-policy': CSP }); fs.createReadStream(f).pipe(r);
});
const ids = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));

(async () => {
  await new Promise(r => srv.listen(0, r));
  const U = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), errors = [];
  /* open('exam/37', { mem: {…}, ny: 1, en: 1, w: 390, h: 664, date: '2027-01-02T12:00' }) */
  const open = async (hash = '', o = {}) => {
    const w = o.w || 1440, h = o.h || 900, touch = Math.min(w, h) < 700;
    const c = await b.newContext({ viewport: { width: w, height: h }, locale: o.en ? 'en-US' : 'ru-RU', hasTouch: touch, isMobile: touch, timezoneId: 'Europe/Moscow', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: o.still ? 'reduce' : 'no-preference' });
    await c.addInitScript(m => { try { if (!localStorage.devcats2) localStorage.devcats2 = m; } catch {} }, JSON.stringify({ night: false, ...o.mem })); // на пустой странице хранилища нет
    const p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => errors.push((hash || 'главная') + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push((hash || 'главная') + ': ' + m.text()); });
    if (o.date) await p.clock.setFixedTime(new Date(o.date));
    if (o.before) await o.before(p);
    await p.goto(U + '?ny=' + (o.ny || 0) + (hash ? '#' + hash : '')); await p.waitForSelector('#cat svg'); return p;
  };
  const clip = p => p.evaluate(() => navigator.clipboard.readText());
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  const T = {
    async 'доступность: фокус идёт за экраном, фраза и итог звучат'() {
      const p = await open('', { mem: { quiz: { js: { b: [5], s: [] } }, shut: 1 } }), at = () => p.evaluate(() => { const a = document.activeElement, d = document.getElementById(a.getAttribute('aria-describedby') || '-'); return a.tagName + ' ' + a.textContent.trim() + (d ? ' | ' + d.textContent : ''); });
      await p.focus('#kNext'); const said = []; for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(120); said.push(await p.textContent('#live')); }
      assert.equal(new Set(said).size, 3); await p.waitForTimeout(900); assert.equal(await p.innerText('.phrase'), said[2]); assert.match(await at(), /^BUTTON Следующий кот/);
      await p.evaluate(() => { DevCats.toast('Проба', 5000, [['Да', () => {}]]); document.querySelector('#toast button').focus(); }); await p.keyboard.press('Enter'); assert.match(await at(), /^BUTTON Следующий кот/, 'из закрытого сообщения фокус не вернулся');
      for (const [i, h] of [[2, 'Задачи дня'], [3, 'Тесты по стекам'], [4, ''], [7, '']]) { await p.focus(`.fbar button:nth-child(${i})`); await p.keyboard.press('Enter'); await p.waitForFunction(h => document.activeElement.tagName === 'H2' && document.activeElement.textContent.includes(h), h); }
      await p.evaluate(() => { location.hash = 'test/js'; }); await p.waitForSelector('.qz-lv button'); await p.focus('.qz-lv button'); await p.keyboard.press('Enter'); await p.waitForSelector('.qz-body button'); assert.match(await at(), /^H2/); await p.keyboard.press('1'); assert.match(await at(), /^BUTTON Дальше \| .{12}/); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.activeElement.tagName === 'H2');
    },
    async 'доступность: через три минуты тишины всё замирает и просыпается от касания'() {
      const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(); p.on('pageerror', e => errors.push('сон: ' + e.message)); const cls = () => p.evaluate(() => document.getElementById('room').className);
      await p.clock.install({ time: new Date('2027-02-05T12:00:00') }); await p.goto(U + '?ny=0'); await p.waitForSelector('#cat svg'); await p.clock.runFor(2000); await p.clock.fastForward(170000); assert.doesNotMatch(await cls(), /nap/); await p.clock.fastForward(15000); assert.match(await cls(), /nap/);
      assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.phrase u'), '::after').animationPlayState), 'paused');
      await p.clock.fastForward(44 * 6e4); await p.touchscreen.tap(200, 300); await p.clock.runFor(600); assert.doesNotMatch(await cls(), /nap/); assert.match(await p.innerText('#bubble'), /не было 4\d мин/); await c.close();
    },
    async 'код: на одном уровне нет двух функций с одним именем'() {
      // вторая молча заменила бы первую: так из «Поделиться» однажды пропала ссылка
      const walk = d => fs.readdirSync(path.join(HOME, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : e.name.endsWith('.js') ? [d + '/' + e.name] : []), twice = [];
      for (const f of walk('js')) { const seen = {}; for (const [, n] of fs.readFileSync(path.join(HOME, f), 'utf8').matchAll(/^ {2}function (\w+)/gm)) { if (seen[n]) twice.push(f + ': ' + n); seen[n] = 1; } }
      assert.deepEqual(twice, []);
    },
    async 'фразы: влезают на всех экранах'() {
      const sizes = [[1440, 900], [1024, 640], [390, 664], [320, 568], [844, 390]];
      await Promise.all(sizes.map(async ([w, h]) => {
        for (const en of [0, 1]) {
          const p = await open('', { w, h, en, still: 1 });
          const bad = await p.evaluate(() => {
            const bad = [];
            for (const f of Content.PHRASES) {
              DevCats.showCat(f.id);
              const box = document.querySelector('.phrase').getBoundingClientRect(), q = document.querySelector('.phrase p'), r = q.getBoundingClientRect();
              if (r.bottom > box.bottom + 1 || r.top < box.top + 14 || q.scrollWidth > box.width) bad.push(f.id);
            }
            return bad;
          });
          assert.ok(!bad.length, `${w}x${h} ${en ? 'en' : 'ru'}: ${bad}`); assert.ok(await wide(p) <= 0, `${w}x${h}: страница шире экрана`);
          await p.context().close();
        }
      }));
    },
    async 'коты: пробел, стрелки, назад, стена переживает перезагрузку'() {
      const p = await open(); const h = [];
      for (let i = 0; i < 12; i++) { await p.keyboard.press('Space'); h.push(await p.evaluate(() => location.hash)); }
      assert.equal(new Set(h.map(x => x.split('/')[0])).size, 12, 'фразы не повторяются');
      await p.keyboard.press('ArrowLeft'); await p.waitForFunction(x => location.hash === x, h[10]);
      await p.keyboard.press('ArrowLeft'); await p.waitForFunction(x => location.hash === x, h[9]);
      await p.keyboard.press('ArrowRight'); assert.ok(!h.includes(await p.evaluate(() => location.hash)));
      const home = () => p.waitForFunction(() => !location.hash && DevCats.mode() === 'cat'); await p.goBack(); await home(); // один шаг до первого экрана, а не двенадцать котов задом наперёд
      await p.click('.fbar button:nth-child(8)'); await p.waitForFunction(() => location.hash === '#exit'); await p.goBack(); await home(); // шутка про выход с сайта не выкидывает
      await p.click('#kHit'); await p.reload(); await p.waitForSelector('.pin');
      await p.keyboard.press('7'); await p.waitForSelector('.wall'); assert.equal(await p.locator('.wall li').count(), 1);
      await p.click('.wall .rm'); assert.equal(await p.locator('.pin').count(), 0);
    },
    async 'коты: «Назад» не застревает на первом экране, стрелка помнит кота после перезагрузки'() {
      const p = await open('', { mem: { shut: 1 } }), at = () => p.evaluate(() => location.hash), first = () => p.waitForFunction(() => !location.hash && DevCats.mode() === 'cat');
      for (let i = 0; i < 3; i++) { await p.keyboard.press('ArrowRight'); await p.waitForFunction(() => location.hash); await p.keyboard.press('ArrowLeft'); await first(); await p.waitForTimeout(80); }
      await p.keyboard.press('ArrowRight'); await p.waitForFunction(() => location.hash); await p.click('#calendar'); await first(); await p.waitForTimeout(80); // листок тоже ведёт на первый экран
      await p.keyboard.press('ArrowRight'); const one = await at(); await p.keyboard.press('ArrowRight'); await p.waitForFunction(h => location.hash !== h, one); await p.reload(); await p.waitForSelector('#cat svg'); await p.waitForTimeout(300); await p.keyboard.press('ArrowLeft'); await p.waitForFunction(h => location.hash === h, one);
      await p.goBack(); await first(); await p.goBack(); assert.equal(p.url(), 'about:blank', 'со второго «Назад» должны уйти с сайта');
    },
    async 'коты: темы и поиск'() {
      const p = await open(); await p.click('#statR'); await p.waitForSelector('.ct-topics');
      const n = await p.evaluate(() => { const T = Content.TOPICS, all = Object.keys(T).flatMap(k => T[k].ids); return [all.length, new Set(all).size, Content.PHRASES.length, all.filter(i => !DevCats.byId(i)).length]; });
      assert.deepEqual(n, [n[2], n[2], n[2], 0], 'каждая фраза ровно в одной теме');
      await p.fill('.ct-find input', 'ревью'); await p.waitForSelector('.ct-list'); assert.ok(await p.locator('.ct-list li').count() >= 3);
      await p.fill('.ct-find input', 'щщщ'); await p.waitForFunction(() => /нет/.test(document.querySelector('.ct-out').textContent));
      await p.fill('.ct-find input', ''); await p.click('[data-t=git]');
      for (let i = 0; i < 6; i++) { assert.ok(await p.evaluate(() => Content.TOPICS.git.ids.includes(location.hash.slice(1).split('/')[0]))); await p.keyboard.press('Space'); }
      assert.match(await p.textContent('#statR'), /Git/);
    },
    async 'паспорт: экзамен, вызов другу, визы, картинка'() {
      const p = await open('exam/12', { mem: { quiz: { js: { b: [5, 5, 4], s: [] }, git: { b: [null, 4], s: [] }, sql: { b: [3], s: [] } } } });
      assert.match(await p.textContent('.scroll p'), /12 из 50/);
      for (let i = 0; i < 50; i += 2) await p.locator('.exam label').nth(i).click();
      assert.match(await p.textContent('.examfoot output'), /^25 /); assert.match(await p.textContent('#statL'), /12/);
      await p.click('[data-a=done]'); await p.waitForSelector('#passport[open]');
      const label = await p.getAttribute('#passCanvas', 'aria-label'); assert.match(label, /Матёрый/); assert.match(label, /JS/); assert.doesNotMatch(label, /SQL/);
      await p.click('#passShare'); await p.waitForSelector('#toast.acts.on'); await p.locator('#toast button').first().click();
      await p.waitForFunction(() => navigator.clipboard.readText().then(s => /exam\.html#25/.test(s)));
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('#passShare'); await p.waitForFunction(() => document.querySelectorAll('#toast.on button').length === 2); await p.locator('#toast button').nth(1).click(); })()]);
      assert.ok(fs.statSync(await d.path()).size > 50000);
    },
    async 'паспорт: GitHub, нет такого, пусто, лимит'() {
      const p = await open('github');
      const item = (d, m) => ({ commit: { author: { date: d }, message: m } });
      let reply = { json: { items: [item('2024-05-11T02:10:00.000+03:00', 'fix'), item('2024-05-11T03:10:00.000+03:00', 'fix again <b>'), item('2024-05-13T12:10:00.000+03:00', 'Add parser')] } };
      await p.route('https://api.github.com/**', r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, ...reply }));
      const go = async () => { await p.fill('.ghform input', 'octocat'); await p.click('.ghform .dos'); };
      await p.waitForSelector('.ghform'); await go(); await p.waitForSelector('#passport[open]');
      const label = await p.getAttribute('#passCanvas', 'aria-label');
      assert.match(label, /Ночной тыгыдык/); assert.match(label, /67%/); await p.click('#passClose');
      for (const [r, re] of [[{ status: 422, json: {} }, /нет/], [{ json: { items: [] } }, /не нашлось/], [{ status: 403, json: {} }, /подождать/]]) {
        reply = r; await go(); await p.waitForFunction(s => new RegExp(s).test(document.querySelector('.err').textContent), re.source);
      }
    },
    async 'живые: все фото одного размера, подписи на месте, кадр не прыгает'() {
      const list = await (async () => { const p = await open('live'); await p.waitForSelector('.lv-pic img'); const l = await p.evaluate(() => Photos.map(x => ({ id: x.id, bad: x.phrases.filter(i => !DevCats.byId(i)), n: x.phrases.length, alt: x.alt.length, by: !!x.author && /^https:/.test(x.source) }))); await p.context().close(); return l; })();
      assert.ok(list.length > 60, 'мало фото: ' + list.length); assert.equal(new Set(list.map(x => x.id)).size, list.length);
      for (const x of list) { assert.ok(!x.bad.length && x.n && x.alt === 2 && x.by, 'фото ' + x.id + ': ' + JSON.stringify(x)); for (const k of ['.webp', '.avif']) assert.ok(fs.existsSync(path.join(ROOT, 'live', x.id + k)), 'нет файла ' + x.id + k); }
      const extra = fs.readdirSync(path.join(ROOT, 'live')).filter(f => !list.some(x => x.id === f.replace(/\.(webp|avif)$/, ''))); assert.ok(!extra.length, 'лишние файлы: ' + extra);
      await Promise.all([[1440, 900], [390, 664], [844, 390]].map(async ([w, h]) => {
        const p = await open('live', { w, h }); const boxes = new Set();
        for (let i = 0; i < 10; i++) {
          await p.waitForFunction(() => { const i = document.querySelector('.lv-pic img'); return i && i.complete && i.naturalWidth; });
          const s = await p.evaluate(() => { const i = document.querySelector('.lv-pic img'), r = i.getBoundingClientRect(), v = document.querySelector('#view').getBoundingClientRect(), q = document.querySelector('.lv-word p').getBoundingClientRect(); return { n: i.naturalWidth + 'x' + i.naturalHeight, avif: /\.avif$/.test(i.currentSrc), box: [r.x, r.y, r.width, r.height].map(Math.round).join(), in: r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom && q.right <= v.right + 1 && q.bottom <= v.bottom + 1 }; });
          assert.equal(s.n, '960x720'); assert.ok(s.avif, 'фото не в AVIF'); assert.ok(s.in, `${w}x${h}: вылезло`); boxes.add(s.box); await p.click('[data-a=next]');
        }
        assert.equal(boxes.size, 1, `${w}x${h}: кадр прыгает ${[...boxes]}`); await p.context().close();
      }));
      const p = await open('live'); await p.click('[data-a=hit]'); assert.ok(await p.evaluate(() => !!DevCats.mem.wall[0].f)); const was = await p.evaluate(() => location.hash); await p.click('[data-a=next]'); await p.waitForFunction(h => location.hash !== h, was); await p.keyboard.press('ArrowLeft'); await p.waitForFunction(h => location.hash === h, was);
      await p.keyboard.press('7'); await p.waitForSelector('.wall img'); await p.click('.wall .open'); await p.waitForSelector('.lv-pic img'); assert.equal(await p.evaluate(() => location.hash), was);
    },
    async 'сеть: сбой, старая вкладка после обновления, застрявший кот'() {
      const lost = p => p.waitForFunction(() => /Не загрузилось/.test(document.querySelector('#toast.on')?.textContent)), JS = /js\/play\.js/;
      let p = await open(); await p.route(JS, r => r.abort()); await p.waitForFunction(() => fetch('js/play.js', { cache: 'no-store' }).then(() => false, () => true)); // обрыв начинает действовать не сразу
      await p.keyboard.press('2'); await lost(p); assert.equal(await p.evaluate(() => DevCats.mode()), 'cat');
      await p.unroute(JS); await p.keyboard.press('2'); await p.waitForSelector('.glist'); await p.context().close();
      p = await open('play/case', { before: p => p.route(JS, r => r.abort()) }); await lost(p); assert.equal(await p.evaluate(() => DevCats.mode()), 'cat', 'вместо игры должен лечь кот'); await p.context().close();
      // пока вкладка была открыта, вышла новая версия. Страницу перечитываем один раз и попадаем, куда шли
      for (const [now, ok] of [['b', 1], ['c', 0]]) {
        let docs = 0; const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
        p = await open('', { before: async p => {
          await p.route(/\/(\?ny=0)?$/, r => { docs++; return r.fulfill({ contentType: TYPES.html, body: html.replace(/<html lang="ru"[^>]*>/, `<html lang="ru" data-build="${docs > 1 ? 'b' : 'a'}">`) }); });
          await p.route(/build\.txt/, r => r.fulfill({ body: now })); await p.route(JS, r => docs > 1 && ok ? r.fallback() : r.abort());
        } });
        await p.keyboard.press('2'); if (ok) await p.waitForSelector('.glist'); else { await p.waitForFunction(() => sessionStorage.dcAgain && window.DevCats); await lost(p); await p.keyboard.press('2'); await p.waitForTimeout(300); }
        assert.ok(docs <= (ok ? 2 : 3), 'страница перечитывается по кругу: ' + docs); await p.context().close();
      }
      // не приехал сам код: через восемь секунд на экране ссылка, она и чинит
      const c = await b.newContext({ locale: 'ru-RU' }); p = await c.newPage(); await p.route(/js\/content\.js/, r => r.abort()); await p.goto(U);
      assert.ok(!await p.isVisible('.late')); await p.evaluate(() => document.querySelector('.late').getAnimations().forEach(a => a.finish())); assert.ok(await p.isVisible('.late'));
      await p.unroute(/js\/content\.js/); await p.click('.late'); await p.waitForSelector('#cat svg'); assert.equal(await p.locator('.late').count(), 0); await c.close();
    },
    async 'ссылки: markdown и страницы для мессенджеров'() {
      assert.ok(fs.existsSync(path.join(ROOT, 'c/ny.png')) && (!process.env.DIST || fs.existsSync(path.join(ROOT, 'card.png'))), 'нет картинки к ссылке на сайт');
      const p = await open('merge-conflict/tux'); await p.click('#kMd');
      assert.match(await clip(p), /c\/merge-conflict\.png\)\]\(.*c\/merge-conflict\.html\)$/);
      const cats = await p.evaluate(() => Content.PHRASES.map(f => f.id).concat('exam')), own = cats.concat(ids('js/games').map(i => 'play-' + i), ids('js/quiz').map(i => 'test-' + i));
      const live = fs.readdirSync(path.join(ROOT, 'live')).filter(f => f.endsWith('.webp')).map(f => 'live-' + f.replace('.webp', '')), miss = [];
      for (const f of ['c/snow.png', 'c/snow.html', 'c/en/snow.html']) if (!fs.existsSync(path.join(ROOT, f))) miss.push(f);
      for (const d of ['c/', 'c/en/']) { for (const i of own) for (const x of ['.png', '.html']) if (!fs.existsSync(path.join(ROOT, d + i + x))) miss.push(d + i + x); for (const i of live) if (!fs.existsSync(path.join(ROOT, d + i + '.html'))) miss.push(d + i); }
      assert.ok(!miss.length, `нет страниц (${miss.length}), нужен npm run share: ${miss.slice(0, 6)}`);
      const to = async (from, hash, sel) => { await p.goto(U + from); await p.waitForFunction(([h, s]) => location.hash === h && document.querySelector(s), [hash, sel]); };
      await to('c/en/legacy.html#black', '#legacy/black', '#cat svg'); await to('c/play-case.html', '#play/case', '.gintro'); await to('c/test-js.html', '#test/js', '.qz-lv');
      const f = live[0].slice(5), id = await p.evaluate(async f => { await DevCats.load(['js/photos.js']); return DevCats.photo(f).phrases[1] || DevCats.photo(f).phrases[0]; }, f); await to(`c/live-${f}.html#${id}`, `#live/${f}/${id}`, '.lv-pic img');
      await p.goto(U + 'c/exam.html#12'); await p.waitForFunction(() => /12 из 50/.test(document.querySelector('.scroll p')?.textContent));
    },
    async 'ссылки: «Поделиться» отдаёт живой адрес у кота, фото и паспорта'() {
      // подменяем системное окно и смотрим, что ушло бы в чат: в каждом тексте один адрес, и он открывается
      const p = await open('', { w: 390, h: 664, mem: { exam: [1, 4, 9] }, before: p => p.addInitScript(() => { window.sent = []; Navigator.prototype.canShare = () => true; Navigator.prototype.share = async d => { const f = (d.files || [])[0], i = f && await createImageBitmap(f); window.sent.push([d.text || '', d.url || '', i ? i.width + 'x' + i.height : ''].join(' ')); }; }) });
      const live = fs.readdirSync(path.join(ROOT, 'live')).filter(f => f.endsWith('.webp'))[0].slice(0, -5), got = async () => { await p.waitForFunction(() => window.sent.length); return p.evaluate(() => window.sent.pop()); };
      for (const [hash, key] of [['merge-conflict/tux', '#kShare'], ['live/' + live, '.lv [data-a=share]'], ['pass', '.gfoot [data-a=share]'], ['exit', '#kShare']]) {
        await p.evaluate(h => { location.hash = h; }, hash); await p.waitForSelector(key); await p.click(key);
        const s = await got(), url = (s.match(/https:\/\/devcats\.netlify\.app\/\S*/g) || [])[0]; assert.ok(url && !/undefined|null|NaN/.test(s), hash + ': ' + s); assert.match(s, hash.startsWith('live') ? / 1080x\d+$/ : / \d+x\d+$/, hash + ': не та картинка');
        const f = new URL(url); assert.ok(f.pathname === '/' || fs.existsSync(path.join(ROOT, f.pathname)), hash + ' ведёт в никуда: ' + url);
      }
      await p.click('#kHit'); assert.match(await p.textContent('#bubble.on'), /только котов/, '«В точку» на экране выхода молчит'); assert.equal(await p.evaluate(() => DevCats.mem.wall.length), 0);
    },
    async 'ссылки: из браузера внутри соцсети копируется адрес, а не картинка'() {
      const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, locale: 'ru-RU', permissions: ['clipboard-read', 'clipboard-write'], userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S911B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Barcelona 361.0.0.0' }), p = await c.newPage(), files = []; p.setDefaultTimeout(8000); p.on('download', d => files.push(d)); p.on('pageerror', e => errors.push('соцсеть: ' + e.message));
      await p.addInitScript(() => { delete Navigator.prototype.share; delete Navigator.prototype.canShare; navigator.clipboard.writeText = navigator.clipboard.write = () => Promise.reject(new DOMException('нельзя', 'NotAllowedError')); });
      await p.goto(U + '?ny=0#merge-conflict/tux'); await p.waitForSelector('#cat svg'); await p.click('#kShare'); await p.waitForFunction(() => /Ссылка скопирована/.test(document.getElementById('toast').textContent));
      assert.match(await p.evaluate(() => navigator.clipboard.readText()), /c\/merge-conflict\.html#?/); assert.equal(files.length, 0); assert.equal(await p.locator('textarea').count(), 0); await c.close();
    },
    async 'игры: каждая открывается, начинается, живёт на телефоне, ставит на паузу и выходит'() {
      const games = ids('js/games');
      for (const [w, h, en] of [[390, 664, 0], [1366, 768, 1], [844, 390, 0]]) await Promise.all(games.map(async id => {
        const p = await open('play/' + id, { w, h, en }); await p.waitForSelector('.gintro .big'); assert.ok(await p.locator('.grules li').count() >= 2, id + ': нет правил');
        await p.click('.gintro .big'); await p.waitForSelector('.gbox'); await p.waitForTimeout(900);
        const s = await p.evaluate(() => { const g = document.querySelector('.gbox'), v = document.querySelector('#view').getBoundingClientRect(), r = g && g.getBoundingClientRect(); return { on: !!g && g.childElementCount > 0, in: !!r && r.right <= v.right + 1 && r.bottom <= v.bottom + 1, wide: document.documentElement.scrollWidth - innerWidth }; });
        assert.ok(s.on && s.in && s.wide <= 0, `${id} ${w}x${h}: ${JSON.stringify(s)}`);
        await p.keyboard.press('F1'); await p.waitForSelector('.gpause'); await p.locator('.gpause [data-p=on]').click(); assert.equal(await p.locator('.gpause').count(), 0, id);
        await p.locator('#fbar button').first().click(); if (await p.locator('.gpause').count()) await p.click('[data-p=out]'); await p.waitForSelector('.glist'); await p.context().close();
      }));
    },
    async 'игры: список, файлы и обложки сходятся'() {
      const p = await open('games'); await p.waitForSelector('.glist');
      const r = await p.evaluate(async () => {
        const all = Content.GAMES.daily.concat(Content.GAMES.arcade), bad = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        for (const id of all) { await DevCats.load(['js/games/' + id + '.js']); const g = Play.games[id], m = Games[id]; if (!g || !m || !same(g.name, m.name) || !same(g.about, m.about)) bad.push(id); }
        return { all, bad, cards: document.querySelectorAll('.gcard').length };
      });
      assert.deepEqual(r.bad, [], 'устарел js/games.js, запусти npm run share'); assert.deepEqual([...r.all].sort(), ids('js/games').sort(), 'GAMES в js/content.js и файлы в js/games'); assert.equal(r.cards, r.all.length);
    },
    async 'игры: дело у всех одинаковое, ход сохраняется, итог один раз в день'() {
      const o = { date: '2027-02-03T12:00' }, text = async p => { await p.click('.big'); await p.waitForSelector('.cs-list'); return p.textContent('.cs-list'); };
      const p = await open('play/case', o), q = await open('play/case', o); assert.equal(await text(p), await text(q));
      await p.locator('.cs-cat').first().click(); await p.click('.cs-go');
      if (await p.locator('.cs-cat.no').count()) { await p.reload(); await p.click('.big'); assert.equal(await p.locator('.cs-cat.no').count(), 1); }
      for (let i = 1; i < 7 && !await p.locator('.gres').count(); i++) { const c = p.locator('.cs-cat:not(.no)').first(); if (!await c.count()) break; await c.click(); await p.click('.cs-go'); await p.waitForTimeout(300); }
      await p.waitForSelector('.gres'); assert.equal(await p.locator('.cs-why .lie').count(), 1, 'лжец ровно один');
      const res = await p.innerText('.gres'); assert.match(res, /\d+ из 10/); assert.match(res, /Промахи[\s\S]*Дней подряд[ .]*\s*1/); assert.equal(await p.locator('.lamps .on, .lamps .bad').count(), 1, 'лампочка дня'); assert.match(await p.textContent('.gfoot .go'), /Дальше: /); await p.click('[data-a=share]'); assert.match(await clip(p), /DevCats, .*play-case\.html$/s);
      assert.ok(await p.evaluate(() => DevCats.mem.play.today.n === 1)); await p.reload(); await p.waitForSelector('.gres'); // второй раз не начинается
      await p.click('[data-a=list]'); await p.waitForSelector('.glist'); assert.equal(await p.locator('.gcard em:not(.new)').first().count(), 1); assert.equal(await p.locator('.gcard em.ok, .gcard em.no').count(), 1);
    },
    async 'игры: последняя задача закрывает день, журнал уходит в чат'() {
      const p = await open('play/case', { date: '2027-02-03T12:00' }); await p.waitForSelector('.gintro');
      await p.click('.big'); await p.waitForSelector('.cs-list');
      for (let i = 0; i < 7 && !await p.locator('.gres').count(); i++) { const c = p.locator('.cs-cat:not(.no)').first(); if (!await c.count()) break; await c.click(); await p.click('.cs-go'); await p.waitForTimeout(300); }
      await p.waitForSelector('.gres');
      // остальные четыре считаем сыгранными: важен конец дня, а не каждая игра по отдельности
      await p.evaluate(() => { const m = DevCats.mem.play, one = JSON.parse(JSON.stringify(m.case)); Content.GAMES.daily.forEach(id => { if (id !== 'case') m[id] = Object.assign({}, m[id], one, { res: Object.assign({}, one.res, { night: ['Работало: ' + id, 'It worked: ' + id] }) }); }); DevCats.save(); });
      await p.reload(); await p.waitForSelector('.gres'); assert.match(await p.textContent('.gfoot .go'), /День закрыт: \d+ из 50/); await p.click('.gfoot .go'); await p.waitForSelector('.gpm');
      assert.equal(await p.locator('.gpm li').count(), 5); await p.waitForFunction(() => /Завтрашнее дело: «Кто .+\?»/.test(document.querySelector('.gday').textContent)); const tom = (await p.innerText('.gday i')).match(/«(.+)»/)[1]; assert.doesNotMatch(await p.innerText('.games'), /object Object|undefined|NaN/); await p.click('[data-day]'); assert.match(await clip(p), /постмортем дня \d+[\s\S]*Счёт \d+ из 50[\s\S]*А у тебя сколько\?\n[\s\S]*#games$/);
      await p.clock.setFixedTime(new Date('2027-02-04T12:00')); await p.goto(U + '?ny=0&t=1#play/case'); await p.click('.big'); await p.waitForSelector('.cs-list'); assert.ok((await p.innerText('.gbox')).includes(tom), 'завтра обещали «' + tom + '»');
    },
    async 'игры: партия через полночь остаётся в своём дне'() {
      const p = await open('play/case', { date: '2027-02-03T23:59:00+03:00' }), day = await p.evaluate(() => DevCats.day()); await p.click('.big'); await p.waitForSelector('.cs-list'); await p.clock.setFixedTime(new Date('2027-02-04T00:01:00+03:00'));
      for (let i = 0; i < 7 && !await p.locator('.gres').count(); i++) { const c = p.locator('.cs-cat:not(.no)').first(); if (!await c.count()) break; await c.click(); await p.click('.cs-go'); await p.waitForTimeout(300); }
      await p.waitForSelector('.gres'); assert.deepEqual(await p.evaluate(() => [DevCats.day(), DevCats.mem.play.case.day, DevCats.mem.play.streak.d]), [day + 1, day, day]); assert.match(await p.textContent('#path'), new RegExp('день ' + day));
      await p.click('[data-a=list]'); await p.waitForSelector('.glist'); assert.equal(await p.locator('.gcard em.new').count(), 5, 'после полуночи все пять задач новые');
    },
    async 'память: две вкладки, битая запись, хранилище закрыто'() {
      const c = await b.newContext({ viewport: { width: 390, height: 664 }, locale: 'ru-RU' }), tab = async () => { const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push('память: ' + e.message)); await p.goto(U + '?ny=0'); await p.waitForSelector('#cat svg'); return p; };
      // задачу решили в новой вкладке, потом в старой полистали котов
      const old = await tab(), now = await tab(); await now.evaluate(() => { const d = DevCats.day(), m = DevCats.mem.play; m.case = { day: d, res: { score: 7, win: true, title: ['Раскрыто', 'Solved'] } }; m.streak = { d, n: 3 }; m.today = { d, n: 1, w: 1, s: 7 }; DevCats.save(); });
      for (let i = 0; i < 3; i++) await old.click('#kNext'); await now.click('#kNext');
      assert.deepEqual(await old.evaluate(() => { const m = JSON.parse(localStorage.devcats2); return [m.play.streak.n, m.play.case.res.score, m.seen.length > 2]; }), [3, 7, true]);
      await old.keyboard.press('2'); await old.waitForSelector('.glist'); assert.match(await old.innerText('.status'), /Решено 1 из 5[\s\S]*Дней подряд: 3/);
      for (const bad of ['5', '"мяу"', '{"play":{"case":5},"quiz":7,"wall":{}}', '{"seen":["a"],"play":{"streak":{"d":' + await old.evaluate(() => DevCats.day()) + ',"n":12},"case":{"da']) {
        await old.evaluate(s => { localStorage.devcats2 = s; }, bad); await old.goto(U + '?ny=0&' + Math.random() + '#games'); await old.waitForSelector('.glist'); if (/12/.test(bad)) assert.match(await old.innerText('.status'), /Дней подряд: 12/, 'из оборванной записи спасаем серию');
      }
      await c.close();
      const q = await b.newContext({ viewport: { width: 390, height: 664 }, locale: 'ru-RU' }), p = await q.newPage(); p.on('pageerror', e => errors.push('без памяти: ' + e.message)); p.setDefaultTimeout(8000);
      await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('нельзя', 'SecurityError'); } })); await p.goto(U + '?ny=0#play/case'); await p.click('.big'); await p.waitForSelector('.cs-list');
      for (let i = 0; i < 7 && !await p.locator('.gres').count(); i++) { const c = p.locator('.cs-cat:not(.no)').first(); if (!await c.count()) break; await c.click(); await p.click('.cs-go'); await p.waitForTimeout(300); }
      await p.waitForSelector('.gres'); assert.match(await p.innerText('.gres'), /ничего не запоминает/); await q.close();
    },
    async 'игры: дежурство и лестница продолжаются с того же места, тупик даёт откат'() {
      const p = await open('play/oncall', { w: 390, h: 664 }); await p.click('.big'); await p.waitForSelector('.oc-card.in');
      for (let i = 0; i < 3; i++) { await p.locator('.oc-btns button').nth(i % 2).click(); await p.waitForTimeout(500); }
      const was = [await p.innerText('.oc-card'), await p.innerText('.status')]; await p.reload(); await p.waitForSelector('.big'); assert.equal((await p.innerText('.big')).trim(), 'Продолжить'); await p.click('.big'); await p.waitForSelector('.oc-card.in');
      assert.deepEqual([await p.innerText('.oc-card'), await p.innerText('.status')], was); await p.locator('#fbar button').first().click(); await p.click('.gpause [data-p=new]'); await p.waitForTimeout(400); assert.notEqual(await p.innerText('.status'), was[1], '«Заново» начинает заново');
      const run = { st: { b: [3, 4, 5, 6, 4, 5, 6, 7, 3, 4, 5, 3, 6, 7, 8, 0], s: 900, m: 40, c: 0, t: 8 }, u: 1, h: [] }, q = await open('play/merge', { w: 390, h: 664, mem: { play: { merge: { n: 1, run } } } }); await q.click('.big'); await q.waitForSelector('.mg-c');
      await q.keyboard.press('ArrowRight'); await q.waitForSelector('.mg-wall'); await q.click('.mg-wall .go'); assert.equal(await q.locator('.mg-wall').count(), 0); await q.keyboard.press('ArrowRight'); await q.waitForSelector('.gres', { timeout: 6000 }); assert.match(await q.innerText('.gres'), /Дорос до фаундера/);
    },
    async 'игры: дежурство доходит до конца, есть журнал и рекорд'() {
      const p = await open('play/oncall', { w: 390, h: 664 }); await p.click('.big'); await p.waitForSelector('.oc-card.in');
      for (let i = 0; i < 90 && !await p.locator('.gres').count(); i++) { const n = i % 3 ? 0 : 1; if (i % 2) await p.keyboard.press(n ? 'ArrowRight' : 'ArrowLeft'); else await p.locator('.oc-btns button').nth(n).click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(340); }
      await p.waitForSelector('.gres'); assert.ok(await p.locator('.oc-log').count() >= 1, 'нет журнала'); assert.match(await p.textContent('.gres'), /Решений принято/);
      assert.match(await p.textContent('#statL'), /Рекорд: \d+ час/); await p.click('[data-a=list]'); await p.waitForSelector('.glist'); assert.equal(await p.locator('.gcard em', { hasText: /\d+ час/ }).count(), 1);
    },
    async 'игры: слово ловится с третьей попытки и улетает с шестой'() {
      await Promise.all([[390, 664, 0, 1], [1366, 768, 1, 0]].map(async ([w, h, en, win]) => {
        const p = await open('play/word', { w, h, en }); await p.click('.big'); await p.waitForSelector('.wd-keys');
        const [ans, bad] = await p.evaluate(l => { const k = Play.games.word.lab, d = DevCats.day(), a = k.pick(l, d).w; return [a, Array.from({ length: 30 }, (x, i) => k.pick(l, d + 40 + i).w).filter(w => w !== a).slice(0, 6)]; }, en ? 'en' : 'ru');
        for (const word of win ? bad.slice(0, 2).concat(ans) : bad) {
          for (const c of word) if (w < 700) await p.locator(`.wd-keys [data-k="${c === 'ъ' ? 'ь' : c}"]`).tap(); else await p.keyboard.press(c);
          if (w < 700) await p.locator('.wd-keys [data-k="<"]').tap(); else await p.keyboard.press('Enter'); await p.waitForTimeout(850);
        }
        await p.waitForSelector('.gres', { timeout: 6000 }); const t = (await p.textContent('.gres')).replace(/\u0301/g, ''); assert.match(t, win ? /Поймано на тесте/ : /Escaped to production/); assert.ok(t.includes(ans), 'в итоге нет слова'); assert.ok(await p.locator('.wd-card p').count());
      }));
    },
    async 'игры: кота можно не разбудить, а можно и троих'() {
      await Promise.all([[390, 664, 0, 1], [1366, 768, 1, 0]].map(async ([w, h, en, win]) => {
        const p = await open('play/mines', { w, h, en }); await p.click('.big'); await p.waitForSelector('.mn-c');
        const P = await p.evaluate(() => { const g = Play.games.mines, z = g.plan(DevCats.day()), q = g.lab.make(DevCats.rng('mines:' + DevCats.day()), z[0], z[1], z[2], z[3]); return { n: q.n, cat: [...q.cat], at: q.at, tail: q.tail }; });
        const tap = async i => { const b = await p.locator(`.mn-c[data-i="${i}"]`).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; if (w < 700) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(60); };
        await tap(P.at);
        for (let i = 0, k = 0; i < P.n; i++) if (win ? !P.cat[i] && !await p.locator(`.mn-c.mn-on[data-i="${i}"]`).count() : P.cat[i] && i !== P.tail && k++ < 3) { await tap(i); if (!win) await p.waitForTimeout(500); }
        await p.waitForSelector('.gres', { timeout: 9000 }); assert.match(await p.textContent('.gres'), win ? /Никто не проснулся.*10 из 10/ : /took prod down.*What gave them away/);
      }));
    },
    async 'тесты: у каждого стека все уровни проходятся'() {
      const all = ids('js/quiz');
      await Promise.all([0, 1, 2, 3].map(async w => {
        const p = await open('tests', { w: 390, h: 664, en: w % 2 }); await p.waitForSelector('.qz-list');
        for (let i = w; i < all.length; i += 4) for (const lv of [0, 1, 2, 3]) {
          await p.evaluate(id => DevCats.go('test', id), all[i]); await p.waitForSelector(`.qz-lv [data-l="${lv}"]`); await p.click(`[data-l="${lv}"]`);
          for (let n = 0; n < 5; n++) {
            await p.waitForSelector('.qz-body h2'); const over = await p.evaluate(() => { const v = document.querySelector('.qz-body'); return v.scrollWidth - v.clientWidth; }); assert.ok(over <= 0, `${all[i]} ${lv}: вопрос шире экрана`);
            await p.evaluate(ids => { const b = [...document.querySelectorAll('.qz-body [data-o="0"]')][0]; if (b) return b.click(); const h = document.querySelector('.qz-body h2').textContent; for (const l of ids) for (const q of l) if (q.line && (q.q[0] === h || q.q[1] === h) && q.code.split('\n').every((x, i) => document.querySelector(`[data-n="${i + 1}"]`)?.textContent.trim() === x.trim())) return document.querySelector(`[data-n="${q.line}"]`).click(); }, await p.evaluate(id => window.__bank ? window.__bank[id] : null, all[i]) || await bank(all[i]));
            await p.waitForSelector('.qz-foot:not([hidden])'); assert.equal(await p.locator('.qz-foot b.ok').count(), 1, `${all[i]} уровень ${lv}: верный ответ не засчитан`); await p.click('.qz-foot .dos');
          }
          await p.waitForSelector('.qz-stamp');
        }
        await p.context().close();
      }));
    },
    async 'тесты: ошибки разобраны, назад и язык'() {
      const p = await open('test/js'); await p.click('[data-l="0"]');
      for (let n = 0; n < 5; n++) { await p.waitForSelector('.qz-body button'); const bad = p.locator('.qz-body [data-o="1"]'); if (await bad.count()) await bad.click(); else await p.locator('.qz-body button:not([disabled])').first().click(); if (n === 1) { await p.click('#kLang'); await p.waitForSelector('.qz-foot:not([hidden])'); await p.click('#kLang'); } await p.click('.qz-foot .dos'); }
      await p.waitForSelector('.gres'); assert.equal(await p.locator('.qz-stamp').count(), 0); assert.ok(await p.locator('.qz-miss li').count() >= 3);
      await p.keyboard.press('Escape'); await p.waitForSelector('.qz-lv'); await p.keyboard.press('Escape'); await p.waitForSelector('.qz-list');
    },
    async 'зал: вход, погладить, рыбка, пока тебя не было, выход'() {
      let days = 1, got = {}, last; const calls = [], other = { id: 'aaaaaaaaaaaa', t: 1, score: 33, coat: 'black', days: 8, p: 2, f: 1, v: ['js3', 'zz1', 'sql9'] };
      const p = await open('exam', { mem: { quiz: { git: { b: [4], s: [] } } }, before: p => p.route('**/api/hall', r => {
        if (r.request().method() === 'GET') return r.fulfill({ json: { total: 2, top: [other], fresh: [other, { ...other, id: 'bbbbbbbbbbbb', score: 3, days: 1 }] } });
        last = r.request().postDataJSON(); calls.push(last.a);
        if (last.a === 'fish') return r.fulfill({ json: { ok: 1, left: 2 } });
        return r.fulfill({ json: { days, got, ok: 1 } });
      }) });
      await p.waitForSelector('.exam'); await p.locator('.exam label').first().click(); await p.click('[data-a=done]'); await p.click('#passHall');
      await p.waitForSelector('.mine'); assert.equal(await p.locator('.pcard').count(), 2); assert.match(await p.locator('.pcard .vs').first().textContent(), /^JS [^,]+$/, 'чужие коды виз отсеяны');
      assert.deepEqual(Object.keys(last).sort(), ['a', 'coat', 'id', 'key', 'score', 'v'], 'на сервер уходит только это'); assert.deepEqual(last.v, ['git0']);
      await p.click('.pcard[data-id=aaaaaaaaaaaa] [data-pet]'); await p.waitForSelector('[data-pet][disabled]'); await p.click('.pcard[data-id=aaaaaaaaaaaa] [data-fish]');
      await p.waitForFunction(() => /2/.test(statR.textContent));
      days = 3; got = { [new Date().toISOString().slice(0, 10)]: [4, 1] };
      await p.reload(); await p.waitForFunction(() => /♥ 4, рыбок 1.*бубенчик/.test(toast.textContent));
      await p.keyboard.press('5'); await p.click('[data-leave]'); assert.ok(!calls.includes('leave'), 'сначала переспросить'); await p.click('[data-leave]'); await p.waitForSelector('[data-in]'); assert.ok(calls.includes('leave'));
    },
    async 'праздник: включается сам и сам кончается'() {
      const load = async date => { const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, locale: 'ru-RU', timezoneId: 'Europe/Moscow' }), p = await c.newPage(), got = []; p.on('request', q => got.push(q.url())); p.on('pageerror', e => errors.push(date + ': ' + e.message)); await p.clock.setFixedTime(new Date(date)); await p.goto(U); await p.waitForSelector('#cat svg'); await p.waitForTimeout(700); const r = { files: got.filter(x => /snow|decor/.test(x)).length, bulbs: await p.locator('.dc-bulb').count() }; await c.close(); return r; };
      for (const d of ['2026-12-15T12:00', '2027-01-14T12:00']) { const r = await load(d); assert.equal(r.files, 4, d); assert.ok(r.bulbs > 5, d); }
      for (const d of ['2026-12-14T12:00', '2027-01-15T12:00', '2027-07-01T12:00']) assert.deepEqual(await load(d), { files: 0, bulbs: 0 }, d);
    },
    async 'праздник: скрипты дожидаются своих стилей'() {
      const at = async late => {
        const c = await b.newContext({ viewport: { width: 1366, height: 768 }, locale: 'ru-RU' }), p = await c.newPage(); p.on('pageerror', e => errors.push('стили: ' + e.message));
        if (late) await p.route(/css\/(snow|decor)\.css/, r => setTimeout(() => r.fallback().catch(() => {}), 700));
        await p.goto(U + '?ny=1'); await p.waitForSelector('.sn-win', { state: 'attached' }); await p.waitForSelector('.dc-gar', { state: 'attached' }); await p.waitForTimeout(900);
        const r = await p.evaluate(() => ['.monitor', '.sn-win', '.dc-gar'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return q + ' ' + [r.x, r.y, r.width, r.height].map(Math.round); })); await c.close(); return r;
      };
      const [late, fine] = await Promise.all([at(true), at(false)]); assert.deepEqual(late, fine, 'окно или гирлянда измерили страницу без стилей');
    },
    async 'праздник: полночь застаёт и на коте, и в игре'() {
      await Promise.all([['', 390, 664], ['', 1366, 768], ['play/merge', 390, 664]].map(async ([hash, w, h]) => {
        const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700, locale: 'ru-RU', timezoneId: 'Europe/Moscow' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push('полночь: ' + e.message));
        await p.clock.install({ time: new Date('2026-12-31T23:59:40+03:00') }); await p.goto(U + (hash ? '#' + hash : '')); await p.clock.runFor(3000); await p.waitForSelector('#cat svg'); assert.match(await p.innerText('#calendar'), /1\d/, 'календарь считает секунды');
        if (hash) { await p.locator('.big').dispatchEvent('click'); await p.clock.runFor(500); }
        else if (w > 700) await p.evaluate(() => { const d = document.body.appendChild(document.createElement('dialog')); d.addEventListener('close', () => d.remove()); d.showModal(); DevCats.toast('Картинка сохранена', 6000); d.close(); }); // закрыл открытку с сообщением внутри
        await p.clock.runFor(26000); await p.waitForTimeout(300);
        if (hash) { assert.equal(await p.locator('.gbox, .gpause').count() > 0, true, 'игру не выбросило'); await c.close(); return; }
        assert.match(await p.textContent('#view'), /Версия 2027/); assert.match(await p.textContent('#calendar'), /1\s*января/); assert.ok(await wide(p) <= 0); await c.close();
      }));
    },
    async 'праздник: снежный кот получает лицо, даже если его бросили, и уходит другу'() {
      const mem = { shut: 1, melts: 1, decor: { y: 2027, got: [], ask: 1, come: 1 } }, p = await open('', { ny: 1, w: 390, h: 664, still: 1, mem, before: async p => { await p.addInitScript(() => { Navigator.prototype.canShare = () => true; Navigator.prototype.share = async d => { window.sent = d.text; }; }); await p.clock.install({ time: new Date('2026-12-31T20:00:00+03:00') }); } });
      const st = () => p.evaluate(() => { const s = DevCats.snow.state(); return { me: !!s.me, named: s.named, says: (document.querySelector('.sn-says.on') || {}).textContent }; }), go = async ms => { for (; ms > 0; ms -= 500) await p.clock.runFor(500); };
      await p.waitForSelector('.sn-do', { state: 'attached' }); for (let i = 0; i < 6 && !(await st()).me; i++) { await p.locator('.sn-do').dispatchEvent('click'); await go(1500); }
      assert.ok((await st()).me, 'кнопка не слепила кота'); const said = [];
      await go(1500); await p.evaluate(() => { location.hash = 'games'; }); await p.waitForSelector('.gcard'); await p.goBack(); await p.waitForSelector('.sn-do', { state: 'attached' }); // ушёл посреди дела и вернулся
      for (let i = 0; i < 40 && !(await st()).named; i++) { await go(1000); const s = (await st()).says; if (s && said.indexOf(s) < 0) said.push(s); }
      assert.deepEqual([said, (await st()).named], [['Теперь глаза', 'Теперь нос'], true]);
      await p.locator('.sn-tag:not(.sn-own)').dispatchEvent('click'); await p.waitForSelector('.sn-dlg canvas'); await p.locator('.sn-dlg .k-hit').click(); await p.waitForFunction(() => window.sent);
      const url = new URL((await p.evaluate(() => window.sent)).match(/https:\S+/)[0]); assert.match(url.pathname + url.hash, /^\/c\/snow\.html#1[0-9a-z]{122}$/); await p.context().close();
      const z = await open('', { w: 390, h: 664 }); await z.goto(U + '?ny=0&snow=' + url.hash.slice(1)); await z.waitForFunction(() => /растаял/.test((document.getElementById('bubble') || {}).textContent)); await z.context().close();
      const q = await open('', { ny: 1, w: 390, h: 664, before: p => p.clock.setFixedTime(new Date('2026-12-31T20:00:00+03:00')) }); await q.goto(U + 'c/snow.html' + url.hash); await q.waitForFunction(() => /В гостях|Снежн/.test((document.querySelector('.sn-tag') || {}).textContent) && !document.querySelector('.sn-own').hidden); await q.context().close();
    },
    async 'праздник: 31 декабря календарь зовёт на полночь и помнит, что переносим'() {
      const p = await open('', { w: 390, h: 664, ny: 1, mem: { shut: 1, sound: false, decor: { y: 2027, got: [], ask: 1 } }, before: p => p.clock.install({ time: new Date('2026-12-31T20:00:00+03:00') }) }); await p.waitForSelector('.dc-gar'); await p.clock.runFor(1200);
      await p.tap('#calendar'); await p.clock.runFor(1500); assert.match(await p.textContent('#bubble.on'), /В полночь ставим 2027/); await p.locator('#toast.on button').nth(1).tap(); await p.clock.runFor(300); assert.equal(await p.locator('#toast.on').count(), 0);
      await p.clock.fastForward('03:59:20'); for (let i = 0; i < 40 && !/Версия 2027/.test(await p.textContent('#view')); i++) await p.clock.runFor(1000);
      assert.match(await p.textContent('#view'), /Версия 2027/); assert.equal(await p.textContent('#statL'), 'Перенесено из 2026: рефакторинг'); await p.context().close();
    },
    async 'стол: баг ловится, лазер ведёт кота'() {
      const c = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.message));
      await p.clock.install(); await p.goto(U + '?ny=0#vim/black'); await p.waitForSelector('#cat svg'); await p.clock.runFor(37000);
      await p.locator('.crawler').first().dispatchEvent('click'); assert.match(await p.textContent('#toast'), /Баг пойман|два/);
      await p.click('#laser'); await p.mouse.move(200, 300); assert.match(await p.locator('#cat .head').first().getAttribute('style'), /rotate\(-16/);
    },
    async 'стол: свет, питание, утка, язык, погладить, пасхалка'() {
      const p = await open('vim/tabby'); await p.click('#light'); assert.ok(await p.evaluate(() => room.classList.contains('night')));
      await p.click('#power'); await p.waitForSelector('.room.off'); await p.click('#screen'); assert.equal(await p.locator('.room.off').count(), 0);
      await p.click('#duck'); assert.match(await p.textContent('#toast'), /\S/);
      const r = await p.locator('#cat .head').first().boundingBox();
      for (let i = 0; i < 24; i++) await p.mouse.move(r.x + r.width / 2 + (i % 2 ? 22 : -22), r.y + r.height / 2);
      await p.waitForSelector('.cat.purr'); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForSelector('.bubble.on');
      await p.click('#kLang'); assert.equal(await p.getAttribute('html', 'lang'), 'en'); assert.match(await p.textContent('#kNext'), /Next cat/);
      await p.keyboard.type('sudo'); assert.match(await p.textContent('.phrase'), /sudoers/);
    },
    async 'экраны: облачко не закрывает морду, сообщение уходит от касания, список помнит место'() {
      await Promise.all([[320, 568], [360, 640], [390, 664], [1366, 768]].map(async ([w, h]) => {
        const p = await open('', { w, h, mem: { shut: 1 } }), bad = await p.evaluate(() => { const D = DevCats, bad = []; for (const pose of new Set(Content.PHRASES.map(f => f.pose))) for (const s of ['Меня открыли внутри другого приложения. Тут тесно', 'мр-р']) {
          if (pose === 'missing') continue; D.setCat(pose, 'ginger'); D.bubble(s, 50); const b = document.getElementById('bubble'), x = parseFloat(b.style.left), y = parseFloat(b.style.top), w = b.offsetWidth, h = b.offsetHeight, r = (D.catEl.querySelector('.head') || D.catEl.firstChild).getBoundingClientRect();
          const on = Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top)) / (r.width * r.height); if (on > .25 || x < 0 || y < 0 || x + w > innerWidth) bad.push([pose, s.length, on.toFixed(2), x, y, w, h].join(' ')); } return bad; });
        assert.deepEqual(bad, [], `${w}x${h}: облачко на морде`); await p.context().close();
      }));
      const p = await open('games', { w: 390, h: 664 }); await p.waitForSelector('.gcard');
      const y = await p.evaluate(() => { const e = document.querySelector('#view .scroll'); e.scrollTop = 9999; return e.scrollTop; }); assert.ok(y > 200); await p.locator('.gcard').last().click(); await p.waitForSelector('.gintro'); await p.goBack(); await p.waitForSelector('.gcard'); assert.equal(await p.evaluate(() => document.querySelector('#view .scroll').scrollTop), y);
      await p.evaluate(() => DevCats.toast('Звук включён.', 6000, [['Выключить', () => {}]])); await p.waitForTimeout(250); await p.locator('#toast').tap({ position: { x: 24, y: 14 } }); assert.equal(await p.locator('#toast.on').count(), 0);
    },
    async 'экраны: ничего не вылезает и кнопки ничем не накрыты'() {
      await Promise.all([[320, 568], [360, 640], [390, 664], [568, 320], [667, 375], [844, 390], [820, 1180]].map(async ([w, h]) => {
        for (const en of [0, 1]) {
          const p = await open('', { w, h, en, mem: { exam: [1, 4, 9], shut: 1 } });
          for (const m of ['cat', 'games', 'play/case', 'tests', 'pass', 'exam', 'github', 'hall', 'live', 'wall', 'cats', 'exit']) {
            if (m === 'play/case') { await p.evaluate(() => { location.hash = 'play/case'; }); await p.waitForSelector('.gintro .big'); }
            else { await p.evaluate(m => DevCats.go(m), m); await p.waitForFunction(m => DevCats.mode() === m, m); }
            await p.waitForTimeout(80);
            const s = await p.evaluate(() => {
              const v = view.getBoundingClientRect(), name = e => e.tagName + ' ' + e.textContent.slice(0, 30);
              const out = [...view.querySelectorAll('button,input,h2,p,li')].filter(e => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).clipPath === 'none' && (r.right > v.right + 1.5 || r.left < v.left - 1.5); }).slice(0, 3).map(name);
              const under = [...document.querySelectorAll('.view button, .view a, .fbar button')].filter(e => { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, c = e.closest('.scroll, .gintro, .center'), k = c && c.getBoundingClientRect(); if (!r.width || k && (y > k.bottom || y < k.top)) return false; const q = document.elementFromPoint(x, y); return !q || !e.contains(q); }).slice(0, 3).map(name);
              return [document.documentElement.scrollWidth - innerWidth, out, under];
            });
            assert.ok(s[0] <= 0 && !s[1].length && !s[2].length, `${w}x${h} ${en ? 'en' : 'ru'} ${m}: ${JSON.stringify(s)}`);
          }
          await p.context().close();
        }
      }));
    }
  };
  async function bank(id) { let s; new Function('Quiz', fs.readFileSync(path.join(ROOT, 'js/quiz', id + '.js'), 'utf8'))({ add: x => { s = x; } }); return s.levels; }

  const only = process.argv.slice(2), run = Object.entries(T).filter(([n]) => !only.length || only.some(o => n.startsWith(o)));
  let fail = 0, at = 0; const t0 = Date.now();
  await Promise.all([0, 1, 2, 3].map(async () => { while (at < run.length) { const [n, f] = run[at++], t = Date.now(); try { await f(); console.log(`ok   ${n} (${((Date.now() - t) / 1000).toFixed(0)} с)`); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + e.message.split('\n').slice(0, 12).join('\n     ')); } } }));
  if (errors.length) console.log('Ошибки на странице:', [...new Set(errors)].slice(0, 20));
  console.log(((Date.now() - t0) / 1000).toFixed(0) + ' с'); await b.close(); srv.close();
  process.exit(errors.length || fail ? 1 : 0);
})();
