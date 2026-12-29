/* Для каждой фразы делает c/<id>.png и c/<id>.html (и то же в c/en/).
   Мессенджеры не выполняют JavaScript, поэтому превью ссылок должны лежать готовыми файлами.
   Запуск: npm install && npm run share */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const SITE = (process.env.SITE || 'https://qxzxf.github.io/DevCats/').replace(/\/?$/, '/');
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

function page({ id, lang, text, coat, hash }) {
  const up = lang === 'en' ? '../../' : '../', dir = lang === 'en' ? 'c/en/' : 'c/';
  const go = hash || `'#${id}/' + (/^\\w+$/.test(location.hash.slice(1)) ? location.hash.slice(1) : '${coat}')`;
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(text)} | DevCats</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="DevCats">
<meta property="og:title" content="${esc(text)}">
<meta property="og:description" content="${lang === 'ru' ? 'Кот, который понимает твой код' : 'A cat that gets your code'}">
<meta property="og:url" content="${SITE}${dir}${id}.html">
<meta property="og:image" content="${SITE}${dir}${id}.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('${up}' + ${go})</script></head>
<body><a href="${up}#${hash ? 'exam' : id}">DevCats</a></body></html>
`;
}

(async () => {
  const browser = await chromium.launch();
  const tab = await browser.newPage();
  await tab.goto('file://' + path.join(ROOT, 'index.html'));
  await tab.waitForFunction(() => window.DevCats);
  const jobs = await tab.evaluate(() => {
    const out = [];
    for (const lang of ['ru', 'en']) {
      for (const p of Content.PHRASES) out.push({ id: p.id, lang, text: p[lang], pose: p.pose, coat: DevCats.defaultCoat(p.id), prop: lang === 'ru' ? p.propRu : p.propEn });
      out.push({ id: 'exam', lang, text: lang === 'ru' ? '50 пунктов. Сколько пережил ты?' : '50 things. How many have you survived?', pose: 'senior', coat: 'ginger', hash: "'#exam/' + (/^\\d{1,2}$/.test(location.hash.slice(1)) ? location.hash.slice(1) : '')" });
    }
    return out;
  });
  fs.rmSync(path.join(ROOT, 'c'), { recursive: true, force: true });
  fs.mkdirSync(path.join(ROOT, 'c/en'), { recursive: true });
  let bytes = 0;
  await Promise.all([0, 1, 2, 3].map(async w => {
    for (let i = w; i < jobs.length; i += 4) {
      const j = jobs[i], base = path.join(ROOT, 'c', j.lang === 'en' ? 'en' : '', j.id);
      const b64 = await tab.evaluate(async o => (await Card.scene(o)).toDataURL('image/png').split(',')[1], j);
      const png = await sharp(Buffer.from(b64, 'base64')).png({ palette: true, colours: 64, dither: 0, effort: 8 }).toBuffer();
      bytes += png.length;
      fs.writeFileSync(base + '.png', png);
      fs.writeFileSync(base + '.html', page(j));
    }
  }));
  await browser.close();
  console.log(`${jobs.length} картинок, ${(bytes / 1e6).toFixed(1)} МБ`);
})();
