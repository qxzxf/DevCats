/* Проверка банка вопросов: node tools/check-quiz.js [id ...] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '..', 'js', 'quiz'), only = process.argv.slice(2);
/* Символы, которые есть в экранном шрифте VGA. Остальное на сайте выпадет в чужой шрифт */
const GLYPHS = /^[\n\x20-\x7e\u00a0-\u00ff\u0401-\u040f\u0410-\u044f\u0451-\u045f\u2010-\u2015\u2018-\u201e\u2020\u2021\u2022\u2026\u2116\u2190-\u2195\u2500-\u257f\u2580-\u2593\u25a0\u25a1\u25b2\u25ba\u25bc\u25c4\u25ca\u25cb\u25cf\u2660\u2663\u2665\u2666]*$/;
const LIM = { q: 130, a: 62, why: 270, lines: 12, width: 38 };
let bad = 0;
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.js') && (!only.length || only.includes(f.slice(0, -3))));
for (const f of files) {
  const err = [], warn = []; let s;
  try { vm.runInNewContext(fs.readFileSync(path.join(DIR, f), 'utf8'), { Quiz: { add: x => { s = x; } } }); } catch (e) { err.push('не запускается: ' + e.message); }
  if (s) {
    if (s.id !== f.slice(0, -3)) err.push(`id "${s.id}" не совпадает с именем файла`);
    for (const k of ['name', 'mark', 'color']) if (!s[k]) err.push('нет поля ' + k);
    if (String(s.mark).length > 6) err.push('mark длиннее 6 символов');
    if (!Array.isArray(s.levels) || s.levels.length !== 4) err.push('нужно ровно 4 уровня');
    const seen = new Map(); let longest = 0, choices = 0;
    (s.levels || []).forEach((lv, li) => {
      if (lv.length < 8) err.push(`уровень ${li}: вопросов ${lv.length}, нужно минимум 8`);
      lv.forEach((x, i) => {
        const at = `уровень ${li}, вопрос ${i + 1}`, pair = (v, n, lim) => {
          if (!Array.isArray(v) || v.length !== 2 || v.some(z => typeof z !== 'string' || !z.trim())) return err.push(`${at}: ${n} должно быть парой [ru, en]`);
          v.forEach((z, k) => { if (z.length > lim) err.push(`${at}: ${n} (${k ? 'en' : 'ru'}) ${z.length} знаков, предел ${lim}`); if (!GLYPHS.test(z)) err.push(`${at}: ${n}: символа нет в шрифте: ${[...z].filter(c => !GLYPHS.test(c)).join(' ')}`); });
          if (!/[а-яё]/i.test(v[0])) warn.push(`${at}: ${n}: в русском варианте нет русских букв`); if (/[а-яё]/i.test(v[1])) err.push(`${at}: ${n}: кириллица в английском варианте`);
        };
        pair(x.q, 'q', LIM.q); pair(x.why, 'why', LIM.why);
        const key = JSON.stringify([x.q, x.code]); if (seen.has(key)) err.push(`${at}: повтор ${seen.get(key)}`); seen.set(key, at);
        if (x.code != null) {
          const L = x.code.split('\n');
          if (L.length > LIM.lines) err.push(`${at}: строк кода ${L.length}, предел ${LIM.lines}`);
          L.forEach((l, k) => { if (l.length > LIM.width) err.push(`${at}: строка кода ${k + 1} шириной ${l.length}, предел ${LIM.width}`); if (/\s$/.test(l) && l) warn.push(`${at}: пробел в конце строки ${k + 1}`); });
          if (!GLYPHS.test(x.code)) err.push(`${at}: в коде символ вне шрифта`); if (/\t/.test(x.code)) err.push(`${at}: табуляция в коде, нужны пробелы`);
          if (/[а-яё]/i.test(x.code) && s.id !== '1c') warn.push(`${at}: кириллица в коде, её увидит и английский читатель`);
        }
        if (x.line != null) {
          if (x.a) err.push(`${at}: либо line, либо a`);
          if (!x.code || !(x.line >= 1 && x.line <= x.code.split('\n').length)) err.push(`${at}: line вне кода`); else if (!x.code.split('\n')[x.line - 1].trim()) err.push(`${at}: line указывает на пустую строку`);
        } else {
          if (!Array.isArray(x.a) || x.a.length !== 4) return err.push(`${at}: нужно ровно 4 варианта`);
          for (const k of [0, 1]) {
            const o = x.a.map(z => Array.isArray(z) ? z[k] : z);
            if (o.some(z => typeof z !== 'string' || !z.trim())) { err.push(`${at}: пустой вариант`); break; }
            if (new Set(o.map(z => z.trim().toLowerCase())).size < 4 && new Set(o).size < 4) err.push(`${at}: одинаковые варианты`);
            o.forEach(z => { if (z.length > LIM.a) err.push(`${at}: вариант длиннее ${LIM.a}: ${z}`); if (!GLYPHS.test(z)) err.push(`${at}: символа нет в шрифте: ${z}`); if (/все (выше|перечисл|вариант)|всё (выше|перечисл)|all of the above|none of the above|ничего из/i.test(z)) err.push(`${at}: «всё перечисленное» запрещено, варианты перемешиваются`); if (k && /[а-яё]/i.test(z)) err.push(`${at}: кириллица в английском варианте: ${z}`); });
            if (!k) { choices++; if (o[0].length > Math.max(...o.slice(1).map(z => z.length))) longest++; }
          }
        }
      });
    });
    if (choices && longest / choices > .4) err.push(`верный ответ самый длинный в ${longest} из ${choices}: его угадают по длине, нужно не больше 40%`);
    const n = (s.levels || []).map(l => l.length), ln = (s.levels || []).flat().filter(x => x.line != null).length, cd = (s.levels || []).flat().filter(x => x.code).length;
    console.log(`${err.length ? 'ОШИБКИ' : 'ok    '} ${s.id}: ${n.join('+')} = ${n.reduce((a, b) => a + b, 0)}, с кодом ${cd}, «найди строку» ${ln}, верный длиннее всех ${longest}/${choices}`);
  }
  err.forEach(e => console.log('   ошибка: ' + e)); warn.slice(0, 12).forEach(e => console.log('   внимание: ' + e)); bad += err.length;
}
process.exit(bad ? 1 : 0);
