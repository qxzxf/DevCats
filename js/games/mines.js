/* Не разбуди кота. «Сапёр», который всегда решается без угадывания: поле не выйдет в свет, пока его не пройдёт решатель */
(function () {
  'use strict';
  var D = window.DevCats, INK = '#211b28';

  /* ---------- пол ---------- */
  var AREAS = {};
  /* nb — восемь плиток вокруг, far — всё в двух шагах: там живут цифры с общими тряпками */
  function area(w, h) {
    var k = w + 'x' + h, a = AREAS[k], i, x, y, dx, dy, p, q; if (a) return a;
    a = AREAS[k] = { w: w, h: h, n: w * h, nb: [], far: [] };
    for (i = 0; i < a.n; i++) {
      p = []; q = [];
      for (dy = -2; dy < 3; dy++) for (dx = -2; dx < 3; dx++) {
        x = i % w + dx; y = (i / w | 0) + dy; if (!dx && !dy || x < 0 || y < 0 || x >= w || y >= h) continue;
        q.push(y * w + x); if (Math.abs(dx) < 2 && Math.abs(dy) < 2) p.push(y * w + x);
      }
      a.nb.push(p); a.far.push(q);
    }
    return a;
  }
  /* что откроется с одной плитки, по порядку волны. Больше max — null */
  function flood(A, num, s, max) {
    var on = new Uint8Array(A.n), q = [s], i, j, l; on[s] = 1;
    for (i = 0; i < q.length; i++) if (!num[q[i]]) for (l = A.nb[q[i]], j = 0; j < l.length; j++) if (!on[l[j]]) { on[l[j]] = 1; if (q.push(l[j]) > max) return null; }
    return q;
  }

  /* ---------- быстрый решатель для генератора ----------
     Правила: цифра сыта; тряпок ровно столько, сколько котов; разность двух соседних цифр; счёт оставшихся котов.
     two — сколько раз без разности было не обойтись, early — сколько плиток открылось до первого такого раза */
  function solve(A, num, total, open, tail) {
    var n = A.n, know = new Uint8Array(n), need = num.slice(), unk = A.nb.map(function (l) { return l.length; }), q = [], left = n, found = 0, safe = 0, two = 0, last = 0, early = -1;
    var stamp = new Int16Array(n).fill(-1), i, j, d, a, b, l, m, only, hit, R;
    function set(i, v) {
      if (know[i]) return; know[i] = v; left--; if (v === 1) found++; else { safe++; q.push(i); }
      for (var l = A.nb[i], j = 0; j < l.length; j++) { unk[l[j]]--; if (v === 1) need[l[j]]--; if (know[l[j]] === 2) q.push(l[j]); }
    }
    open.forEach(function (i) { set(i, 2); }); set(tail, 1); var base = safe;
    for (;;) {
      while (q.length) {
        d = q.pop(); if (!unk[d] || need[d] && need[d] !== unk[d]) continue;
        l = A.nb[d]; m = need[d] ? 1 : 2; for (j = 0; j < l.length; j++) if (!know[l[j]]) set(l[j], m);
      }
      if (!left) return { two: two, last: last, early: early < 0 ? safe - base : early };
      hit = false;
      for (a = 0; a < n && !hit; a++) {
        if (know[a] !== 2 || !unk[a]) continue;
        for (l = A.nb[a], j = 0; j < l.length; j++) if (!know[l[j]]) stamp[l[j]] = a;
        for (i = 0; i < A.far[a].length && !hit; i++) {
          b = A.far[a][i]; if (know[b] !== 2 || !unk[b]) continue;
          for (m = 0, l = A.nb[b], j = 0; j < l.length; j++) if (!know[l[j]] && stamp[l[j]] === a) m++;
          only = unk[b] - m; if (!m || need[b] - need[a] !== only || !only && unk[a] === m) continue;
          hit = true; two++; if (early < 0) early = safe - base;
          for (j = 0; j < l.length; j++) if (!know[l[j]] && stamp[l[j]] !== a) set(l[j], 1);
          for (d = A.nb[a], j = 0; j < d.length; j++) if (!know[d[j]] && l.indexOf(d[j]) < 0) set(d[j], 2);
        }
      }
      if (hit) continue;
      R = total - found; last++;
      if (!R || R === left) { for (i = 0; i < n; i++) if (!know[i]) set(i, R ? 1 : 2); continue; }
      for (a = 0; a < n && !hit; a++) if (know[a] === 2 && unk[a] && unk[a] < left && (R === need[a] || R - need[a] === left - unk[a])) {
        hit = true; m = R === need[a] ? 2 : 1; for (i = 0; i < n; i++) if (!know[i] && A.nb[a].indexOf(i) < 0) set(i, m);
      }
      if (!hit) return null;
    }
  }

  /* Поле дня. Начало учит раскладкой: из-под одной тряпки торчит хвост, вокруг него единицы,
     и у этих единиц есть пустые тряпки. Рядом цифра, у которой тряпок ровно столько, сколько котов.
     cost: насколько поле хуже желаемого; чем дольше ищем, тем меньше придираемся */
  function make(rnd, w, h, k, want) {
    var A = area(w, h), n = A.n, best = null, bad = 1e9, on = new Uint8Array(n), mark = new Int32Array(n).fill(-1), t, i, j, x, l, m, c, u, cat, num, zero, at, wave, tail, top, ones, free, plain, r;
    for (t = 0; !best || bad > (t < 600 ? 0 : t < 1000 ? 1 : 4) && t < 2500; t++) {
      cat = []; num = []; zero = []; for (i = 0; i < n; i++) cat[i] = num[i] = 0;
      for (c = 0; c < k;) { i = rnd(n); if (cat[i]) continue; cat[i] = 1; c++; for (l = A.nb[i], j = 0; j < l.length; j++) num[l[j]]++; }
      for (i = 0; i < n; i++) if (!cat[i] && !num[i]) zero.push(i);
      if (!zero.length) continue;
      at = zero[rnd(zero.length)]; wave = flood(A, num, at, 18); if (!wave || wave.length < 10) continue;
      on.fill(0); for (i = 0; i < wave.length; i++) on[wave[i]] = 1;
      for (tail = -1, top = 2, i = 0; i < n; i++) if (cat[i]) {
        for (ones = free = 0, l = A.nb[i], j = 0; j < l.length; j++) if (on[l[j]] && num[l[j]] === 1) { ones++; for (m = A.nb[l[j]], c = 0; c < m.length; c++) if (!on[m[c]] && m[c] !== i && mark[m[c]] !== t * n + i) { mark[m[c]] = t * n + i; free++; } }
        if (ones > top && free > 1) { top = ones; tail = i; }
      }
      if (tail < 0) continue;
      for (plain = false, i = 0; i < wave.length && !plain; i++) {
        for (c = num[wave[i]], u = 0, l = A.nb[wave[i]], j = 0; j < l.length; j++) if (l[j] === tail) c--; else if (!on[l[j]]) u++;
        plain = c > 0 && c === u;
      }
      if (!plain || !(r = solve(A, num, k, wave, tail))) continue;
      c = Math.abs(r.two - want) * 10 + Math.max(0, r.last - 1) * 4 + (r.early < 10 ? 3 : 0) + (top < 4 ? 1 : 0);
      if (c < bad) { bad = c; best = { A: A, w: w, h: h, n: n, total: k, cat: cat, num: num, at: at, wave: wave, tail: tail, two: r.two, last: r.last, early: r.early, top: top, tries: t }; }
    }
    best.key = D.hash(w + ':' + best.cat.join('') + best.tail); return best;
  }

  /* ---------- медленный решатель с объяснениями: для подсказки и для улик ----------
     see[i] — цифра видна, know[i]: 0 неизвестно, 1 кот, 2 пусто. Вывод: { r: правило, a, b: цифры, cat: 1 | 0, t: про какие тряпки, k, m: сколько котов не хватает } */
  function facts(P, see, know, lvl) {
    var out = [], act = [], U = [], R = P.total, i;
    for (i = 0; i < P.n; i++) {
      if (know[i] === 1) R--; else if (!know[i]) U.push(i);
      if (!see[i]) continue;
      var u = [], k = P.num[i]; P.A.nb[i].forEach(function (j) { if (know[j] === 1) k--; else if (!know[j]) u.push(j); });
      if (u.length) act.push({ i: i, k: k, u: u });
    }
    if (lvl === 1) act.forEach(function (a) { if (!a.k || a.k === a.u.length) out.push({ r: 1, a: a.i, cat: a.k ? 1 : 0, t: a.u, k: a.k }); });
    if (lvl === 2) act.forEach(function (a) {
      act.forEach(function (b) {
        if (a === b) return;
        var both = b.u.filter(function (j) { return a.u.indexOf(j) >= 0; }), own = b.u.filter(function (j) { return a.u.indexOf(j) < 0; }), rest = a.u.filter(function (j) { return b.u.indexOf(j) < 0; });
        if (!both.length || b.k - a.k !== own.length) return;
        if (own.length) out.push({ r: 2, a: a.i, b: b.i, cat: 1, t: own, k: a.k, m: b.k });
        if (rest.length) out.push({ r: 2, a: a.i, b: b.i, cat: 0, t: rest, k: a.k, m: b.k, o: own.length });
      });
    });
    if (lvl === 3) {
      if (U.length && (!R || R === U.length)) out.push({ r: 3, a: -1, cat: R ? 1 : 0, t: U, k: R });
      act.forEach(function (a) {
        var rest = U.filter(function (j) { return a.u.indexOf(j) < 0; }); if (!rest.length) return;
        if (R === a.k) out.push({ r: 3, a: a.i, cat: 0, t: rest, k: a.k, m: R }); else if (R - a.k === rest.length) out.push({ r: 3, a: a.i, cat: 1, t: rest, k: a.k, m: R });
      });
    }
    return out;
  }
  /* всё, что следует из видимых цифр: know — итог, how[i] — первый вывод про тряпку i, hop — на каком ходу */
  function chain(P, see, base) {
    var know = base.slice(), how = {}, hop = 0, lvl, f;
    for (;;) {
      for (lvl = 1, f = []; lvl < 4 && !f.length; lvl++) f = facts(P, see, know, lvl);
      if (!f.length) return { know: know, how: how };
      hop++; f.sort(function (a, b) { return a.t.length - b.t.length; });
      var was = know.slice();
      f.forEach(function (q) { q.t.forEach(function (j) { if (!was[j] && !how[j]) { how[j] = { f: q, hop: hop, know: was }; know[j] = q.cat ? 1 : 2; } }); });
    }
  }
  /* чем кот себя выдавал, пока его не разбудили. know — всё, что игрок видел перед ходом; hid — что пришлось бы разгадать по дороге */
  function proof(P, i, know) {
    var vis = know.map(function (v) { return v === 2 ? 1 : 0; }), h = chain(P, vis, know).how[i], f, hid = []; if (!h || !h.f.cat) return null;
    f = h.f; if (f.r < 3) (f.r === 2 ? [f.a, f.b] : [f.a]).forEach(function (a) { P.A.nb[a].forEach(function (j) { if (h.know[j] && !know[j] && hid.indexOf(j) < 0) hid.push(j); }); });
    return { r: f.r, a: f.a, b: f.b, k: f.k, t: f.t.length, hid: hid };
  }
  /* поле одно на всех: 7×8, на широком экране лежит на боку. В выходные котов больше и думать дольше */
  function plan(day) { var e = (day + 1) % 7 % 6 === 0; return [7, 8, e ? 11 : 9, e ? 4 : 2]; }

  /* ---------- слова ---------- */
  var NUM = ['', 'единиц', 'двойк', 'тройк', 'четвёрк', 'пятёрк', 'шестёрк', 'семёрк', 'восьмёрк'];
  var GEN = ['', 'одного кота', 'двух котов', 'трёх котов', 'четырёх котов', 'пяти котов', 'шести котов', 'семи котов', 'восьми котов', 'девяти котов', 'десяти котов', 'одиннадцати котов'];
  var RAG = ['', 'одна тряпка', 'две тряпки', 'три тряпки', 'четыре тряпки', 'пять тряпок', 'шесть тряпок', 'семь тряпок', 'восемь тряпок'];
  var NAP = ['', 'спит один кот', 'спят два кота', 'спят три кота', 'спят четыре кота', 'спят пять котов', 'спят шесть котов', 'спят семь котов', 'спят восемь котов'];
  var WHO = ['', 'один', 'двое', 'трое', 'четверо', 'пятеро', 'шестеро', 'семеро', 'восьмеро'];
  var EN = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
  function dig(n, k) { return NUM[n] + { n: 'а', g: n === 1 ? 'ы' : 'и', d: 'е', o: n === 1 ? 'ей' : 'ой' }[k]; }
  function w1(s) { return s.split(' ')[0]; }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function cats(n) { return EN[n] + (n === 1 ? ' cat' : ' cats'); }
  function rags(n) { return EN[n] + (n === 1 ? ' rag' : ' rags'); }
  /* где цифра a относительно b, как её видит игрок */
  function side(P, a, b, flip) {
    var dx = a % P.w - b % P.w, dy = (a / P.w | 0) - (b / P.w | 0), t; if (flip) { t = dx; dx = dy; dy = t; }
    return Math.abs(dx) >= Math.abs(dy) ? dx < 0 ? ['левая', 'левой', 'left'] : ['правая', 'правой', 'right'] : dy < 0 ? ['верхняя', 'верхней', 'upper'] : ['нижняя', 'нижней', 'lower'];
  }
  /* подсказка: почему это так. Всё берётся из вывода решателя */
  function why(P, f, flip) {
    var N = f.a >= 0 ? P.num[f.a] : 0, one = f.t.length === 1, k = f.k, all = k === N, A, B, M, a, b;
    if (f.r === 1 && !f.cat) return ['Эта ' + dig(N, 'n') + ' уже видит ' + (N === 1 ? 'своего кота' : GEN[N]) + '. ' + (one ? 'Последняя тряпка рядом с ней пустая.' : 'Остальные тряпки рядом с ней пустые.'),
      'This ' + N + ' already ' + (N === 1 ? 'has its cat' : 'sees ' + cats(N)) + '. The ' + (one ? 'last rag next to it is empty.' : 'other rags around it are empty.')];
    if (f.r === 1 && k === 1) return all ? ['У этой единицы рядом одна тряпка. Кот под ней.', 'This 1 has a single rag next to it. That’s where the cat is.']
      : ['Этой ' + dig(N, 'd') + ' не хватает одного кота, а тряпка рядом осталась одна. Он там.', 'This ' + N + ' is one cat short, and one rag is left beside it. He’s under it.'];
    if (f.r === 1) return [(all ? 'У этой ' + dig(N, 'g') + ' рядом ровно ' + RAG[N] : 'Этой ' + dig(N, 'd') + ' не хватает ' + GEN[k] + ', а тряпок рядом осталось ' + w1(RAG[k])) + (k === 2 ? '. Под обеими коты.' : '. Под каждой кот.'),
      'This ' + N + (all ? ' has exactly ' + rags(N) + ' around it. ' : ' is ' + cats(k) + ' short, and ' + rags(k) + ' are left beside it. ') + (k === 2 ? 'Both have cats.' : 'Each one has a cat.')];
    if (f.r === 2) {
      A = side(P, f.a, f.b, flip); B = side(P, f.b, f.a, flip); M = P.num[f.b]; a = 'the ' + A[2] + ' ' + N; b = 'the ' + B[2] + ' ' + M;
      if (f.cat) return [up(B[1]) + ' ' + dig(M, 'd') + ' не хватает ' + GEN[f.m] + ', а ' + A[1] + ' ' + dig(N, 'd') + ' только ' + w1(GEN[k]) + '. Под общими тряпками больше не спрятать, значит, ' + (one ? 'ещё один тут.' : 'остальные тут.'),
        up(b) + ' is ' + cats(f.m) + ' short, ' + a + ' only ' + EN[k] + '. The rags they share can’t hide more than that, so ' + (one ? 'another one is here.' : 'the others are here.')];
      if (!f.o) return ['Все тряпки ' + B[1] + ' ' + dig(M, 'g') + ' видит и ' + A[0] + ' ' + dig(N, 'n') + ', и не хватает им поровну. ' + (one ? 'Лишняя тряпка ' + A[1] + ' пустая.' : 'Лишние тряпки ' + A[1] + ' пустые.'),
        up(a) + ' sees every rag that ' + b + ' does, and both are ' + cats(k) + ' short. The extra ' + (one ? 'rag is' : 'rags are') + ' empty.'];
      return [up(B[1]) + ' ' + dig(M, 'd') + ' хватит котов, только если ' + (k === 1 ? all ? 'кот' : 'недостающий кот' : k === 2 ? all ? 'оба кота' : 'оба недостающих кота' : all ? 'все коты' : 'все недостающие коты') + ' ' + A[1] + ' ' + dig(N, 'g') + (k === 1 ? ' лежит' : ' лежат') + ' под общими тряпками. ' + (one ? 'Значит, эта пустая.' : 'Значит, эти пустые.'),
        up(b) + ' only gets enough cats if ' + a + ' keeps ' + (k === 1 ? '' : k === 2 ? 'both ' : 'all ') + 'its ' + (all ? '' : 'missing ') + (k === 1 ? 'cat' : 'cats') + ' under the rags they share. So ' + (one ? 'this one is empty.' : 'these are empty.')];
    }
    if (f.a < 0) return f.cat ? ['Тряпок осталось ровно столько, сколько не найдено котов. Под каждой кот.', 'There are exactly as many rags left as missing cats. One under each.'] : ['Все коты уже найдены. Остальные тряпки пустые.', 'Every cat has been found. The rest of the rags are empty.'];
    if (f.cat) return ['Осталось найти ' + GEN[f.m] + ', а рядом с этой ' + dig(N, 'o') + ' только ' + WHO[k] + '. ' + (f.m - k === 1 ? 'Последнему место только тут.' : 'Остальным место только тут.'),
      up(cats(f.m)) + ' are missing and only ' + EN[k] + (k === 1 ? ' is' : ' are') + ' next to this ' + N + '. ' + (f.m - k === 1 ? 'The last one only fits here.' : 'The others only fit here.')];
    return k === 1 ? ['Не найден один кот, и его видит эта ' + dig(N, 'n') + '. Дальние тряпки пустые.', 'One cat is missing and this ' + N + ' sees him. The rags it can’t see are empty.']
      : ['Осталось найти ' + GEN[k] + ', и ' + (k === 2 ? 'обоих' : 'всех') + ' видит эта ' + dig(N, 'n') + '. Дальние тряпки пустые.', up(cats(k)) + ' are missing and this ' + N + ' sees them ' + (k === 2 ? 'both' : 'all') + '. The rags it can’t see are empty.'];
  }
  /* улика словами: какая цифра выдавала разбуженного */
  function clue(P, p, flip) {
    if (!p) return ['Вычислить его отсюда было нельзя, это угадайка. Верный ход на полу был.', 'No way to work him out from there, so that was a guess. A sure move was waiting elsewhere.'];
    var N = p.a >= 0 ? P.num[p.a] : 0, n = p.t, ru = 'Его выдавала ' + dig(N, 'n') + ': ', en = 'The ' + N + ' gave him away: ', A, B;
    if (p.r === 1 && p.hid.length) return [ru + 'разгадай тряпки с точками, и ' + (n === 1 ? 'коту останется одно место.' : 'останется ровно ' + RAG[n] + ' на ' + GEN[n] + '.'), en + 'solve the dotted rags and ' + (n === 1 ? 'there’s one spot left for a cat.' : 'that leaves ' + rags(n) + ' for ' + cats(n) + '.')];
    if (p.r === 1 && p.k === N) return n === 1 ? [ru + 'рядом с ней была одна тряпка.', en + 'it had a single rag beside it.'] : [ru + 'рядом с ней было ровно ' + RAG[n] + '.', en + 'it had exactly ' + rags(n) + ' around it.'];
    if (p.r === 1) return n === 1 ? [ru + 'не хватало одного кота, и тряпка рядом осталась одна.', en + 'one cat short, one rag left beside it.'] : [ru + 'не хватало ' + GEN[n] + ', и тряпок рядом осталось ' + w1(RAG[n]) + '.', en + cats(n) + ' short, ' + rags(n) + ' left beside it.'];
    if (p.r === 2) {
      A = side(P, p.a, p.b, flip); B = side(P, p.b, p.a, flip); ru = B[1] + ' ' + dig(P.num[p.b], 'd'); en = 'the ' + B[2] + ' ' + P.num[p.b]; A = [A[1] + ' ' + dig(N, 'd'), 'the ' + A[2] + ' ' + N];
      return p.hid.length ? ['Разгадай точки и сравни: ' + ru + ' не хватает больше котов, чем ' + A[0] + '. Лишний тут.', 'Solve the dots, then compare: ' + en + ' is missing more cats than ' + A[1] + '. He’s the extra one.']
        : ['Его выдавали две цифры: ' + ru + ' не хватало больше котов, чем ' + A[0] + '. Лишний тут.', 'Two numbers gave him away: ' + en + ' was missing more cats than ' + A[1] + '. He’s the extra one.'];
    }
    return ['Его выдавал счёт: без этой тряпки котам не хватило бы места.', 'The headcount gave him away: without this rag the cats wouldn’t all fit.'];
  }

  var NAMES = [['Крон', 'Cron'], ['Кэш', 'Cache'], ['Демон', 'Daemon'], ['Токен', 'Token'], ['Байт', 'Byte'], ['Пиксель', 'Pixel'], ['Докер', 'Docker'], ['Джейсон', 'Jason'], ['Баш', 'Bash'], ['Рут', 'Root'], ['Патч', 'Patch'], ['Хэш', 'Hash'], ['Вим', 'Vim'], ['Сокет', 'Socket'], ['Буфер', 'Buffer'], ['Коммит', 'Commit']];
  /* что успел разбуженный: «Крон сел на Enter…» */
  var DID = [
    ['прошёл по клавиатуре и написал всем «ъъъъ»', 'walked the keyboard and emailed everyone “;;;;”'],
    ['сел на Enter, и миграция накатилась', 'sat on Enter and ran the migration'],
    ['принял звонок заказчика и молча положил трубку', 'took the client’s call, said nothing and hung up'],
    ['закрыл 14 тикетов как «не воспроизводится»', 'closed 14 tickets as “cannot reproduce”'],
    ['столкнул со стойки кружку и смотрел, как летит', 'pushed a mug off the rack and watched it go'],
    ['одобрил все пулреквесты, включая свой', 'approved every pull request, his own included'],
    ['вытащил один кабель, понюхал и бросил', 'pulled out one cable, sniffed it and dropped it'],
    ['назначил всем встречу на понедельник в 8:00', 'booked everyone a meeting for Monday, 8 AM'],
    ['лёг на Caps Lock И ТАК ВСЁ ОСТАВИЛ', 'lay down on Caps Lock AND LEFT IT LIKE THAT'],
    ['обновил Node на соседней машине', 'updated Node on the machine next door'],
    ['переименовал ветку main в «мяу»', 'renamed the main branch to “meow”'],
    ['отправил в общий чат голосовое на 4 минуты', 'sent the team chat a four-minute voice message'],
    ['написал в логи всё, что думает', 'wrote what he really thinks into the logs'],
    ['нажал «напомнить завтра» на сертификате', 'told the expiring certificate “remind me tomorrow”']
  ];
  var FALL = [
    ['лёг на кнопку питания, потому что она тёплая', 'lay down on the power button because it’s warm'],
    ['зацепил кабель с биркой «не трогать»', 'hooked the cable tagged “do not touch”'],
    ['набрал лапами rm -rf без единой опечатки', 'typed rm -rf with his paws and not one typo'],
    ['выкатил свою ветку в прод и пошёл есть', 'shipped his branch to prod and went off to eat'],
    ['выдернул сервер, чтобы включить чайник', 'unplugged the server to plug in the kettle'],
    ['перепутал prod-1 и prod-l и выключил оба', 'mixed up prod-1 and prod-l and shut down both']
  ];
  var COATS = ['ginger', 'black', 'white', 'british', 'tabby', 'siam', 'tux', 'calico'];

  /* ---------- картинки. Плитка 100×100 ---------- */
  function svg(cls, s, box) { return '<svg class="' + cls + '" viewBox="' + (box || '0 0 100 100') + '" aria-hidden="true">' + s + '</svg>'; }
  /* ---------- коты под тряпками. Плитка 100×100, голова та же, что у кота на мониторе, только линии толще ---------- */
  var CLOTH = [['#5566a8', '#43518a'], ['#6a5a9c', '#54467f'], ['#46799a', '#36617c'], ['#77588a', '#5f456f']];
  function ln(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function sh(d, f, w) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 5) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function el(x, y, a, b, f, r, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (r ? ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"' : '') + (w ? ' stroke="' + INK + '" stroke-width="' + w + '"' : '') + '/>'; }
  function tube(d, c, w) { return ln(d, INK, w + 9) + ln(d, c, w); }
  function mug(k, eyes, x, y, s, r, acc) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (r || 0) + ') scale(' + s + ')">' + Cat.face(k, eyes, acc).replace(/<path d="M-46 24l[^>]*>/, '')
      .replace(/stroke-width="([\d.]+)"/g, function (m, w) { return 'stroke-width="' + (w > 6 ? w : (w * (w < 5 ? .8 : 1) / s).toFixed(1)) + '"'; }) + '</g>';
  }
  /* окрас: b спина, y живот, t хвост, p лапы */
  function pal(k) { var c = Cat.COATS[k], q = c.kind; return { k: k, b: c.base, d: c.dark, y: c.belly, t: q === 'point' || q === 'patch' ? c.dark : c.base, p: q === 'tux' || q === 'tabby' ? c.belly : q === 'point' ? c.dark : c.base, s: q === 'tabby', q: q === 'patch', z: c.spot, l: c.line || INK }; }
  /* тело: контур, полоски для полосатых, пятна для трёхцветной */
  function body(c, d, st, sp) { return sh(d, c.b) + (c.s ? ln(st, c.d, 6) : '') + (c.q && sp ? el(sp[0], sp[1], sp[2], sp[3], c.d) + (sp[4] ? el(sp[4], sp[5], sp[6], sp[7], c.z) : '') + ln(d, INK, 5) : ''); }
  function paw(c, x, y, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (r || 0) + ')"><ellipse rx="9" ry="7" fill="' + c.p + '" stroke="' + INK + '" stroke-width="4.5"/></g>'; }
  var LOAF = 'M12 87Q4 52 28 42Q50 34 72 42Q96 52 88 87Q50 94 12 87Z';
  var POSE = [
    [['Рекурсия', 'Recursion'], function (c) { return body(c, 'M52 12C77 12 92 32 92 54S74 92 49 92S8 76 8 53S28 12 52 12Z', 'M39 17l4 13M55 14v14M71 19l-6 13M84 33l-11 8', [68, 28, 15, 11, 22, 38, 8, 11]) + tube('M88 60Q86 85 58 87Q42 88 32 82', c.t, 12) + mug(c.k, 'closed', 37, 58, .43, -12); }],
    [['Монолит', 'Monolith'], function (c) { return body(c, LOAF, 'M17 58l12 4M14 71l13 2M83 58l-12 4M86 71l-13 2', [80, 62, 9, 14, 18, 70, 7, 11]) + ln('M41 86q9 5 18 0', c.l, 4) + mug(c.k, 'closed', 50, 42, .5); }],
    [['Открытый код', 'Open source'], function (c) { return tube('M56 90Q70 102 84 90', c.t, 10) + tube('M36 46L15 40', c.b, 11) + tube('M64 46L85 40', c.b, 11) + paw(c, 12, 39, -10) + paw(c, 88, 39, 10) + body(c, 'M50 32Q80 36 77 66Q74 93 50 93T23 66Q20 36 50 32Z', 'M26 60l8 2M27 72l9 1M74 60l-8 2M73 72l-9 1', [30, 72, 8, 12]) + el(50, 66, 15, 19, c.y) + tube('M34 84L20 80', c.b, 11) + tube('M66 84L80 80', c.b, 11) + paw(c, 18, 79, 30) + paw(c, 82, 79, -30) + mug(c.k, 'closed', 50, 26, .43, 180); }],
    [['Long polling', 'Long polling'], function (c) { return '<g transform="rotate(-36 50 50)">' + tube('M92 48Q106 46 108 32', c.t, 10) + tube('M84 58L112 62', c.b, 10) + tube('M18 60L-10 64', c.b, 10) + paw(c, 114, 62) + paw(c, -12, 64) + sh('M4 52Q4 34 24 34H82Q100 34 100 52T82 70H24Q4 70 4 52Z', c.b) + (c.s ? ln('M42 38v12M56 37v12M70 37v12M84 38v12', c.d, 6) : '') + (c.q ? el(60, 46, 12, 9, c.d) + el(84, 54, 8, 8, c.z) : '') + mug(c.k, 'closed', 16, 44, .42, 16) + '</g>'; }],
    [['Бэкенд', 'Backend'], function (c) { return sh('M27 30L29 9L46 22ZM73 30L71 9L54 22Z', c.k === 'siam' ? c.d : c.b) + body(c, 'M50 17C79 17 91 46 89 68Q87 92 50 92T11 68C9 46 21 17 50 17Z', 'M34 24l4 13M66 24l-4 13', [27, 44, 10, 14, 76, 56, 8, 12]) + tube('M50 58Q46 36 62 28T78 6', c.t, 12) + ln('M50 67v13M44 70l12 7M56 70l-12 7', '#d9707a', 4) + el(25, 87, 14, 9, c.p, 0, 4.5) + el(75, 87, 14, 9, c.p, 0, 4.5) + '<g fill="#f0a59c">' + [25, 75].map(function (x) { return '<circle cx="' + x + '" cy="89" r="4"/><circle cx="' + (x - 7) + '" cy="85" r="2"/><circle cx="' + x + '" cy="82.500" r="2"/><circle cx="' + (x + 7) + '" cy="85" r="2"/>'; }).join('') + '</g>'; }],
    [['Headless', 'Headless'], function (c) { return tube('M84 72Q100 66 94 44', c.t, 12) + body(c, 'M18 86Q12 44 48 36Q84 30 91 64Q94 84 84 87Q50 93 18 86Z', 'M58 36l2 13M71 38l-2 13M83 48l-7 10', [72, 52, 12, 12, 62, 80, 9, 6]) + paw(c, 66, 88) + paw(c, 84, 87) + '<g transform="rotate(-16 28 54)">' + sh('M2 30Q16 25 30 28T56 28Q59 42 56 54T57 82Q42 85 28 82T2 82Q-1 68 2 56T2 30Z', CLOTH[0][0]) + ln('M16 32V78M30 31V80M44 32V78', CLOTH[0][1], 5) + '</g>'; }],
    [['Конфликт слияния', 'Merge conflict'], function (c) { return tube('M82 84Q102 82 97 62', c.t, 10) + tube('M76 30Q20 16 22 52T76 82', c.b, 30) + (c.s ? ln('M12 38l13 6M8 54l14 0M13 70l12 -6M34 16l5 13', c.d, 6) : '') + (c.q ? el(20, 58, 10, 13, c.d) + el(52, 82, 12, 9, c.z) : '') + paw(c, 78, 95, 10) + paw(c, 56, 66, -20) + mug(c.k, 'closed', 73, 32, .42, 12); }],
    [['На созвоне', 'On a call'], function (c) { return tube('M74 84Q94 90 96 74', c.t, 10) + body(c, 'M23 93Q14 64 34 46H66Q86 64 77 93Z', 'M22 66l11 3M21 78l12 1M78 66l-11 3M79 78l-12 1', [72, 70, 9, 13]) + el(50, 72, 11, 14, c.y) + paw(c, 38, 92) + paw(c, 62, 92) + mug(c.k, 'closed', 50, 40, .47, 13, 'phones'); }],
    [['Контейнер', 'Container'], function (c) { return mug(c.k, 'closed', 50, 38, .5, -4) + sh('M11 55L1 70L14 73ZM89 55L99 70L86 73Z', '#b98146') + sh('M11 55H89L83 94H17Z', '#d3a066') + '<path d="M41 57h18v13q-9 -5 -18 0z" fill="#e8cb98"/>' + ln('M27 82h20M27 89h12', '#8f5729', 4) + paw(c, 28, 55) + paw(c, 72, 55); }],
    [['Завис', 'Hung'], function (c) { return sh('M-3 46H103V60H-3Z', '#ffd12e') + tube('M82 46Q98 52 92 78', c.t, 10) + tube('M46 52V80', c.b, 10) + tube('M60 52V84', c.b, 10) + tube('M76 52V78', c.b, 10) + paw(c, 46, 84) + paw(c, 60, 88) + paw(c, 76, 82) + body(c, 'M22 56Q18 24 54 24T88 56Q56 66 22 56Z', 'M50 26l1 12M64 27l-2 12M77 34l-6 10', [68, 40, 12, 9, 42, 36, 8, 7]) + mug(c.k, 'closed', 24, 56, .42, -10); }],
    [['Слушает порт', 'Listening on a port'], function (c) { return tube('M88 82Q102 62 88 48', c.t, 11) + body(c, 'M6 88Q4 58 34 52H74Q96 58 94 88Q50 94 6 88Z', 'M62 54l1 12M75 56l-2 12M87 64l-7 9', [76, 68, 12, 11, 22, 78, 9, 7]) + paw(c, 24, 90) + paw(c, 46, 90) + '<g>' + mug(c.k, 'closed', 40, 46, .5, 8) + '<g transform="translate(40 46) rotate(8) scale(.5)"><ellipse cx="25" cy="3" rx="17" ry="17" fill="' + Cat.COATS[c.k].eye + '" stroke="' + INK + '" stroke-width="8"/><ellipse cx="25" cy="3" rx="5" ry="11" fill="' + INK + '"/></g></g>'; }],
    [['Онлайн', 'Online'], function (c) { return tube('M-2 26Q30 6 58 26T102 22', '#3f82e6', 5) + tube('M4 96Q-2 70 26 74T60 92T102 84', '#e4502f', 5) + tube('M88 62Q102 58 98 42', c.t, 10) + body(c, 'M10 62Q10 38 48 35T92 60Q92 84 50 86T10 62Z', 'M56 37l1 13M70 40l-2 13M83 48l-6 10', [70, 52, 12, 10, 58, 76, 9, 6]) + paw(c, 62, 86) + mug(c.k, 'closed', 32, 54, .44, -10) + tube('M52 34Q44 58 70 64T84 100', '#ffd12e', 5) + sh('M42 18h16v18H42Z', '#cfd6da', 4.5) + ln('M47 20v6M53 20v6', '#b98f24', 3); }],
    [['Инкогнито', 'Incognito'], function (c) { return body(c, 'M10 94Q8 62 50 60T90 94Z', 'M20 76l9 5M80 76l-9 5', [78, 82, 8, 8]) + mug(c.k, 'closed', 50, 44, .64) + tube('M22 88Q18 64 34 52', c.b, 12) + tube('M78 88Q82 64 66 52', c.b, 12) + '<g transform="translate(35 47) rotate(32)">' + el(0, 0, 14, 10, c.p, 0, 4.5) + ln('M6 -4h5M7 3h5', c.p === c.b ? c.l : INK, 3) + '</g><g transform="translate(65 47) rotate(-32)">' + el(0, 0, 14, 10, c.p, 0, 4.5) + ln('M-6 -4h-5M-7 3h-5', c.p === c.b ? c.l : INK, 3) + '</g>'; }],
    [['Утечка памяти', 'Memory leak'], function (c) { return body(c, 'M8 50Q8 24 50 24T92 50V74Q92 82 85 82T78 74V68Q74 63 70 68V90Q70 98 62 98T54 90V72Q49 67 44 72V80Q44 87 37 87T30 80V70Q26 65 22 70V72Q22 79 15 79T8 71Z', 'M78 34l-6 11M64 27l-3 12M88 48l-11 4', [76, 46, 10, 11, 36, 72, 6, 9]) + mug(c.k, 'closed', 42, 44, .5, 6) + '<path d="M85 89q-5 8 0 10t0 -10z" fill="' + c.b + '" stroke="' + INK + '" stroke-width="3.500"/>'; }],
    [['Упал при старте', 'Crashed on startup'], function (c) { return tube('M80 30Q78 10 94 5', c.t, 11) + tube('M84 60V88', c.b, 13) + paw(c, 82, 92) + body(c, 'M10 88Q16 62 38 54Q50 24 76 24Q97 30 92 58Q88 76 68 74Q48 76 36 90Z', 'M56 32l5 12M69 26l1 12M83 31l-6 10', [76, 46, 11, 11, 46, 62, 8, 8]) + tube('M66 70V88', c.b, 13) + paw(c, 63, 92) + mug(c.k, 'closed', 25, 74, .44, -152); }],
    [['С уточкой', 'Rubber ducking'], function (c) { return tube('M88 76Q104 70 97 52', c.t, 10) + body(c, 'M14 88Q2 56 34 44Q72 32 90 60Q98 84 82 89Q46 95 14 88Z', 'M56 42l2 12M70 44l-2 12M83 54l-7 9', [74, 54, 11, 9, 20, 78, 8, 8]) + mug(c.k, 'closed', 33, 47, .46, -14) + '<g transform="translate(38 50) scale(.48)"><path d="M14 56Q8 40 22 42Q34 50 44 44Q36 34 38 24Q42 6 60 8Q80 10 78 30Q76 40 70 44Q92 50 88 66Q84 84 50 84Q18 84 14 56Z" fill="#ffd12e" stroke="' + INK + '" stroke-width="9.500" stroke-linejoin="round"/><path d="M76 24q18 -2 18 6q-4 8 -18 6z" fill="#f08a24" stroke="' + INK + '" stroke-width="8" stroke-linejoin="round"/><circle cx="62" cy="24" r="6" fill="' + INK + '"/></g>' + tube('M28 80Q42 90 58 82', c.b, 10); }]
  ];
  function pose(q) { return svg('mn-k', POSE[q.s][1](pal(q.c))); }
  function face(coat, eyes) { return svg('mn-k', Cat.face(coat, eyes), '-86 -92 172 172'); }
  function tone(coat) { var c = Cat.COATS[coat]; return c.kind === 'point' || c.kind === 'patch' ? c.dark : c.base; }
  /* тряпка: соседние всегда разного цвета. ears — под ней кто-то с ушами */
  function cloth(i, ears) {
    var q = CLOTH[(i % 7 + (i / 7 | 0) * 2) % 4], z = i * 2654435761 % 4294967296 / 4294967296, v = z * 4 | 0;
    if (ears) return sh('M10 26Q10 8 18 -3Q30 3 38 13Q50 10 62 13Q70 3 82 -3Q90 8 90 26Q95 40 92 54T93 92Q70 95 50 92T8 92Q5 70 8 54Q6 40 10 26Z', q[0]) + ln('M25 32Q27 20 22 13M75 32Q73 20 78 13M30 66Q50 76 70 66', q[1], 5);
    return '<g transform="rotate(' + (z * 61 % 1 * 4 | 0) * 90 + ' 50 50)">' + sh('M9 10Q28 5 50 8T92 8Q95 30 92 50T93 92Q70 95 50 92T8 92Q5 70 8 50T9 10Z', q[0]) +
      (v === 0 ? ln('M24 30Q38 42 32 66M66 24Q60 46 74 62', q[1], 5) : v === 1 ? ln('M30 12V88M50 11V90M70 12V88', q[1], 6) : v === 2 ? ln('M12 36H88M12 64H88M36 12V88M64 12V88', q[1], 5) : ln('M30 30h.1M50 50h.1M70 30h.1M30 70h.1M70 70h.1', q[1], 13)) + '</g>';
  }
  function rag(i, ears) { return svg('mn-r', cloth(i, ears)); }
  function plate(s) { return svg('mn-s', sh('M24 16H76L90 86H10Z', '#ffd12e', 6) + '<text x="50" y="66" text-anchor="middle" font-size="37" font-weight="700" fill="' + INK + '">' + s + '</text>'); }
  /* хвост: 0 вправо, 1 влево, 2 вверх, 3 вниз. Заходит на соседнюю плитку, но не на цифру */
  function tailSvg(coat, d) { var p = ['M66 72Q92 84 104 70T114 46', 'M34 72Q8 84 -4 70T-14 46', 'M72 34Q90 12 84 -2T90 -20', 'M72 66Q90 88 84 102T90 118'][d]; return svg('mn-t', ln(p, INK, 20) + ln(p, tone(coat), 10)); }
  function mat() { return svg('mn-m', sh('M12 24H88V76H12Z', '#c17f45') + ln('M22 34H78M22 66H78', '#8f5729', 5) + '<g fill="' + INK + '"><ellipse cx="38" cy="54" rx="7" ry="6"/><circle cx="29" cy="45" r="3.4"/><circle cx="35" cy="41" r="3.4"/><circle cx="42" cy="41" r="3.4"/><circle cx="48" cy="45" r="3.4"/></g>'); }
  function glint() { return svg('mn-e', '<g fill="#fcfc54"><ellipse cx="32" cy="50" rx="15" ry="12"/><ellipse cx="68" cy="50" rx="15" ry="12"/></g><g fill="' + INK + '"><ellipse cx="32" cy="50" rx="4" ry="10"/><ellipse cx="68" cy="50" rx="4" ry="10"/></g>'); }
  /* под цифрой столько же спящих голов: число видно и без цвета */
  function pips(n) {
    for (var s = '', e = '', i = 0, x; i < n; i++) { x = i * 12 + 1; s += 'M' + x + ' 0l2.6 2.6h4.8l2.6-2.6v6.4q-5 5.4-10 0z'; e += 'M' + (x + 2) + ' 5.2h2M' + (x + 6) + ' 5.2h2'; }
    return '<svg class="mn-p" viewBox="0 0 ' + n * 12 + ' 10" style="--n:' + n + '" aria-hidden="true"><path d="' + s + '"/><path d="' + e + '" stroke="#dfe6ea" stroke-width="1.3"/></svg>';
  }
  function clock(s) { var m = s / 60 | 0; return (m > 59 ? (m / 60 | 0) + ':' + ('0' + m % 60).slice(-2) : m) + ':' + ('0' + s % 60).slice(-2); }
  /* кусок пола 5×5, каким игрок видел его перед ошибкой: рамка на цифре, которая выдавала кота */
  function map(P, q, w) {
    var p = w.p, f = q.f, list = [w.i], s = '', x, y, i, c, b;
    if (p && p.r < 3) { list.push(p.a); if (p.r === 2) list.push(p.b); }
    b = [0, 1].map(function (a) {
      var t = list.map(function (i) { return (a ? !f : f) ? i / P.w | 0 : i % P.w; }), m = (a ? !f : f) ? P.h : P.w;
      return Math.max(0, Math.min(m - 5, Math.round((Math.min.apply(0, t) + Math.max.apply(0, t)) / 2) - 2));
    });
    for (y = 0; y < 5; y++) for (x = 0; x < 5; x++) {
      i = f ? (b[0] + x) * P.w + b[1] + y : (b[1] + y) * P.w + b[0] + x; c = i === w.i ? 'c' : w.v.charAt(i);
      s += '<i class="mn-' + (c === 'c' ? 'cat' : c === '2' ? 'n' + P.num[i] : c === '1' ? 'kin' : 'rag') + (p && (i === p.a || i === p.b) ? ' mn-dig' : '') + (p && p.hid.indexOf(i) >= 0 ? ' mn-dot' : '') + '">' +
        (c === 'c' ? face(w.c, 'wide') : c === '2' ? P.num[i] || '' : c === '0' ? rag(i) : i === q.tail ? rag(i, 1) : pose(q.all.filter(function (z) { return z.i === i; })[0])) + '</i>';
    }
    return '<span class="mn-map" aria-hidden="true">' + s + '</span>';
  }

  Play.add({
    id: 'mines', name: ['Не разбуди кота', 'Let Sleeping Cats Lie'], about: ['Подними тряпки с пола. Под некоторыми спят коты.', 'Lift the rags off the floor. Some have cats under them.'], pose: 'sleep',
    rules: [
      ['Подними все пустые тряпки. Под остальными спят.', 'Lift every empty rag. Leave the rest alone.'],
      ['Цифра: сколько котов спит под восемью тряпками вокруг.', 'Numbers count cats under the eight rags around them.'],
      ['Трое встанут, прод ляжет. Нашёл кота, ставь табличку.', 'Three cats up, prod down. Found one? Leave a sign.']
    ],
    ranks: [[0, ['Пылесос', 'Vacuum cleaner']], [3, ['Тапки', 'Flip-flops']], [6, ['Шерстяные носки', 'Wool socks']], [10, ['Кот', 'Cat']]],
    cover: function () {
      var bits = { 1: [24, 56, 120, 24, 24, 24, 24, 24, 24, 126], 2: [124, 198, 6, 12, 24, 48, 96, 192, 198, 254] }, ink = { 1: '#1535c4', 2: '#0a6e34' }, s = '<path d="M0 0h240v150H0z" fill="#1a1f45"/>', t = 'M150 106Q172 124 186 108T212 106';
      function px(n) { var p = ''; bits[n].forEach(function (r, j) { for (var b = 0; b < 8; b++) if (r & 128 >> b) p += 'M' + (26 + b * 6) + ' ' + (20 + j * 6) + 'h6v6h-6z'; }); return '<path d="' + p + '" fill="' + ink[n] + '"/>'; }
      ['r112r', 'r1c2s', 'r112r'].forEach(function (r, y) {
        for (var x = 0, c; x < 5; x++) { c = r.charAt(x); s += '<g transform="translate(' + (x * 50 - 5) + ' ' + y * 50 + ') scale(.5)">' + (c === 'r' || c === 's' ? cloth(y * 7 + x) + (c === 's' ? sh('M24 16H76L90 86H10Z', '#ffd12e', 6) + ln('M37 38H62L38 66H64', INK, 8) : '') : '<path d="M1 1h98v98H1z" fill="#dfe6ea"/>' + (+c ? px(+c) : '')) + '</g>'; }
      });
      return '<svg class="mn-cover" viewBox="0 0 240 150" aria-hidden="true">' + s + ln(t, INK, 16) + ln(t, tone('ginger'), 9) + '<g transform="translate(120 86) scale(.47)">' + Cat.face('ginger', 'closed') +
        sh('M-92 66Q-100 10 -84 -30Q-82 -76 -62 -104Q-40 -92 -22 -70Q0 -76 22 -70Q40 -92 62 -104Q82 -76 84 -30Q100 10 92 66Q70 72 62 56Q74 20 52 -12Q28 -36 0 -34Q-28 -36 -52 -12Q-74 20 -62 56Q-70 72 -92 66Z', CLOTH[0][0], 9) + ln('M-58 -34Q-52 -56 -60 -72M58 -34Q52 -56 60 -72M-78 40Q-84 20 -76 0M78 40Q84 20 76 0', CLOTH[0][1], 7) + '</g></svg>';
    },
    plan: plan, lab: { make: make, area: area, solve: solve, facts: facts, chain: chain, proof: proof, why: why, clue: clue, names: NAMES, did: DID, fall: FALL, pose: pose, poses: POSE.length },
    start: function (api) {
      var z = api.training ? [7, 8, 9 + api.rnd(3), 1 + api.rnd(4)] : plan(api.day), P = make(api.rnd, z[0], z[1], z[2], z[3]), A = P.A, n = P.n;
      var calm = api.reduced, box = api.box, touch = matchMedia('(hover: none)').matches, flip = null, C = 0, dead = false, skip = null, cur = P.at, g = null, cell = [], bare = {}, who = {}, spots = [], tip = null, said = null, lit = null;
      function deal(a) { return D.shuffle(a.slice(), api.rnd); }
      var nm = deal(NAMES), ct = deal(COATS), ps = deal(POSE.map(function (x, i) { return i; })), dd = deal(DID), fl = FALL[api.rnd(FALL.length)];
      P.cat.forEach(function (c, i) { if (c) { who[i] = { n: nm[spots.length], c: ct[spots.length % ct.length], s: ps[spots.length] }; spots.push(i); } });
      /* o открытые, s таблички, w разбуженные, h подсказка (1 на экране, 2 прочитана), x на экране улика, q про табличку уже сказали */
      var S = api.saved && api.saved.k === P.key ? api.saved : { k: P.key, o: '', s: [], w: [], h: 0, t: 0, m: 0, go: 0, q: 0, x: 0 };
      var see = P.num.map(function (x, i) { return S.o.charAt(i) === '1' ? 1 : 0; }), sign = P.num.map(function (x, i) { return S.s.indexOf(i) >= 0 ? 1 : 0; });
      function T(q) { return q[D.lang() === 'ru' ? 0 : 1]; }
      function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
      function left() { return n - P.total - sum(see); }
      function woke(i) { return S.w.some(function (q) { return q.i === i; }); }
      function sure(i) { return i === P.tail || woke(i); }
      function pos(i) { var x = i % P.w, y = i / P.w | 0; return flip ? [y, x] : [x, y]; }
      function at(x, y) { var c = flip ? P.h : P.w, r = flip ? P.w : P.h; return x < 0 || y < 0 || x >= c || y >= r ? -1 : flip ? x * P.w + y : y * P.w + x; }
      function keep() { S.o = see.join(''); S.s = sign.reduce(function (a, v, i) { if (v) a.push(i); return a; }, []); api.save(S); }

      box.innerHTML = '<div class="mn-wrap"><div class="mn-room"><span class="mn-rack" aria-hidden="true"></span><div class="mn-floor" role="grid"></div><span class="mn-rack" aria-hidden="true"></span></div><div class="mn-side"><p class="mn-msg" role="status"></p><p class="mn-help"></p></div></div>';
      var wrap = box.firstChild, room = wrap.firstChild, floor = room.children[1], msg = box.querySelector('.mn-msg'), help = box.querySelector('.mn-help');

      /* ---------- рисуем ---------- */
      function label(i) {
        var p = pos(i), s = T(['ряд ', 'row ']) + (p[1] + 1) + T([', место ', ', tile ']) + (p[0] + 1) + ': ';
        return s + (see[i] ? P.num[i] ? P.num[i] : T(['пусто', 'empty']) : i === P.tail ? T(['кот, торчит хвост', 'cat, his tail is showing']) : woke(i) ? T(['разбуженный кот', 'a cat you woke']) : sign[i] ? T(['табличка «спит»', 'sign']) : !S.go && i === P.at ? T(['коврик, начинать отсюда', 'doormat, start here']) : T(['тряпка', 'rag']));
      }
      function paint(i) {
        var e = cell[i], w = woke(i) || bare[i], c = 'mn-c' + (see[i] ? ' mn-on mn-n' + P.num[i] : '') + (w ? ' mn-up' : '') + (sign[i] ? ' mn-sg' : '') + (i === P.tail ? ' mn-tl' : '') + (!S.go && i === P.at ? ' mn-go' : '');
        if (e.dataset.c !== c) { e.dataset.c = c; e.className = c; e.firstChild.innerHTML = see[i] ? P.num[i] ? '<b>' + P.num[i] + '</b>' + pips(P.num[i]) : i === P.at ? mat() : '' : w ? pose(who[i]) : ''; }
        e.setAttribute('aria-label', label(i)); e.tabIndex = i === cur ? 0 : -1;
      }
      /* хвост торчит на ту плитку, которую откроет первый шаг */
      function way() { var p = pos(P.tail), r = 0; [[1, 0], [-1, 0], [0, -1], [0, 1]].some(function (d, j) { var i = at(p[0] + d[0], p[1] + d[1]); if (i >= 0 && P.wave.indexOf(i) >= 0) { r = j; return true; } return false; }); return r; }
      function build() {
        var c = flip ? P.h : P.w, r = flip ? P.w : P.h, s = '', x, y, i;
        for (y = 0; y < r; y++) { s += '<div role="row">'; for (x = 0; x < c; x++) { i = at(x, y); s += '<div class="mn-c" role="gridcell" data-i="' + i + '"><i class="mn-f"></i>' + (i === P.tail ? tailSvg(who[i].c, way()) : '') + (i === P.at ? mat() : rag(i, i === P.tail)) + plate(T(['спит', 'zzz'])) + '</div>'; } s += '</div>'; }
        floor.innerHTML = s; floor.style.setProperty('--w', c); [].forEach.call(floor.querySelectorAll('.mn-c'), function (e) { cell[+e.dataset.i] = e; });
        for (s = '', i = 0; i < r * 2; i++) s += '<i style="--d:-' + (i * 13 % 29) / 10 + 's"></i>'; room.firstChild.innerHTML = s; room.lastChild.innerHTML = s;
        for (i = 0; i < n; i++) paint(i); hud(); glow(); talk();
      }
      function fit(w, h) {
        var wide = dead ? flip : w > h * 1.25 && w > 420, c = wide ? P.h : P.w, r = wide ? P.w : P.h;
        C = Math.max(16, Math.min(72, (wide ? Math.min((h - 7) / r, (w - 330) / c) : Math.min((w - 22) / c, (h - 75) / r)) | 0));
        wrap.className = 'mn-wrap' + (wide ? ' mn-wide' : h - r * C > 180 ? ' mn-roomy' : '') + (C > 49 ? ' mn-big' : C < 22 ? ' mn-tiny mn-mini' : C < 32 ? ' mn-tiny' : '') + (S.m ? ' mn-sign' : '');
        wrap.style.setProperty('--c', C + 'px'); wrap.style.setProperty('--k', (wide ? 14 : Math.min(14, (w - c * C) / 2 - 1 | 0)) + 'px');
        if (wide !== flip) { flip = wide; build(); } else talk();
      }
      function hud() {
        var l = 3 - S.w.length; room.dataset.w = S.w.length;
        api.hud(T(['Котов не найдено: ', 'Cats to find: ']) + (dead && S.w.length < 3 ? 0 : Math.max(0, P.total - 1 - S.w.length - sum(sign))), T(['Прод ', 'Prod ']) + '♥♥♥'.slice(0, l) + '···'.slice(0, 3 - l));
      }
      function words() {
        help.textContent = T(touch ? ['Касание поднимает тряпку, долгое ставит табличку. Касание цифры поднимает остальные вокруг неё, если все её коты найдены.', 'Tap lifts a rag, a long press leaves a sign. Tap a number whose cats are all found to lift the rest around it.']
          : ['Левая кнопка поднимает тряпку, правая ставит табличку. Щелчок по цифре поднимает остальные вокруг неё, если все её коты найдены. С клавиатуры: стрелки, Enter и F.', 'Left-click lifts a rag, right-click leaves a sign. Click a number whose cats are all found to lift the rest around it. Keyboard: arrows, Enter and F.']);
        floor.setAttribute('aria-label', T(['Пол серверной', 'Server room floor'])); bar();
      }
      function bar() { api.bar([['M', T(['Табличка', 'Sign']), mode], ['H', S.h ? T(['Подсказки нет', 'No hints']) : T(['Подсказка −1', 'Hint −1']), hint]]); }
      function mode() {
        if (dead) return; S.m = S.m ? 0 : 1; S.q = 1; wrap.classList.toggle('mn-sign', !!S.m); bar(); api.sfx.tick(); clean(); keep();
        tell(S.m ? ['Теперь ставим таблички. Нажми ещё раз, чтобы снова поднимать тряпки.', 'Now leaving signs. Press again to go back to lifting rags.'] : ['Теперь поднимаем тряпки.', 'Now lifting rags.']);
      }

      /* ---------- слова под полом. Пара строк или функция: язык и поворот меняются на ходу ---------- */
      function tell(q, cls, more) { said = q ? [q, cls || '', more] : null; talk(); }
      function talk() {
        var q = said || [S.go ? ['Пустых тряпок осталось: ' + left(), 'Empty rags left: ' + left()] : ['', ''], 'idle'], b;
        function s(x) { return T(typeof x === 'function' ? x() : x); }
        msg.className = 'mn-msg' + (q[1] ? ' mn-' + q[1] : ''); msg.textContent = s(q[0]);
        if (q[2]) { b = document.createElement('b'); b.textContent = ' ' + s(q[2]); msg.appendChild(b); }
        // не влезает: сначала прячем памятку, потом мельчим
        function over() { var e = msg.parentNode; return msg.scrollHeight > msg.clientHeight + 1 || e.scrollHeight > e.clientHeight + 1; }
        help.style.display = ''; if (over()) help.style.display = 'none'; if (over()) msg.classList.add('mn-small');
      }
      /* подсветка: [[плитки], класс] */
      function light(q) { lit = q; glow(); }
      function glow() {
        floor.classList.toggle('mn-dim', !!lit); cell.forEach(function (e) { e.classList.remove('mn-hot', 'mn-aim', 'mn-dig', 'mn-dig2', 'mn-kin', 'mn-dot'); });
        (lit || []).forEach(function (q) { q[0].forEach(function (i) { if (i >= 0) cell[i].classList.add('mn-hot', 'mn-' + q[1]); }); });
      }
      function clean() { if (tip && S.h === 1) S.h = 2; tip = null; S.x = 0; light(null); }
      function show(f) {
        tip = f; light([[[f.a], 'dig'], [f.r === 2 ? [f.b] : [], 'dig2'], [f.t, 'aim'], [f.a >= 0 && f.r === 1 ? A.nb[f.a].filter(function (j) { return f.known[j] === 1; }) : [], 'kin']]);
        tell(function () { return why(P, f, flip).map(function (s, i) { return (f.wrong ? ['Табличка тут лишняя. ', 'That sign is wrong. '][i] : '') + s; }); }, 'hint');
      }
      function blame(q) {
        var j = S.w.indexOf(q), p = q.p; S.x = 1; light([[[q.i], 'aim']].concat(p ? [[[p.a], 'dig'], [p.r === 2 ? [p.b] : [], 'dig2'], [p.hid, 'dot']] : [])); accuse(q, j > 1 ? fl : dd[j]);
      }
      function accuse(q, d) { var w = who[q.i].n; tell([w[0] + ' ' + d[0] + '.', w[1] + ' ' + d[1] + '.'], 'bad', function () { return clue(P, q.p, flip); }); }
      function base() { return see.map(function (v, i) { return v ? 2 : sure(i) ? 1 : 0; }); }
      /* ближайший вывод, которого игрок ещё не сделал. Табличкам верим, только если они доказуемы */
      function advise() {
        var know = base(), all = chain(P, see, know).know, lvl, f = [], q;
        know = know.map(function (v, i) { return v || (sign[i] && all[i] === 1 ? 1 : 0); });
        for (lvl = 1; lvl < 4 && !f.length; lvl++) f = facts(P, see, know, lvl);
        f.sort(function (a, b) { return a.cat - b.cat || P.num[a.a] - P.num[b.a] || b.t.length - a.t.length; });
        q = f.filter(function (x) { return !x.cat && x.t.some(function (j) { return sign[j]; }); })[0];
        if (q) { q.wrong = 1; q.t = q.t.filter(function (j) { return sign[j]; }); } else q = f[0];
        q.known = know; return q;
      }
      function hint() {
        if (dead) return; if (!S.go) return tell(['Начни с коврика. Там точно никого.', 'Start at the doormat. Nobody there.']);
        if (S.h) { if (!tip) tell(['Подсказка одна на игру, и она уже потрачена.', 'One hint per game, and it’s gone.']); return; }
        clean(); S.h = 1; show(advise()); api.sfx.good(); keep();
      }

      /* ---------- ход ---------- */
      function reveal(list, from) {
        var o = pos(from);
        list.forEach(function (i) { var p = pos(i); see[i] = 1; sign[i] = 0; cell[i].style.setProperty('--d', calm ? 0 : Math.round(Math.hypot(p[0] - o[0], p[1] - o[1]) * 45)); paint(i); });
      }
      function enter() {
        S.go = 1; reveal(P.wave, P.at); paint(P.at); api.sfx.drop(); api.buzz(10); keep(); hud();
        tell(['Торчит хвост, значит, там кот. Единицы рядом его посчитали, и другие тряпки возле них пустые.', 'That tail is a cat. The 1s beside it have counted him, so their other rags are empty.']);
      }
      function lift(list) {
        clean(); var had = base(), bad = list.filter(function (i) { return P.cat[i]; }), ok = {}, open;
        list.forEach(function (i) { if (!P.cat[i]) flood(A, P.num, i, 1e9).forEach(function (j) { if (!see[j]) ok[j] = 1; }); });
        open = Object.keys(ok).map(Number); if (open.length) { reveal(open, list[0]); api.sfx.move(); if (open.length > 3) api.sfx.drop(); api.buzz(8); }
        if (bad.length) wake(bad[0], had);
        else if (!S.q) { S.q = 1; tell(touch ? ['Знаешь, где кот? Задержи палец на тряпке, встанет табличка.', 'Know where a cat is? Hold the rag to leave a sign.'] : ['Знаешь, где кот? Правая кнопка мыши ставит табличку.', 'Know where a cat is? Right-click the rag to leave a sign.']); }
        else tell(null);
        keep(); hud(); if (!dead && !left()) finale(true);
      }
      function wake(i, know) {
        var q = { i: i, p: proof(P, i, know), v: know.join('') }, e = cell[i], r = e.getBoundingClientRect(); S.w.push(q); sign[i] = 0; paint(i);
        api.sfx.meow(); api.sfx.bad(); api.buzz([40, 30, 60]); api.cat('stare', who[i].c); api.say(T([['мяу'], ['meow']]), { clientX: r.left, clientY: r.top });
        if (S.w.length > 2) return finale(false);
        jump(q); blame(q);
        api.after(1700, function () { if (!dead && cell[i] === e) { calmDown(i); glow(); } });
        api.after(2100, function () { if (!dead) api.cat('sleep', D.defaultCoat('mines')); });
      }
      function calmDown(i) { cell[i].classList.remove('mn-jump'); cell[i].dataset.c = ''; paint(i); }
      /* морда растёт в сторону от улики, чтобы не закрыть цифру */
      function jump(q) {
        var e = cell[q.i], p = q.p, a = pos(q.i), b = p && p.a >= 0 ? pos(p.r === 2 ? p.b : p.a) : a; e.firstChild.style.transformOrigin = [0, 1].map(function (j) { return 50 + 50 * Math.sign(b[j] - a[j]) + '%'; }).join(' ');
        e.firstChild.innerHTML = face(who[q.i].c, 'wide'); e.classList.add('mn-jump');
      }
      function toggle(i) {
        if (!S.go) return enter(); if (see[i]) return; if (sure(i)) return poke(i);
        clean(); S.q = 1; sign[i] = sign[i] ? 0 : 1; paint(i); D.sound.tone(sign[i] ? 1180 : 760, .04, { type: 'triangle', vol: .08 }); api.sfx.move(); keep(); hud(); tell(null);
      }
      /* касание найденного кота: про хвост напоминаем, а про разбуженного ещё раз рассказываем, чем он себя выдал */
      function poke(i) {
        clean(); nudge([i]); api.sfx.tick(); if (!woke(i)) return tell(['Тут точно кот: торчит хвост.', 'Definitely a cat: that’s his tail.']);
        blame(S.w.filter(function (q) { return q.i === i; })[0]); keep();
      }
      function nudge(list) { list.forEach(function (i) { var e = cell[i]; e.classList.remove('mn-no'); void e.offsetWidth; e.classList.add('mn-no'); }); }
      /* касание цифры: коты вокруг найдены — поднимаем остальное, иначе говорим, скольких не хватает */
      function chord(i) {
        var N = P.num[i], c, rest, have; if (!N) return;
        c = A.nb[i].filter(function (j) { return !see[j]; }); rest = c.filter(function (j) { return !sign[j] && !sure(j); }); have = c.length - rest.length;
        if (have === N && rest.length) return lift(rest);
        clean(); nudge(have > N ? c : rest); api.sfx.tick();
        tell(have > N ? ['Табличек вокруг этой ' + dig(N, 'g') + ' больше, чем котов.', 'There are more signs around this ' + N + ' than cats.'] : rest.length ? ['Вокруг этой ' + dig(N, 'g') + ' ' + NAP[N] + ', найдено: ' + have + '.', up(cats(N)) + (N === 1 ? ' sleeps' : ' sleep') + ' around this ' + N + '. Found: ' + have + '.'] : ['С этой ' + dig(N, 'o') + ' всё ясно.', 'This ' + N + ' is all sorted.']);
      }
      function act(i) {
        if (dead) return; cur = i; if (!S.go) return enter(); if (see[i]) return chord(i);
        if (sure(i)) return poke(i); if (S.m) return toggle(i);
        if (sign[i]) { clean(); nudge([i]); api.sfx.tick(); return tell(touch ? ['Тут табличка. Долгое касание её снимет.', 'There’s a sign here. Hold to take it off.'] : ['Тут табличка. Правая кнопка её снимет.', 'There’s a sign here. Right-click to take it off.']); }
        lift([i]);
      }

      /* ---------- конец. Победа: тряпки слетают, видно, кто как спал. Проигрыш: свет гаснет, в темноте открываются глаза ---------- */
      function finale(win) {
        var last = S.w[2], list; dead = true; clean(); keep(); hud(); floor.classList.add(win ? 'mn-won' : 'mn-lost'); api.cat(win ? 'sleep' : 'panic', win ? D.defaultCoat('mines') : who[last.i].c);
        if (win) tell(['Все пустые тряпки подняты. Вот кто тут спал.', 'Every empty rag is up. Here’s who was sleeping.']); else { jump(last); accuse(last, fl); }
        S.w.forEach(function (q) { if (q !== last) calmDown(q.i); });
        list = spots.filter(function (i) { return win ? !woke(i) : i !== last.i; });
        list.forEach(function (i, q) { api.after(calm ? 0 : win ? 400 + q * 130 : 900 + q * 80, function () { if (win) { bare[i] = 1; paint(i); } else cell[i].insertAdjacentHTML('beforeend', glint()); api.sfx.tick(); }); });
        api.after(700, function () { skip = function () { finish(win); }; }); api.after(calm ? 1500 : win ? 2700 : 3400, function () { finish(win); });
      }
      function finish(win) {
        var w = S.w.length, score = win ? Math.max(0, 10 - 3 * w - (S.h ? 1 : 0)) : 0, ti = clock(S.t), a = S.w.map(function (q, j) { return { i: q.i, p: q.p, v: q.v, n: who[q.i].n, c: who[q.i].c, d: j > 1 ? fl : dd[j] }; }), y = a[0], e = a[w - 1];
        api.end({
          win: win, score: score, pose: win ? 'sleep' : 'cable', coat: win ? D.defaultCoat('mines') : e.c,
          title: !win ? [e.n[0] + ' уронил прод', e.n[1] + ' took prod down'] : !w ? ['Никто не проснулся', 'Nobody woke up'] : w === 1 ? ['Проснулся только ' + e.n[0], 'Only ' + e.n[1] + ' woke up'] : ['Проснулись ' + y.n[0] + ' и ' + e.n[0] + ', прод устоял', y.n[1] + ' and ' + e.n[1] + ' woke up. Prod survived'],
          text: !win ? ['Он проснулся третьим' + (/ и /.test(fl[0]) ? ', ' : ' и ') + fl[0] + '. Серверы замолчали, и от тишины проснулись остальные.', 'He was the third one up' + (/ and /.test(fl[1]) ? ', ' : ' and ') + fl[1] + '. The servers went quiet, and the silence woke everyone else.']
            : !w ? [{ 9: 'Девять', 10: 'Десять', 11: 'Одиннадцать' }[P.total] + ' котов так и не узнали, что к ним заходили.', up(EN[P.total]) + ' cats will never know you were here.']
            : w === 1 ? ['Он ' + e.d[0] + '. Потом лёг обратно. Остальные ничего не заметили.', 'He ' + e.d[1] + '. Then he went back to sleep. The others never noticed.']
            : [y.n[0] + ' ' + y.d[0] + '. ' + e.n[0] + ' ' + e.d[0] + '. Потом оба легли обратно.', y.n[1] + ' ' + y.d[1] + '. ' + e.n[1] + ' ' + e.d[1] + '. Then they both went back to sleep.'],
          rows: [
            [['Проснулись', 'Woken up'], [['никто', 'nobody'], ['один, минус 3', 'one, minus 3'], ['двое, минус 6', 'two, minus 6'], [0, 1].map(function (l) { return a.map(function (q) { return q.n[l]; }).join(', '); })][w]], [['Подсказка', 'Hint'], S.h ? win ? ['была, минус 1', 'used, minus 1'] : ['была', 'used'] : win ? ['не понадобилась', 'not needed'] : ['лежит целая', 'never used']],
            [['Время', 'Time'], ti]
          ],
          share: !win ? ['Проснулись трое. ' + e.n[0] + ' уронил прод', 'Woke three cats. ' + e.n[1] + ' took prod down'] : w ? ['Проснулось котов: ' + w + ', прод устоял. Время ' + ti, 'Woke ' + cats(w) + ', prod survived. Time ' + ti] : ['Все пустые тряпки подняты, никто не проснулся. Время ' + ti, 'Lifted every empty rag and nobody woke up. Time ' + ti],
          night: !win ? ['Проснулись трое, прод лёг', 'Three cats woke up and prod went down'] : [['Никто не проснулся', 'Nobody woke up'], ['Проснулся один кот, прод устоял', 'One cat woke up, prod survived'], ['Проснулись двое, прод устоял', 'Two cats woke up, prod survived']][w],
          marks: spots.map(function (i, q) { return q < P.total - w ? '😴' : '🙀'; }).join(''),
          q: { w: P.w, h: P.h, num: P.num.join(''), tail: P.tail, f: flip ? 1 : 0, wk: a, all: spots.map(function (i) { return { i: i, n: who[i].n, c: who[i].c, s: who[i].s }; }) }
        });
      }

      /* ---------- палец, мышь, клавиши ---------- */
      function hit(e) { var r = floor.getBoundingClientRect(); return at(Math.floor((e.clientX - r.left) / C), Math.floor((e.clientY - r.top) / C)); }
      function press(i, on) { cell[i].classList.toggle('mn-dn', on); if (see[i]) A.nb[i].forEach(function (j) { if (!see[j] && !sign[j] && !sure(j)) cell[j].classList.toggle('mn-dn', on); }); }
      function drop() { if (!g) return null; var q = g; g = null; if (q.off) q.off(); press(q.i, false); return q; }
      room.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      floor.addEventListener('pointerdown', function (e) {
        if (dead) { if (skip) skip(); return; } if (g) { drop(); return; } var i = hit(e); if (i < 0) return;
        if (e.button === 2 || !e.button && e.ctrlKey) { cur = i; toggle(i); return; } if (e.button) return;
        var q = g = { id: e.pointerId, i: i, x: e.clientX, y: e.clientY }; press(i, true); try { floor.setPointerCapture(e.pointerId); } catch (x) {}
        if (S.go && !see[i]) q.off = api.after(350, function () { if (g !== q) return; drop(); api.buzz(25); toggle(i); });
      });
      floor.addEventListener('pointermove', function (e) { if (g && e.pointerId === g.id && Math.hypot(e.clientX - g.x, e.clientY - g.y) > Math.max(10, C * .3)) drop(); });
      floor.addEventListener('pointerup', function (e) { if (g && e.pointerId === g.id) act(drop().i); });
      floor.addEventListener('pointercancel', function (e) { if (g && e.pointerId === g.id) drop(); });
      msg.addEventListener('click', function () { if (S.go && !dead) { clean(); tell(null); } });

      (function tick() { api.after(1000, function () { if (dead) return; if (S.go) S.t++; tick(); }); })();
      api.cat('sleep', D.defaultCoat('mines')); words(); api.onSize(fit); fit(api.w(), api.h());
      if (S.w.length > 2) api.after(50, function () { finale(false); });
      else if (S.go && !left()) api.after(50, function () { finale(true); });
      else if (!S.go) tell(['Начни с коврика. Там точно никого.', 'Start at the doormat. Nobody there.']);
      else if (S.h === 1) show(advise()); else if (S.x && S.w.length) blame(S.w[S.w.length - 1]);
      return {
        key: function (e) {
          var b = e.target.closest && e.target.closest('button,a'), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], p, i;
          if (d) { p = pos(cur); i = at(p[0] + d[0], p[1] + d[1]); if (i >= 0) { cell[cur].tabIndex = -1; cur = i; cell[i].tabIndex = 0; } cell[cur].focus({ preventScroll: true }); return true; }
          if (e.code === 'KeyF' || e.key === ' ' && !b) { if (!e.repeat && !dead) toggle(cur); return true; }
          if (e.key === 'Enter' && !b) { if (!e.repeat) { if (dead) { if (skip) skip(); } else act(cur); } return true; }
          if (e.repeat) return e.key.length === 1;
          if (e.code === 'KeyH') { hint(); return true; } if (e.code === 'KeyM') { mode(); return true; }
          return e.key.length === 1;
        },
        lang: function () { words(); build(); },
        stop: function () { if (S.go && !dead) keep(); }
      };
    },
    /* разбор: кого разбудил, что он натворил, какая цифра его выдавала. Потом все спящие в своих позах */
    detail: function (o) {
      var q = o.q, l = D.lang() === 'ru' ? 0 : 1, P = { w: q.w, h: q.h, A: area(q.w, q.h), n: q.w * q.h, num: q.num.split('').map(Number) }, c = q.wk.length;
      function head(p) { return '<h3 class="mn-h">' + p[l] + '</h3>'; }
      return (c ? head(c === 1 ? ['Чем он себя выдал', 'What gave him away'] : ['Чем они себя выдали', 'What gave them away']) + '<ul class="mn-why">' + q.wk.map(function (w) { return '<li>' + map(P, q, w) + '<p><b>' + w.n[l] + '</b> ' + D.esc(w.d[l]) + '. ' + D.esc(clue(P, w.p, q.f)[l]) + '</p></li>'; }).join('') + '</ul>' : '') +
        head(o.win === false ? ['Как они спали до этого', 'How they slept before that'] : ['Кто спал под тряпками', 'Who was under the rags']) + '<ul class="mn-all">' + q.all.map(function (w) { return '<li>' + pose(w) + '<b>' + w.n[l] + '</b><span>' + POSE[w.s][0][l] + '</span></li>'; }).join('') + '</ul>';
    }
  });
})();
