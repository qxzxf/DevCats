/* Собирает dist/: только то, что видит посетитель. Код ужат, стили первого экрана лежат прямо в странице,
   к адресу каждого файла приписан отпечаток содержимого. Поэтому браузер хранит файлы год и ни о чём не переспрашивает,
   а после выкладки сам берёт новые. В исходниках ничего этого нет: index.html открывается и без сборки */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), assert = require('assert');
const { transformSync } = require('esbuild');
const R = path.join(__dirname, '..'), D = path.join(R, 'dist'), V = {};
const read = f => fs.readFileSync(path.join(D, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(D, f), s);
const tag = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 8), of = f => f + '?v=' + V[f];
const walk = (d, ext) => fs.readdirSync(path.join(D, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name, ext) : e.name.endsWith(ext) ? [d + '/' + e.name] : []);
const squeeze = (s, loader) => transformSync(s, { loader, minify: true, charset: 'utf8', legalComments: 'none' }).code.trim();

fs.rmSync(D, { recursive: true, force: true });
for (const f of ['index.html', 'favicon.svg', 'icon.png', 'css', 'js', 'fonts', 'live', 'c']) fs.cpSync(path.join(R, f), path.join(D, f), { recursive: true });
fs.copyFileSync(path.join(R, 'c/works-dont-touch.png'), path.join(D, 'card.png')); // к ссылке на сам сайт; на праздниках её подменяет netlify/edge-functions/card.js

for (const f of walk('fonts', '.woff2')) V[f] = tag(fs.readFileSync(path.join(D, f)));
for (const f of walk('css', '.css')) { write(f, squeeze(read(f).replace(/fonts\/[\w-]+\.woff2/g, of), 'css')); V[f] = tag(read(f)); }
for (const f of walk('js', '.js')) if (f !== 'js/app.js') { write(f, squeeze(read(f), 'js')); V[f] = tag(read(f)); }

/* app.js догружает остальное, поэтому карта отпечатков живёт в нём */
let app = read('js/app.js'); const files = Object.fromEntries(Object.entries(V).filter(([f]) => !f.startsWith('fonts/')));
assert.equal(app.split('var V = {};').length, 2, 'в app.js нет места для отпечатков');
write('js/app.js', squeeze(app.replace('var V = {};', 'var V = ' + JSON.stringify(files) + ';'), 'js')); V['js/app.js'] = tag(read('js/app.js'));

let html = read('index.html'); const css = '<link rel="stylesheet" href="css/style.css">';
assert.ok(html.includes(css), 'в index.html нет стилей');
html = html.replace(css, () => '<style>' + read('css/style.css').replace(/\.\.\/fonts\//g, 'fonts/') + '</style>').replace(/(src|href)="((?:js|fonts)\/[^"]+)"/g, (m, a, f) => a + '="' + of(f) + '"');
const build = tag(html); html = html.replace('<html lang="ru">', '<html lang="ru" data-build="' + build + '">');
write('index.html', html); write('build.txt', build);
for (const f of walk('c', '.html')) write(f, read(f).replace('../js/go.js"', '../js/go.js?v=' + V['js/go.js'] + '"'));
console.log('dist готов, сборка ' + build);
