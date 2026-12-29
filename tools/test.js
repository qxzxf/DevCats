/* Дымовой тест в настоящем браузере: npm test */
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(r => srv.listen(0, r));
  const U = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), errors = [];
  const open = async (hash, o = {}) => {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...o });
    const p = await c.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(U + hash); await p.waitForSelector('#cat svg'); return p;
  };
  const T = {
    async 'фразы влезают на всех экранах'() {
      const sizes = [[1440, 900], [1024, 640], [390, 664], [320, 568]];
      await Promise.all(sizes.flatMap(([width, height]) => ['ru-RU', 'en-US'].map(async locale => {
        const p = await open('', { viewport: { width, height }, locale, reducedMotion: 'reduce' });
        const bad = await p.evaluate(async () => {
          const bad = [];
          for (const f of Content.PHRASES) {
            history.replaceState(null, '', '#' + f.id + '/ginger'); dispatchEvent(new Event('hashchange'));
            const box = document.querySelector('.phrase').getBoundingClientRect(), q = document.querySelector('.phrase p'), r = q.getBoundingClientRect();
            if (r.bottom > box.bottom + 1 || r.top < box.top + 14 || q.scrollWidth > box.width) bad.push(f.id);
          }
          if (document.documentElement.scrollWidth > innerWidth) bad.push('горизонтальная прокрутка');
          return bad;
        });
        assert.ok(!bad.length, `${width}x${height} ${locale}: ${bad}`);
      })));
    },
    async 'пробел листает, сердечко вешает на стену и переживает перезагрузку'() {
      const p = await open(''); const h = new Set();
      for (let i = 0; i < 12; i++) { await p.keyboard.press('Space'); h.add(await p.evaluate(() => location.hash.split('/')[0])); }
      assert.equal(h.size, 12, 'фразы не повторяются');
      await p.click('#kHit'); await p.reload(); await p.waitForSelector('.pin');
      await p.keyboard.press('7'); assert.equal(await p.locator('.wall li').count(), 1);
      await p.click('.wall .rm'); assert.equal(await p.locator('.pin').count(), 0);
    },
    async 'экзамен, паспорт, вызов другу'() {
      const p = await open('#exam/37'); assert.match(await p.textContent('.scroll p'), /37 из 50/);
      for (let i = 0; i < 50; i += 2) await p.locator('.exam label').nth(i).click();
      assert.match(await p.textContent('.examfoot output'), /^25 /);
      await p.click('[data-a=done]'); assert.match(await p.getAttribute('#passCanvas', 'aria-label'), /Матёрый/);
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#passShare')]);
      assert.ok(fs.statSync(await d.path()).size > 50000);
      await p.waitForFunction(() => navigator.clipboard.readText().then(s => /exam\.html#25/.test(s)));
    },
    async 'GitHub: паспорт, нет такого, пусто, лимит'() {
      const p = await open('#github');
      const item = (d, m) => ({ commit: { author: { date: d }, message: m } });
      let reply = { json: { items: [item('2024-05-11T02:10:00.000+03:00', 'fix'), item('2024-05-11T03:10:00.000+03:00', 'fix again <b>'), item('2024-05-13T12:10:00.000+03:00', 'Add parser')] } };
      await p.route('https://api.github.com/**', r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, ...reply }));
      const go = async () => { await p.fill('.ghform input', 'octocat'); await p.click('.ghform .dos'); };
      await go(); await p.waitForSelector('#passport[open]');
      const label = await p.getAttribute('#passCanvas', 'aria-label');
      assert.match(label, /Ночной тыгыдык/); assert.match(label, /67%/); await p.click('#passClose');
      for (const [r, re] of [[{ status: 422, json: {} }, /нет/], [{ json: { items: [] } }, /не нашлось/], [{ status: 403, json: {} }, /подождать/]]) {
        reply = r; await go(); await p.waitForFunction(s => new RegExp(s).test(document.querySelector('.err').textContent), re.source);
      }
    },
    async 'живые коты: фото, открытка, ошибка сети'() {
      const p = await open(''); const png = fs.readFileSync(path.join(ROOT, 'c/vim.png')); let up = true;
      await p.route('https://api.thecatapi.com/**', r => up ? r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: [{ url: 'https://cdn2.thecatapi.com/images/abc.png' }] }) : r.abort());
      await p.route('https://cdn2.thecatapi.com/**', r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'image/png', body: png }));
      await p.keyboard.press('6'); await p.waitForSelector('.live img');
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#kShare')]); assert.ok(fs.statSync(await d.path()).size > 10000);
      await p.click('#kHit'); await p.waitForSelector('.pin img');
      up = false; await p.click('#kNext'); await p.waitForFunction(() => /не отвечают/.test(document.querySelector('.wait')?.textContent));
    },
    async 'markdown, картинка и ссылки ведут на существующие файлы'() {
      const p = await open('#merge-conflict/tux'); await p.click('#kMd');
      const md = await p.evaluate(() => navigator.clipboard.readText()); assert.match(md, /c\/merge-conflict\.png\)\]\(.*c\/merge-conflict\.html\)$/);
      const ids = await p.evaluate(() => Content.PHRASES.map(f => f.id).concat('exam'));
      for (const i of ids) for (const d of ['c/', 'c/en/']) for (const x of ['.png', '.html']) assert.ok(fs.existsSync(path.join(ROOT, d + i + x)), d + i + x);
      await p.goto(U + 'c/en/legacy.html#black'); await p.waitForFunction(() => location.hash === '#legacy/black' && document.querySelector('#cat svg'));
      await p.goto(U + 'c/exam.html#12'); await p.waitForFunction(() => /12 из 50/.test(document.querySelector('.scroll p')?.textContent));
    },
    async 'дело дня: решается, одинаково у всех, сохраняется'() {
      const p = await open('#case'), q = await open('#case');
      assert.equal(await p.innerHTML('.lineup'), await q.innerHTML('.lineup'));
      while (await p.locator('[data-more]').isVisible()) await p.click('[data-more]');
      for (let i = 0; i < 8 && !await p.locator('.lineup .yes').count(); i++) await p.locator('.lineup button').nth(i).click();
      assert.equal(await p.locator('.lineup .yes').count(), 1);
      await p.click('[data-more]'); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /№\d+: (🔍)+.*✅\n.*#case/);
      await p.reload(); await p.waitForSelector('.lineup .yes'); assert.match(await p.textContent('#statR'), /Новое дело через/);
    },
    async 'зал: вход по паспорту, погладить, рыбка, пока тебя не было, выход'() {
      const p = await open(''); let days = 1, got = {}, last; const calls = [];
      const other = { id: 'aaaaaaaaaaaa', t: 1, score: 33, coat: 'black', days: 8, p: 2, f: 1 };
      await p.route('**/api/hall', r => {
        if (r.request().method() === 'GET') return r.fulfill({ json: { total: 2, top: [other], fresh: [other, { ...other, id: 'bbbbbbbbbbbb', score: 3, days: 1 }] } });
        last = r.request().postDataJSON(); calls.push(last.a);
        if (last.a === 'fish') return r.fulfill({ json: { ok: 1, left: 2 } });
        return r.fulfill({ json: { days, got, ok: 1 } });
      });
      await p.keyboard.press('4'); await p.click('.center .dos'); await p.waitForSelector('.exam');
      await p.locator('.exam label').first().click(); await p.click('[data-a=done]'); await p.click('#passHall');
      await p.waitForSelector('.mine'); assert.equal(await p.locator('.pcard').count(), 2);
      assert.deepEqual(Object.keys(last).sort(), ['a', 'coat', 'id', 'key', 'score'], 'на сервер уходит только это');
      await p.click('.pcard[data-id=aaaaaaaaaaaa] [data-pet]'); await p.waitForSelector('[data-pet][disabled]'); await p.click('.pcard[data-id=aaaaaaaaaaaa] [data-fish]');
      await p.waitForFunction(() => /: 2/.test(statR.textContent));
      days = 3; got = { [new Date().toISOString().slice(0, 10)]: [4, 1] };
      await p.reload(); await p.waitForFunction(() => /погладили 4, рыбок 1.*бубенчик/.test(toast.textContent));
      await p.keyboard.press('4'); await p.click('[data-leave]'); await p.waitForSelector('.center .dos'); assert.ok(calls.includes('leave'));
    },
    async 'баг ловится, лазер ведёт кота'() {
      const c = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errors.push(e.message));
      await p.clock.install(); await p.goto(U + '#vim/black'); await p.waitForSelector('#cat svg'); await p.clock.runFor(37000);
      await p.locator('.crawler').first().dispatchEvent('click'); assert.match(await p.textContent('#toast'), /Баг пойман|два/);
      await p.click('#laser'); await p.mouse.move(200, 300); assert.match(await p.locator('#cat .head').first().getAttribute('style'), /rotate\(-16/);
    },
    async 'свет, питание, утка, язык, погладить'() {
      const p = await open('#vim/tabby'); await p.click('#light'); assert.ok(await p.evaluate(() => room.classList.contains('night')));
      await p.click('#power'); await p.waitForSelector('.room.off'); await p.click('#power'); assert.equal(await p.locator('.room.off').count(), 0);
      await p.click('#duck'); assert.match(await p.textContent('#toast'), /Кря/);
      const r = await p.locator('#cat .head').first().boundingBox();
      for (let i = 0; i < 24; i++) await p.mouse.move(r.x + r.width / 2 + (i % 2 ? 22 : -22), r.y + r.height / 2);
      await p.waitForSelector('.cat.purr');
      await p.click('#kLang'); assert.equal(await p.getAttribute('html', 'lang'), 'en'); assert.match(await p.textContent('#kNext'), /Next cat/);
      await p.keyboard.type('sudo'); assert.match(await p.textContent('.phrase'), /sudoers/);
    }
  };
  const res = await Promise.allSettled(Object.entries(T).map(async ([n, f]) => { try { await f(); console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + e.message.split('\n').slice(0, 12).join('\n     ')); throw e; } }));
  if (errors.length) console.log('Ошибки на странице:', errors);
  await b.close(); srv.close();
  process.exit(errors.length || res.some(r => r.status === 'rejected') ? 1 : 0);
})();
