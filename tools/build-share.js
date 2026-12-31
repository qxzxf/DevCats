/* Готовит папку c/: страницы и картинки, которые мессенджеры показывают вместо голой ссылки.
   Они не выполняют JavaScript, поэтому превью должны лежать готовыми файлами.
   Коты: c/<фраза>, экзамен: c/exam, игры: c/play-<id>, тесты: c/test-<id>, живые фото: c/live-<id>, снежный кот: c/snow, и то же в c/en/.
   Запуск: npm install && npm run share */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const SITE = (process.env.SITE || 'https://devcats.netlify.app/').replace(/\/?$/, '/');
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

function page({ id, lang, text, about, to, k, img, w, h }) {
  const up = lang === 'en' ? '../../' : '../', dir = lang === 'en' ? 'c/en/' : 'c/';
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(text)} | DevCats</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="DevCats">
<meta property="og:title" content="${esc(text)}">
<meta property="og:description" content="${esc(about || (lang === 'ru' ? 'Кот, который понимает твой код' : 'A cat that gets your code'))}">
<meta property="og:url" content="${SITE}${dir}${id}.html">
<meta property="og:image" content="${esc(img ? SITE + img : SITE + dir + id + '.png')}">
<meta property="og:image:width" content="${w || 1200}"><meta property="og:image:height" content="${h || 630}">
<meta name="twitter:card" content="summary_large_image">
<script src="${up}js/go.js" data-up="${up}" data-to="${to}" data-k="${k || ''}"></script></head>
<body><a href="${up}#${to}">DevCats</a></body></html>
`;
}

/* Афиша 1200×630: рисунок игры или дискета, под ним название. Выполняется на странице сайта */
async function poster({ art, title, about }) {
  await Promise.all(['64px VGA', '32px VGA'].map(f => document.fonts.load(f, 'Аa')));
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art); });
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1200; c.height = 630;
  g.fillStyle = '#0000a8'; g.fillRect(0, 0, 1200, 630); g.drawImage(img, 0, -135, 1200, 750);
  g.fillStyle = '#211b28'; g.fillRect(0, 396, 1200, 8); g.fillStyle = '#0000a8'; g.fillRect(0, 404, 1200, 226);
  g.strokeStyle = '#54fcfc'; g.lineWidth = 3; g.strokeRect(18, 420, 1164, 192); g.strokeRect(25, 427, 1150, 178);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fcfc54'; g.font = '64px VGA'; g.fillText(title, 600, 476);
  g.fillStyle = '#fff'; g.font = '32px VGA'; g.fillText(about, 600, 534, 1100); g.fillStyle = '#54fcfc'; g.fillText('devcats.netlify.app', 600, 578);
  return c.toDataURL('image/png').split(',')[1];
}

/* Новогодняя картинка к ссылке на сам сайт: настоящая страница, без десяти полночь, снежный кот уже слеплен.
   Отдаёт её netlify/edge-functions/card.js, пока идут праздники */
const SNOWCAT = '1jhlrisipinikiiigieici8i6i7iuizk0igici9i7i7icikipirisisirhyi0g0dwkbdqi2h0hmi2j0hmi2i0iihzi0i0i0i0i0i0i0i0hzi0i0i5i1veiui0i0';
async function newYear(browser) {
  const p = await browser.newPage({ viewport: { width: 900, height: 800 }, deviceScaleFactor: 4 / 3, locale: 'ru-RU', timezoneId: 'Europe/Moscow', reducedMotion: 'reduce' }), at = Date.parse('2026-12-31T20:50Z');
  await p.clock.setFixedTime(new Date(at));
  await p.addInitScript(m => {
    let n = 7; Math.random = () => (n = n * 48271 % 2147483647) / 2147483647; // снег каждый раз ложится одинаково, чтобы файл не менялся зря
    localStorage.devcats2 = JSON.stringify(m);
  }, { lang: 'ru', night: true, shut: 1, built: 1, decor: { y: 2027, got: [], ask: 1, seen: 1, patch: 3 }, snow: { c: SNOWCAT, t: Math.round(at / 6e4), m: 0, d: 3 } });
  await p.goto('file://' + path.join(ROOT, 'index.html') + '?ny=1#new-year-duty/ginger');
  await p.waitForFunction(() => window.DevCats && DevCats.snow && DevCats.snow.state().me && document.querySelector('.dc-gar'));
  await p.evaluate(() => { const s = document.createElement('style'); s.textContent = '.sn-tag,.sn-v>g>g:nth-child(5){display:none!important}'; document.head.append(s); }); // ярлык и запчасти на картинке лишние
  await p.waitForTimeout(2500);
  const png = await p.screenshot({ clip: { x: 0, y: 0, width: 900, height: 472.5 } }); await p.close(); return png;
}

/* Картинка к ссылке на снежного кота: верх его открытки, без слов, поэтому одна на оба языка */
async function snowCard(browser) {
  const p = await browser.newPage(); await p.goto('file://' + path.join(ROOT, 'index.html') + '?ny=1#new-year-duty/ginger'); await p.waitForFunction(() => window.DevCats && DevCats.snow);
  const url = await p.evaluate(c => DevCats.snow.portrait(document.createElement('canvas'), DevCats.snow.unpack(c), 0).then(v => v.toDataURL('image/png')), SNOWCAT); await p.close();
  return sharp(Buffer.from(url.split(',')[1], 'base64')).extract({ left: 0, top: 272, width: 1080, height: 567 }).resize(1200, 630).png({ palette: true, colours: 256, dither: 0, effort: 8 }).toBuffer();
}

(async () => {
  const browser = await chromium.launch();
  const tab = await browser.newPage();
  await tab.goto('file://' + path.join(ROOT, 'index.html') + '?ny=0');
  await tab.waitForFunction(() => window.DevCats);
  // список игр: обложки и названия отдельным файлом. Праздничный вид кладём рядом, если он другой
  const cards = async ny => {
    const p = await browser.newPage(); await p.goto('file://' + path.join(ROOT, 'index.html') + '?ny=' + ny); await p.waitForFunction(() => window.DevCats);
    const o = await p.evaluate(async () => {
      const o = {}, { daily, arcade } = Content.GAMES, own = s => s.replace(/(id="|url\(#)c/g, '$1G'); await DevCats.load(['js/play.js']);
      for (const id of daily.concat(arcade)) { await DevCats.load(['js/games/' + id + '.js']); const g = Play.games[id]; o[id] = { name: g.name, about: g.about, cover: own(g.cover()) }; }
      return o;
    });
    await p.close(); return o;
  };
  const list = await cards(0), fest = await cards(1), flat = o => JSON.stringify(o).replace(/G[0-9a-z]+/g, '');
  for (const id in list) if (flat(list[id]) !== flat(fest[id])) list[id].ny = fest[id];
  fs.writeFileSync(path.join(ROOT, 'js/games.js'), '/* Делает npm run share из js/games/*.js: обложки для списка, чтобы не грузить все игры разом */\nwindow.Games = {\n' + Object.entries(list).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(',\n') + '\n};\n');

  const jobs = await tab.evaluate(async () => {
    const D = DevCats, out = [], both = f => ['ru', 'en'].forEach((lang, i) => { const o = f(i, lang); if (o) out.push({ lang, ...o }); });
    for (const p of Content.PHRASES) both((i, lang) => ({ id: p.id, text: p[lang], pose: p.pose, coat: D.defaultCoat(p.id), prop: i ? p.propEn : p.propRu, to: p.id + '/' + D.defaultCoat(p.id), k: 'cat' }));
    both(i => ({ id: 'exam', text: ['50 пунктов. Сколько из них твои?', '50 things. How many have you survived?'][i], pose: 'senior', coat: 'ginger', to: 'exam', k: 'exam' }));
    both(i => ({ id: 'snow', text: ['Слепил кота из снега. Слепишь лучше?', 'I built a cat out of snow. Can you do better?'][i], about: ['Два комка и хлам с рабочего стола', 'Two snowballs and some junk off my desk'][i], to: '', k: 'snow', img: 'c/snow.png', w: 1200, h: 630 }));
    await D.load(['js/play.js', 'js/quiz.js', 'js/photos.js']);
    const L = (v, i) => Array.isArray(v) ? v[i] : v;
    for (const id of Play.daily.concat(Play.arcade)) {
      try { await D.load(['js/games/' + id + '.js']); } catch { continue; }
      const g = Play.games[id], art = g.cover().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" ');
      both(i => ({ id: 'play-' + id, text: L(g.name, i), about: L(g.about, i), to: 'play/' + id, art }));
    }
    for (const id of Object.keys(Content.STACKS)) {
      try { await D.load(['js/quiz/' + id + '.js']); } catch { continue; }
      const s = Content.STACKS[id], face = (i, x) => `<g transform="translate(${x} 412) scale(1.22)">${Cat.face(...Quiz.faces[i])}</g>`;
      const art = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750"><path d="M0 0H1200V750H0z" fill="#5a9a8c"/>${face(0, 130)}${face(1, 330)}${face(2, 870)}${face(3, 1070)}<g transform="translate(438 166) scale(2.7)">${Quiz.disk(id).replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
      both(i => ({ id: 'test-' + id, text: ['Тест: ', 'Test: '][i] + L(s.name, i), about: ['Четыре уровня, от котёнка до сеньора. Какой твой?', 'Four levels, kitten to senior. Which one is yours?'][i], to: 'test/' + id, art }));
    }
    for (const p of window.Photos || []) both((i, lang) => ({ id: 'live-' + p.id, text: D.byId(p.phrases[0])[lang], about: ['Живой кот и подпись к нему', 'A live cat with a caption'][i], to: 'live/' + p.id, k: 'live', img: '.netlify/images?url=/live/' + p.id + '.webp&w=960&fm=jpg', w: 960, h: 720 }));
    return out;
  });
  fs.rmSync(path.join(ROOT, 'c'), { recursive: true, force: true });
  fs.mkdirSync(path.join(ROOT, 'c/en'), { recursive: true });
  let bytes = 0, n = 0;
  await Promise.all([0, 1, 2, 3].map(async w => {
    for (let i = w; i < jobs.length; i += 4) {
      const j = jobs[i], base = path.join(ROOT, 'c', j.lang === 'en' ? 'en' : '', j.id);
      fs.writeFileSync(base + '.html', page(j));
      if (j.img) continue;
      const b64 = j.art ? await tab.evaluate(poster, { art: j.art, title: j.text, about: j.about }) : await tab.evaluate(async o => (await Card.scene(o)).toDataURL('image/png').split(',')[1], j);
      const png = await sharp(Buffer.from(b64, 'base64')).png({ palette: true, colours: 256, dither: 0, effort: 8 }).toBuffer();
      bytes += png.length; n++; fs.writeFileSync(base + '.png', png);
    }
  }));
  fs.writeFileSync(path.join(ROOT, 'c/ny.png'), await sharp(await newYear(browser)).resize(1200, 630).png({ palette: true, colours: 256, dither: .6, effort: 8 }).toBuffer());
  fs.writeFileSync(path.join(ROOT, 'c/snow.png'), await snowCard(browser));
  // значок для домашнего экрана: морда с вкладки на синем экране
  const face = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8').replace(/viewBox="[^"]*">/, 'viewBox="-92 -95 184 184"><path d="M-92 -95h184v184h-184z" fill="#0000a8"/>');
  fs.writeFileSync(path.join(ROOT, 'icon.png'), await sharp(Buffer.from(face), { density: 288 }).resize(180, 180).png({ palette: true, effort: 8 }).toBuffer());
  await browser.close();
  console.log(`${jobs.length} страниц, ${n} картинок, ${(bytes / 1e6).toFixed(1)} МБ`);
})();
