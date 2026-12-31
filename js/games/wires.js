/* Кот погрыз провода. Дерево на сетке, плитки перекручены. Решение всегда одно, поэтому минимум поворотов точный.
   С 15 декабря по 14 января вместо приборов гирлянда, правила те же */
(function () {
  'use strict';
  var D = window.DevCats, NY = !!(window.Season && window.Season.on), INK = '#211b28';
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // вверх, вправо, вниз, влево

  /* ---------- сетка: плитка — четыре бита, по биту на сторону ---------- */
  function turn(m, k) { k &= 3; return (m << k | m >> 4 - k) & 15; }
  function deg(m) { return (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1); }
  function near(n, i, d) { var x = i % n + DX[d], y = (i / n | 0) + DY[d]; return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x; }
  /* цена поворота на k четвертей: три вправо — то же, что один влево, полный круг бесплатно */
  function price(m, k) { k &= 3; return m === 5 || m === 10 ? k & 1 : k === 3 ? 1 : k; }
  /* свет от розетки: dep — на каком шаге дошёл, ent — с какой стороны, q — порядок */
  function flow(n, m, src) {
    var dep = [], ent = [], q = [src], h, d, i, j;
    for (i = 0; i < n * n; i++) { dep.push(-1); ent.push(-1); } dep[src] = 0;
    for (h = 0; h < q.length; h++) for (d = 0; d < 4; d++) {
      i = q[h]; j = m[i] >> d & 1 ? near(n, i, d) : -1;
      if (j >= 0 && dep[j] < 0 && m[j] >> (d + 2) % 4 & 1) { dep[j] = dep[i] + 1; ent[j] = (d + 2) % 4; q.push(j); }
    }
    return { dep: dep, ent: ent, q: q };
  }

  /* ---------- генератор ---------- */
  function grow(rnd, n, src) {
    var m = [], inn = [], front = [], i, f;
    for (i = 0; i < n * n; i++) m.push(0);
    function push(i) { inn[i] = 1; for (var d = 0; d < 4; d++) { var j = near(n, i, d); if (j >= 0 && !inn[j]) front.push([i, d, j]); } }
    push(src);
    while (front.length) {
      f = front.splice(rnd() < .4 ? Math.max(0, front.length - 1 - rnd(3)) : rnd(front.length), 1)[0];
      if (inn[f[2]] || deg(m[f[0]]) > 2) continue;
      m[f[0]] |= 1 << f[1]; m[f[2]] |= 1 << (f[1] + 2) % 4; push(f[2]);
    }
    return m.indexOf(0) < 0 ? m : null;
  }
  /* сколько есть положений, где горит всё (считаем до двух). У провода на две стороны есть вариант 0: он остался не у дел */
  function wins(n, m, src) {
    var found = 0, nodes = 0, all = [], dom = m.map(function (q, i) {
      var s = []; all.push(i); for (var k = 0; k < 4; k++) if (s.indexOf(turn(q, k)) < 0) s.push(turn(q, k));
      if (deg(q) === 2 && i !== src) s.push(0); return s;
    });
    function cut(dom, j, bit, want, q) {
      var f = dom[j].filter(function (o) { return !!(o & bit) === want; });
      if (f.length < dom[j].length) { dom[j] = f; q.push(j); } return f.length > 0;
    }
    function tidy(dom, q) {
      while (q.length) {
        var i = q.pop(), and = 15, or = 0, d, j;
        dom[i].forEach(function (o) { and &= o; or |= o; });
        for (d = 0; d < 4; d++) {
          j = near(n, i, d);
          if (j < 0) { if (!cut(dom, i, 1 << d, false, q)) return false; }
          else if (and >> d & 1) { if (!cut(dom, j, 1 << (d + 2) % 4, true, q)) return false; }
          else if (!(or >> d & 1) && !cut(dom, j, 1 << (d + 2) % 4, false, q)) return false;
        }
      }
      return true;
    }
    function go(dom) {
      if (found > 1 || ++nodes > 3000) return;
      var any = dom.map(function (l) { return l.reduce(function (a, o) { return a | o; }, 0); }), f = flow(n, any, src).dep, b = -1;
      if (!dom.every(function (l, i) { return f[i] >= 0 || l.indexOf(0) >= 0; })) return;
      dom.forEach(function (l, i) { if (l.length > 1 && (b < 0 || l.length < dom[b].length)) b = i; });
      if (b < 0) { found++; return; }
      dom[b].forEach(function (o) { var c = dom.slice(); c[b] = [o]; if (tidy(c, [b])) go(c); });
    }
    if (tidy(dom, all)) go(dom);
    return nodes > 3000 ? 9 : found;
  }

  var COATS = ['ginger', 'white', 'siam', 'calico', 'tabby', 'british', 'tux'];
  function make(rnd, n, cats) {
    for (var tr = 0; tr < 600; tr++) { var p = attempt(rnd, n, cats); if (p) return p; }
    return null;
  }
  function attempt(rnd, n, cats) {
    var mid = n >> 1, odd = n % 2, src = (mid - (odd ? 0 : rnd(2))) * n + mid - (odd ? 0 : rnd(2)), m = grow(rnd, n, src);
    if (!m) return null;
    var leaf = [], i, k, F, up = [], size = [], ends = [], path = [], pick = [], N = n * n;
    m.forEach(function (q, i) { if (deg(q) === 1 && i !== src) leaf.push(i); });
    if (leaf.length < { 5: 7, 6: 9, 7: 12 }[n] || leaf.length > { 5: 10, 6: 13, 7: 17 }[n] || wins(n, m, src) !== 1) return null;
    F = flow(n, m, src);
    for (i = 0; i < N; i++) { up.push(i === src ? -1 : near(n, i, F.ent[i])); size.push(1); ends.push(leaf.indexOf(i) >= 0 ? 1 : 0); }
    for (k = N - 1; k > 0; k--) { i = F.q[k]; size[up[i]] += size[i]; ends[up[i]] += ends[i]; }
    function under(i, a) { for (; i >= 0; i = up[i]) if (i === a) return true; return false; }
    // один прибор горит с самого начала: по нему понятно, чего мы хотим от остальных
    leaf.sort(function (a, b) { return F.dep[a] - F.dep[b] || a - b; });
    for (i = leaf[0]; i >= 0; i = up[i]) path.push(i);
    // коты лежат на развилках, и за каждым есть что зажигать
    var spots = []; for (i = 0; i < N; i++) if (path.indexOf(i) < 0 && !(ends[i] === 1 && size[i] === 1) && size[i] > 2 && size[i] < N * .42) spots.push(i);
    D.shuffle(spots, rnd).forEach(function (i) {
      if (pick.length < cats && pick.every(function (j) { return !under(i, j) && !under(j, i) && Math.abs(i % n - j % n) + Math.abs((i / n | 0) - (j / n | 0)) > 1; })) pick.push(i);
    });
    if (pick.length < cats) return null;
    var top = leaf.slice(1).sort(function (a, b) { return (a / n | 0) - (b / n | 0) || Math.abs(a % n - mid) - Math.abs(b % n - mid) || a - b; })[0];
    // куда зовём котов: таких мест, до которых кот не мешает дойти, не меньше, чем котов
    var free = leaf.slice(1).filter(function (i) { return i !== top && !pick.some(function (j) { return under(i, j); }); }), warm, rest;
    if (free.length < cats) return null;
    warm = [free[0]].concat(D.shuffle(free.slice(1), rnd).slice(0, cats - 1));
    rest = D.shuffle(leaf.slice(1).filter(function (i) { return i !== top && warm.indexOf(i) < 0; }), rnd);
    while (warm.length < n - 2 && rest.length) warm.push(rest.pop());
    rest.push(top);
    // перекрутить так, чтобы сначала горел только пример, а один поворот рядом с ним давал свет дальше
    var kids = []; for (i = 0; i < N; i++) if (path.indexOf(i) < 0 && path.indexOf(up[i]) >= 0 && pick.indexOf(i) < 0) kids.push(i);
    if (!kids.length) return null;
    var hint = kids[rnd(kids.length)], need, start;
    for (k = 0; k < 200; k++) {
      need = m.map(function (q, i) {
        var line = q === 5 || q === 10, sure = pick.indexOf(i) >= 0;
        return path.indexOf(i) >= 0 ? 0 : i === hint ? 1 : line ? sure || rnd(3) ? 1 : 0 : sure || rnd(7) ? 1 + rnd(3) : 0;
      });
      start = m.map(function (q, i) { return turn(q, -need[i]); });
      if (flow(n, start, src).q.length === path.length) break;
    }
    if (k === 200) return null;
    var kind = m.map(function () { return ''; }), add = D.shuffle(['monitor', 'fan', 'phone', 'printer'], rnd), coats = D.shuffle(COATS.slice(), rnd);
    kind[leaf[0]] = NY ? 'bulb' : 'lamp';
    warm.forEach(function (i) { kind[i] = NY ? 'ball' : 'server'; });
    D.shuffle(rest, rnd).forEach(function (i, k) { kind[i] = NY ? i === top ? 'star' : 'bulb' : k < 3 ? ['router', 'kettle', 'bowl'][k] : add[(k - 3) % 4]; });
    return {
      n: n, src: src, sol: m, start: start, kind: kind, hint: hint, leaves: leaf.length, min: need.reduce(function (a, k, i) { return a + price(m[i], k); }, 0),
      cats: pick.map(function (i, k) { return { at: i, coat: coats[k] }; })
    };
  }

  /* ---------- рисунки приборов: квадрат ±50, [путь, заливка, толщина линии, цвет линии] ---------- */
  function disc(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  function rect(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'q0 ' + r + ' ' + -r + ' ' + r + 'h' + (2 * r - w) + 'q' + -r + ' 0 ' + -r + ' ' + -r + 'v' + (2 * r - h) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'z'; }
  function rays(r, R, n, a) { for (var s = '', i = 0; i < n; i++) { var u = (i + (a || 0)) / n * Math.PI * 2, x = Math.sin(u), y = -Math.cos(u); s += 'M' + (x * r).toFixed(1) + ' ' + (y * r).toFixed(1) + 'L' + (x * R).toFixed(1) + ' ' + (y * R).toFixed(1); } return s; }
  function starPath(R, r) { for (var s = '', i = 0; i < 10; i++) { var u = i * Math.PI / 5, q = i % 2 ? r : R; s += (i ? 'L' : 'M') + (Math.sin(u) * q).toFixed(1) + ' ' + (3 - Math.cos(u) * q).toFixed(1); } return s + 'z'; }
  var BLADES = [0, 1, 2].map(function (i) {
    var u = i * Math.PI * 2 / 3, c = Math.cos(u), s = Math.sin(u), q = function (x, y) { return (x * c - y * s).toFixed(1) + ' ' + (x * s + y * c).toFixed(1); };
    return 'M0 0C' + q(-15, -7) + ' ' + q(-14, -26) + ' ' + q(2, -26) + 'C' + q(13, -22) + ' ' + q(8, -8) + ' 0 0z';
  }).join('');
  var LEDS = [[16, -17], [31, -17], [16, 17], [31, 17]], HUES = ['#ff5a4a', '#4aa8ff', '#ffd12e', '#ff7ac8', '#a98bff'];
  /* a — всегда, on — горит, off — темно, sv — только на неподвижной картинке */
  var ART = {
    socket: { a: [[rect(-38, -38, 76, 76, 12), '#fffdf4', 7], [disc(0, 0, 24), '#ddd6c4', 6], [disc(-10, 0, 5) + disc(10, 0, 5), INK]] },
    server: { a: [[rect(-42, -35, 84, 70, 7), '#93a0b3', 7], ['M-42 0h84', 0, 6], ['M-30 -17h28M-30 17h28', 0, 6]], off: [[LEDS.map(function (q) { return disc(q[0], q[1], 5); }).join(''), '#454e6b']], sv: [[LEDS.map(function (q) { return disc(q[0], q[1], 6); }).join(''), '#2fe04a']] },
    router: { a: [['M-28 4L-36 -34M28 4L36 -34', 0, 9], [rect(-44, 2, 88, 32, 7), '#f3ecd8', 7]], on: [[disc(-26, 18, 5) + disc(-10, 18, 5) + disc(6, 18, 5), '#1fae3c']], off: [[disc(-26, 18, 5) + disc(-10, 18, 5) + disc(6, 18, 5), '#454e6b']], sv: [['M-13 -14q13 -13 26 0', 0, 7, '#2f6fd0'], ['M-24 -26q24 -22 48 0', 0, 7, '#2f6fd0']] },
    kettle: { a: [['M24 -16q26 -4 22 20q-4 16 -20 14', 0, 10], ['M-24 -12l-22 -8l13 28z', '#e4502f', 7], ['M-26 -22h50l8 58h-66z', '#e4502f', 7], ['M-24 -23q22 -18 46 0z', '#4c5563', 6], ['M-15 -6v26', 0, 6, '#ffd8cc']], sv: [['M-38 -28q-8 -8 0 -16M-22 -34q-6 -7 0 -14', 0, 6, '#fff']] },
    lamp: { on: [['M-20 2l-28 46h96l-28 -46z', '#fffbdc']], a: [['M0 -50v18', 0, 7], ['M-12 -34h24l30 38h-84z', '#2fa08c', 7]], up: [['M-14 7a14 13 0 0 0 28 0z', '#ffd12e', 6]], down: [['M-14 7a14 13 0 0 0 28 0z', '#8a93b8', 6]] },
    bowl: { a: [['M-34 -4q8 -20 20 -14q14 -12 26 0q14 -4 22 14z', '#b5702e', 6], ['M-44 -4h88l-12 34q-2 6 -8 6h-48q-6 0 -8 -6z', '#3f82e6', 7], ['M-15 16q11 -11 22 0q-11 11 -22 0zM5 16l12 -9v18z', '#fff']], sv: [['M-18 -30q-7 -7 0 -14M2 -32q-7 -7 0 -14M22 -30q-7 -7 0 -14', 0, 6, '#e4502f']] },
    monitor: { a: [['M-16 26h32l8 15h-48z', '#b5a981', 6], [rect(-43, -38, 86, 66, 7), '#ddd3b6', 7]], on: [[rect(-33, -28, 66, 46, 4), '#0000d0', 5], ['M-24 -17h28M-24 -5h42', 0, 6, '#54fcfc']], off: [[rect(-33, -28, 66, 46, 4), '#151a3a', 5]], sv: [['M-24 5h14v7h-14z', '#fcfc54']] },
    fan: { a: [['M0 24v14M-22 41h44', 0, 9], [disc(0, -8, 35), '#d5eaf0', 7]] },
    phone: { a: [[rect(-26, -43, 52, 86, 9), '#3b3f52', 7]], on: [[rect(-17, -33, 34, 62, 3), '#e6fbff'], ['M6 -25l-18 28h12l-6 20l18 -27h-12z', '#1fae3c', 3]], off: [[rect(-17, -33, 34, 62, 3), '#151a3a']] },
    printer: { a: [['M-22 -43h44v30h-44z', '#fffdf4', 6], [rect(-44, -17, 88, 40, 7), '#cfc9b8', 7]], off: [['M-28 9h56', 0, 6]], sv: [['M-26 8h52v34h-52z', '#fffdf4', 6], ['M-16 20h32M-16 31h20', 0, 5, '#7d8cc8']] },
    bulb: { a: [['M-15 -20h30q18 22 5 45q-10 18 -20 18t-20 -18q-13 -23 5 -45z', '*', 7], ['M-11 -43h22v22h-22z', '#2c7a45', 6]], on: [['M-9 -6q-7 13 -1 26', 0, 7, '#fff']] },
    ball: { a: [['M-9 -40h18v14h-18z', '#ffd12e', 6], [disc(0, 9, 36), '#e0344a', 7], ['M-34 4l11.3 11l11.3 -11l11.3 11l11.3 -11l11.3 11l11.3 -11', 0, 8, '#fff']], on: [['M-17 -10q5 -9 14 -11', 0, 6, '#ffc3ca']] },
    star: { a: [[starPath(49, 23), '#ffd12e', 7]], on: [['M-9 -4l9 -20', 0, 7, '#fffdf4']] }
  };
  var PAL = NY ? { bed: '#0b1d24', bed2: '#2c6b5c', plate: '#1d4049', plate2: '#3d7a74', side: '#122b33', side2: '#285a55', dark: '#7fb3a2', lit: '#fff0c8', side3: '#dcb978', wire: '#2fae55', vein: '#a9f5bd', dim: '#1c4550' }
    : { bed: '#12183a', bed2: '#5a6bb0', plate: '#2b3568', plate2: '#5e70b4', side: '#1b2248', side2: '#414f8c', dark: '#8d9bd8', lit: '#ffe9ad', side3: '#e2b45c', wire: '#ff9d1c', vein: '#ffe14a', dim: '#2a3570' };
  var memo = {};
  function mix(a, b, t) {
    t = Math.round(Math.max(0, Math.min(1, t)) * 24); var k = a + b + t, r = memo[k]; if (r) return r;
    var q = [1, 3, 5].map(function (i) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); return ('0' + Math.round(x + (y - x) * t / 24).toString(16)).slice(-2); });
    return memo[k] = '#' + q.join('');
  }
  /* слои рисунка: свет под прибором, сам прибор, огоньки */
  function layers(kind, lit, still) { var A = ART[kind]; return [].concat(lit ? kind === 'lamp' ? A.on : [] : [], A.a, lit ? kind === 'lamp' ? A.up : A.on || [] : A.off || A.down || [], lit && still ? A.sv || [] : []); }
  function tint(col, lit, hue) { col = col === '*' ? hue : col; return lit ? col : mix(col, PAL.dim, .6); }
  function svgIcon(kind, lit, hue) {
    var s = layers(kind, lit, true).map(function (q) { return '<path d="' + q[0] + '" fill="' + (q[1] ? tint(q[1], lit, hue) : 'none') + '"' + (q[2] ? ' stroke="' + (q[3] ? tint(q[3], lit) : INK) + '" stroke-width="' + q[2] + '" stroke-linejoin="round" stroke-linecap="round"' : '') + '/>'; }).join('');
    if (kind === 'fan') s += '<path transform="translate(0 -8)" d="' + BLADES + '" fill="' + tint('#5a7fb8', lit) + '" stroke="' + INK + '" stroke-width="5"/>';
    return s;
  }
  /* праздник: где на плитке висит огонёк стороны k, в долях клетки */
  function bead(i, m, k, dev) {
    var x = DX[k], y = DY[k], sd = (i + k) % 2 ? 1 : -1, u = dev ? .4 : .29, o;
    if (deg(m) !== 2 || m === 5 || m === 10) return [x * u - y * sd * .1, y * u + x * sd * .1];
    for (o = 0; o === k || !(m >> o & 1);) o++; return [x * .33 + DX[o] * (.06 + .1 * sd), y * .33 + DY[o] * (.06 + .1 * sd)];
  }
  /* плитка картинкой: для обложки и разбора */
  function svgTile(x, y, c, m, lit, kind, hue, rot, i) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + c / 100 + ')">', d = '', one = 0, k;
    for (k = 0; k < 4; k++) if (m >> k & 1) { d += 'M' + DX[k] * 50 + ' ' + DY[k] * 50 + 'L0 0'; one = k; }
    if (deg(m) === 2 && m !== 5 && m !== 10) { d = ''; for (k = 0; k < 4; k++) if (m >> k & 1) d += (d ? 'Q0 0 ' : 'M') + DX[k] * 50 + ' ' + DY[k] * 50; }
    s += '<g transform="rotate(' + (rot || 0) + ')"><rect x="-46" y="-42" width="92" height="92" rx="12" fill="' + (lit ? PAL.side3 : PAL.side) + '"/><rect x="-46" y="-48" width="92" height="92" rx="12" fill="' + (lit ? PAL.lit : PAL.plate) + '"/>';
    s += lit ? '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="22"/><path d="' + d + '" fill="none" stroke="' + PAL.wire + '" stroke-width="11"/><path d="' + d + '" fill="none" stroke="' + PAL.vein + '" stroke-width="4" stroke-dasharray="9 8"/>' : '<path d="' + d + '" fill="none" stroke="' + PAL.dark + '" stroke-width="6" stroke-dasharray="10 8"/>';
    if (NY && lit && i >= 0 && kind !== 'socket') for (k = 0; k < 4; k++) if (m >> k & 1) { d = bead(i, m, k, kind); s += '<circle cx="' + (d[0] * 100).toFixed(1) + '" cy="' + (d[1] * 100).toFixed(1) + '" r="8" fill="' + HUES[(i * 3 + k) % 5] + '" stroke="' + INK + '" stroke-width="4"/>'; }
    s += '</g>';
    if (kind) s += '<g transform="translate(' + -DX[one] * (kind === 'socket' ? 0 : 6) + ' ' + -DY[one] * (kind === 'socket' ? 0 : 6) + ') scale(.7)' + (kind === 'bulb' ? ' rotate(' + one * 90 + ')' : '') + '">' + svgIcon(kind, lit, hue) + '</g>';
    return s + '</g>';
  }
  /* кот на плитке: голова покрупнее, туловище хлебом */
  function catSvg(coat, eyes, px) {
    var c = Cat.COATS[coat], t = c.kind === 'point' || c.kind === 'patch' ? c.dark : c.base, q = function (d, f, w, s) { return '<path d="' + d + '" fill="' + f + '" stroke="' + (s || INK) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + px + '" height="' + px + '">' + q('M82 84Q100 82 95 62', 'none', 14) + q('M82 84Q100 82 95 62', 'none', 7, t) + q('M14 92Q8 60 44 54Q82 48 88 78Q90 88 86 92Z', c.base, 4.5) +
      '<g transform="translate(44 58) scale(.6)">' + Cat.face(coat, eyes, NY ? 'santa' : '') + '</g>' + q('M30 92q0 -9 8 -9t8 9zM48 92q0 -9 8 -9t8 9z', c.kind === 'tux' || c.kind === 'tabby' ? c.belly : c.kind === 'point' ? c.dark : c.base, 4) + '</svg>';
  }

  /* ---------- тексты ---------- */
  var NAMES = { server: ['сервер', 'server'], router: ['роутер', 'router'], kettle: ['чайник', 'kettle'], lamp: ['лампа', 'lamp'], bowl: ['миска', 'cat bowl'], monitor: ['монитор', 'monitor'], fan: ['вентилятор', 'fan'], phone: ['телефон', 'phone'], printer: ['принтер', 'printer'], bulb: ['лампочка', 'bulb'], ball: ['шарик', 'bauble'], star: ['звезда', 'star'], socket: ['розетка', 'socket'] };
  /* первая реплика звучит первой, вторая — когда прибор погас и загорелся снова. Для тех, кого много, порядок случайный,
     только у лампочек первая всегда про ту, что горит с самого начала */
  var SAY = {
    server: [['Сервер ответил на пинг', 'A server answered the ping'], ['Сервер проснулся и моргает', 'A server woke up blinking'], ['Сервер: аптайм одна секунда', 'Server uptime: one second'], ['Сервер поднялся. Сам удивился', 'A server came up, to its own surprise'], ['Сервер встал с первого раза. Подозрительно', 'A server booted first try. Suspicious']],
    router: [['Роутер нашёл сеть. И себя', 'The router found the network, and itself'], ['Роутер снова раздаёт', 'The router is back on the air']],
    kettle: [['Чайник шумит. Теперь можно работать', 'The kettle is on. Now we can work'], ['Чайник греется по второму разу', 'The kettle is warming up again']],
    lamp: [['Лампа над столом горит. Там крошки', 'Desk lamp on. So many crumbs'], ['Лампа снова горит. Крошки на месте', 'Lamp back on. The crumbs are still there']],
    bowl: [['Миска греется. Кот в курсе', 'The bowl is warm. The cat knows'], ['Миска опять тёплая. Кот проверил', 'The bowl is warm again. The cat checked']],
    monitor: [['Монитор: нет клавиатуры, нажмите F1', 'Monitor: no keyboard, press F1'], ['Монитор включился. На нём тетрис', 'A monitor came on. Someone left Tetris running']],
    fan: [['Вентилятор сдул все стикеры', 'The fan blew off every sticky note'], ['Вентилятор гоняет тёплый воздух', 'The fan is moving warm air around']],
    phone: [['Телефон: 1% и 47 сообщений', 'Phone: 1% and 47 messages'], ['Телефон ожил и сразу обновляется', 'The phone woke up and started updating']],
    printer: [['Принтер допечатал чьё-то резюме', 'The printer finished someone’s résumé'], ['Принтер: замятие. Бумаги в нём нет', 'Printer: paper jam. It has no paper']],
    bulb: [['Одна лампочка ещё держится', 'One bulb is still hanging on'], ['Эта лампочка притворялась сгоревшей', 'That bulb was only pretending'], ['Горит. Соседняя завидует', 'It’s on. The next one is jealous'], ['Контакт был. Просто отходил', 'It was just a loose contact'], ['Лампочка горит. Не дышим', 'It’s lit. Nobody breathe'], ['Эту в прошлом году так и не починили', 'Nobody could fix this one last year'], ['Загорелась. Почему, никто не понял', 'It came on. Nobody knows why'],
      ['Лампочка 1998 года. Нас переживёт', 'This bulb is from 1998. It will outlive us'], ['Работает. Больше не трогаем', 'It works. Don’t touch it'], ['Лампочка была в порядке. Дело в коте', 'The bulb was fine. It was the cat'], ['Загорелась со второго раза, как всё у нас', 'Second try, like everything around here'], ['Ещё одна. Коробку пока не убираем', 'One more. Keep the box handy']],
    ball: [['Шарик блестит. Кот увидел', 'A bauble is shining. A cat saw it'], ['Шарик качнулся. Сам', 'A bauble swung. On its own'], ['Шарик висит. Пока', 'The bauble is still up. For now'], ['Шарик стеклянный. Кот в курсе', 'The bauble is glass. The cat knows'], ['Шарик пережил прошлого кота', 'This bauble outlived the last cat']],
    star: [['Звезда горит. Лестницу можно убрать', 'The star is lit. Put the ladder away'], ['Звезда снова горит. Выдыхаем', 'The star is back. You may breathe out']]
  };
  var TXT = NY ? {
    head: ['Гирлянда не горит', 'The lights are out'], lit: ['Гирлянда горит', 'The lights are on'], first: ['Гирлянда погасла. Кот делает вид, что спал', 'The lights went out. The cat pretends he was asleep'],
    busy: ['Кот не слезет. Зажги ему шарик', 'The cat won’t move. Light him a bauble'], left: [['Кот ушёл охотиться на шарик', 'The cat went hunting for the bauble'], ['Второй кот тоже увидел шарик', 'The second cat spotted a bauble too'], ['Третий кот пошёл за компанию', 'The third cat didn’t want to miss out']], done: ['Горит вся. Кот смотрит, не мигая', 'All lit. The cat stares, unblinking']
  } : {
    head: ['Серверная, 3:14 ночи', 'Server room, 3:14 a.m.'], lit: ['Свет дали', 'The power is back'], first: ['Свет погас. Кот сидит рядом и молчит', 'The power went out. The cat sits there, silent'],
    busy: ['Кот не слезет. Согрей ему сервер', 'The cat won’t move. Warm up a server'], left: [['Кот ушёл греться на сервер', 'The cat left for a warm server'], ['Второй кот тоже нашёл сервер', 'The second cat found a server too'], ['Третий кот пошёл за компанию', 'The third cat didn’t want to miss out']], done: ['Горит всё. Кот тоже доволен', 'Everything’s on. Even the cat approves']
  };
  TXT.again = ['Продолжаем с того же места', 'Picking up where you left off'];
  TXT.held = ['Плитка примотана. Зажми, чтобы снять', 'Taped down. Hold to peel it off']; TXT.heldM = ['Плитка примотана. Правый клик снимет', 'Taped down. Right-click to peel it off'];
  TXT.tape = ['Примотано синей изолентой', 'Taped down with blue tape']; TXT.peel = ['Изолента снята', 'Tape peeled off'];
  TXT.help = ['Клик крутит, с Shift в обратную сторону. Правый клик приматывает плитку. С клавиатуры: стрелки, пробел, L.', 'Click turns a tile, Shift+click turns it back. Right-click tapes it down. Keyboard: arrows, space, L.'];

  function times(n) { return n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'поворот' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'поворота' : 'поворотов'); }
  /* итог: порог счёта, заголовок, шутка */
  var ENDS = NY ? [
    [10, ['Гирлянда горит, и ни одного лишнего поворота', 'Every light on, not a turn wasted'], ['Кот ищет, к чему придраться.', 'The cat is looking for something to criticise.']],
    [8, ['Горит вся, до последней лампочки', 'Lit, down to the last bulb'], ['Можно вешать. Снимем в апреле.', 'Ready to hang. They come down in April.']],
    [6, ['Распутано. В коробке запутается снова', 'Untangled, until they go back in the box'], ['Каждый год сворачиваем аккуратно, и каждый год вот это.', 'We pack them neatly every year. Every year, this.']],
    [3, ['Горит. Перепробовал каждую лампочку', 'They’re on. You tried every single bulb'], ['Виновата была последняя, как всегда.', 'The bad one was the last one, as always.']],
    [0, ['Загорелась. Похоже, сама', 'They came on, possibly by themselves'], ['Провод в это время был у тебя в руках. Запишем на тебя.', 'You were turning things at the time, so you get the credit.']]
  ] : [
    [10, ['Всё горит, и ни одного лишнего поворота', 'All on, not a turn wasted'], ['Кот ищет, к чему придраться.', 'The cat is looking for something to criticise.']],
    [8, ['Всё горит, и ничего не дымит', 'Everything’s on, nothing’s smoking'], ['Кот проверил провода и одобрил. Погрызёт завтра.', 'The cat inspected the cables and approved. He’ll chew them tomorrow.']],
    [6, ['Починено, остались лишние винтики', 'Fixed, with a few screws left over'], ['Винтики сложи в банку к остальным.', 'The screws go in the jar with the others.']],
    [3, ['Починено методом тыка', 'Fixed by poking at it'], ['В отчёте напишем «диагностика».', 'The report will say “diagnostics”.']],
    [0, ['Крутилось, пока не загорелось', 'You kept turning until it lit up'], ['Кот всё видел. Кот считал.', 'The cat saw everything. The cat kept count.']]
  ];

  Play.add({
    id: 'wires', name: ['Кот погрыз провода', 'The Cat Chewed the Cables'], pose: 'cable', make: make, wins: wins,
    about: NY ? ['Зажги гирлянду до самой звезды.', 'Get the lights back on.'] : ['Верни свет в серверную.', 'Get the power back on.'],
    rules: [
      NY ? ['Касайся плиток, они крутятся. Зажги всю гирлянду.', 'Tap a tile to turn it. Light the whole string.'] : ['Касайся плиток, они крутятся. Включи все приборы.', 'Tap a tile to turn it. Power up every device.'],
      NY ? ['Плитку под котом не повернуть. Зажги шарик, и кот уйдёт.', 'You can’t turn a tile with a cat on it. Light a bauble and he’ll leave.'] : ['Плитку под котом не повернуть. Включи сервер, и кот уйдёт греться.', 'You can’t turn a tile with a cat on it. Power up a server and he’ll go there.'],
      ['Меньше поворотов, выше счёт. Долгое нажатие закрепит плитку.', 'Fewer turns, higher score. A long press tapes a tile down.']
    ],
    ranks: NY ? [[0, ['Кот с гирляндой в зубах', 'Cat with lights in his teeth']], [5, ['Дежурный по ёлке', 'Tree duty officer']], [8, ['Главный по гирляндам', 'Head of lights']], [10, ['Дед Мороз с допуском до 1000 вольт', 'Santa, licensed electrician']]]
      : [[0, ['Кот с проводом в зубах', 'Cat with a cable in his teeth']], [5, ['Монтажник', 'Cable guy']], [8, ['Сисадмин', 'Sysadmin']], [10, ['Хозяин серверной', 'Keeper of the server room']]],
    cover: function () {
      var c = 50, n = 0, t = function (x, y, m, lit, k, h, r) { return svgTile(20 + x * c, 25 + y * c, c, m, lit, k, h, r, ++n); }, w = 'M119 75Q133 75 137 84T152 94H217', q = function (d, a, b) { return '<path d="' + d + '" fill="none" stroke="' + a + '" stroke-width="' + b + '" stroke-linecap="round"/>'; };
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0h240v150H0z" fill="' + PAL.bed + '"/>' + t(3, 0, 10, 0) + t(4, 0, 12, 0) + t(3, 1, 5, 0) + t(4, 1, 5, 0) + t(3, 2, 9, 0) + t(4, 2, 3, 0) +
        t(0, 0, 4, 1, NY ? 'star' : 'lamp') + t(1, 0, 6, 0) + t(2, 0, 12, 0) + t(0, 1, 7, 1) + t(0, 2, 1, 1, NY ? 'bulb' : 'server', HUES[0]) + t(1, 2, 4, 0, NY ? 'ball' : 'kettle') + t(2, 2, 6, 0) + t(2, 1, 8, 1) + t(1, 1, 14, 1, '', '', 24) +
        q('M70 47A34 34 0 0 1 97 60', INK, 11) + '<path d="M106 52l-3 19l-17 -9z" fill="#fff" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' + q('M70 47A34 34 0 0 1 97 60', '#fff', 5) + '<path d="M106 52l-3 19l-17 -9z" fill="#fff"/>' +
        '<g transform="translate(182 70) scale(.72)">' + Cat.face('ginger', 'wide', NY ? 'santa' : '') + '</g>' + q(w, INK, 14) + q(w, PAL.wire, 7) + (NY ? [[142, 95, 0], [160, 88, 3], [201, 100, 1]] : []).map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="4.5" fill="' + HUES[b[2]] + '" stroke="' + INK + '" stroke-width="2.5"/>'; }).join('') +
        '<path d="M167 86Q182 79 197 86Q196 91 190 91L186 101L182 91L178 91L174 101L170 91Q167 91 167 86Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M217 94l10 -9M217 94l13 1M217 94l9 9" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M217 94l10 -9M217 94l13 1M217 94l9 9" stroke="#ffb27a" stroke-width="2.5" stroke-linecap="round"/><path d="M226 66l3 8l9 -2l-6 7l6 7l-9 -2l-3 8l-3 -8l-9 2l6 -7l-6 -7l9 2z" fill="#fcfc54" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" transform="translate(4 -7) scale(.98)"/></svg>';
    },

    start: function (api) {
      var wd = ((api.day + 1) % 7 + 7) % 7, n = api.training ? [5, 6, 6, 7][api.rnd(4)] : [7, 5, 5, 6, 6, 6, 7][wd], P = make(api.rnd, n, n - 4), N = n * n;
      var sv = api.saved && api.saved.r && api.saved.r.length === N ? api.saved : null, calm = api.reduced, HOT = NY ? 'ball' : 'server';
      var cv = api.canvas(), g = cv.g, c = 40, bx = 0, by = 0, time = 0, sec = sv ? sv.t : 0, seen = -1, dirty = true, won = 0, F = null, amb = 0, last = performance.now();
      var spent = sv ? sv.s : P.sol.map(function () { return 0; }), run = sv && sv.u || { i: -1, k: 0, b: 0 }, cur = { i: P.hint, on: false }, fresh = !sv, bits = [], log = [], held = {}, mouse = true, pics = {}, said = {};
      var T = P.start.map(function (m, i) { var r = sv ? sv.r[i] : 0; return { m: m, rot: r, a: r, v: 0, go: false, press: 0, down: 0, on: false, at: 0, p: 0, q: 0, e: -1, e0: -1, glow: 0, lit: false, pop: 9, shake: 0, ask: 0, hold: 0, lock: !!(sv && sv.l.indexOf(i) >= 0), dev: P.kind[i], hue: HUES[(i * 7 + (i / n | 0)) % 5] }; });
      var total = P.kind.filter(Boolean).length, cats = P.cats.map(function (q, k) { var s = sv ? sv.f[k] : -1, i = s < 0 ? q.at : s; return { home: q.at, coat: q.coat, srv: s, gone: s >= 0, x: i % n + .5, y: (i / n | 0) + .5, hop: null, sq: 0, wake: 0 }; });

      var went = cats.filter(function (q) { return q.gone; }).length;

      /* ---------- разметка вокруг поля: журнал и подсказки ---------- */
      var side = document.createElement('div'), sr = document.createElement('p'); side.className = 'wr-side'; sr.className = 'wr-sr'; sr.setAttribute('role', 'status');
      side.innerHTML = '<h2></h2><ol class="wr-log" role="log"></ol><p class="wr-help"></p>'; api.box.appendChild(side); api.box.appendChild(sr);
      cv.c.tabIndex = 0; cv.c.setAttribute('role', 'application'); cv.c.addEventListener('focus', function () { if (cv.c.matches(':focus-visible')) { cur.on = dirty = true; tell(cur.i); } });
      function words() {
        side.querySelector('h2').textContent = api.L(won ? TXT.lit : TXT.head); side.querySelector('.wr-help').textContent = api.L(TXT.help);
        cv.c.setAttribute('aria-label', api.L(TXT.help)); paper(); hud();
      }
      function paper() {
        var ol = side.querySelector('ol'); ol.innerHTML = log.map(function (q) { return '<li><b>' + q[0] + '</b>' + api.esc(api.L(q[1])) + '</li>'; }).join('');
        var rows = [].slice.call(ol.children), sum = rows.reduce(function (a, r) { return a + r.offsetHeight; }, 0);
        while (rows.length > 1 && sum > ol.clientHeight + 1) { sum -= rows[0].offsetHeight; rows.shift().remove(); }
      }
      function note(p) {
        var m = 14 + Math.floor(sec / 60), at = 3 + Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2), l = log[log.length - 1];
        if (l && l[1] === p) return; log.push([at, p]); if (log.length > 24) log.shift(); paper();
      }
      function turns() { return spent.reduce(function (a, b) { return a + b; }, 0); }
      function hud() {
        var k = T.filter(function (t) { return t.dev && t.lit; }).length;
        api.hud(api.L(['Поворотов: ', 'Turns: ']) + turns(), api.L(['Горит ' + k + ' из ' + total, k + ' of ' + total + ' lit']));
      }
      function keep() { api.save({ r: T.map(function (t) { return t.rot; }), s: spent, u: run, f: cats.map(function (q) { return q.srv; }), l: T.map(function (t, i) { return t.lock ? i : -1; }).filter(function (i) { return i >= 0; }), t: Math.round(sec) }); }

      /* ---------- питание ---------- */
      function power(i, dir) {
        var old = F, on = 1e9, off = 1e9, gone = []; F = flow(n, T.map(function (t) { return turn(t.m, t.rot); }), P.src);
        T.forEach(function (t, j) { var b = F.dep[j] >= 0; if (b === t.on) return; if (b) on = Math.min(on, F.dep[j]); else { off = Math.min(off, old.dep[j]); if (t.dev) gone.push(api.L(NAMES[t.dev])); } });
        T.forEach(function (t, j) {
          var b = F.dep[j] >= 0; if (b === t.on) return; t.on = b;
          if (b) { t.at = calm ? 0 : (old ? .1 : .45) + (F.dep[j] - on) * .055; t.e0 = j === P.src ? -1 : F.ent[j] - t.rot & 3; }
          else { t.at = calm ? 0 : (old.dep[j] - off) * .03; t.e0 = old.ent[j] - t.rot + (j === i ? dir : 0) & 3; }
        });
        // тёплое место зовёт ближайшего кота
        cats.forEach(function (q) { if (q.srv >= 0 && !q.gone && F.dep[q.srv] < 0) q.srv = -1; });
        F.q.forEach(function (j) {
          if (T[j].dev !== HOT || cats.some(function (q) { return q.srv === j; })) return;
          var best = null, bd = 99; cats.forEach(function (q) { var d = Math.abs(q.home % n - j % n) + Math.abs((q.home / n | 0) - (j / n | 0)); if (q.srv < 0 && d < bd) { bd = d; best = q; } });
          if (best) best.srv = j;
        });
        if (gone.length) { var l = gone.length > 2 ? gone[0] + api.L([' и ещё ', ' and ']) + (gone.length - 1) + api.L(['', ' more']) : gone.join(', '); note([(NY ? 'Погасло: ' : 'Без тока: ') + l, 'Lost power: ' + l]); }
        if (T.every(function (t) { return !t.dev || t.on; })) won = won || .001;
      }
      function speak(k) {
        var h = k === 'bulb' ? 1 : 0, q = said[k] = said[k] || { n: sv || calm ? h : 0, l: /server|bulb|ball/.test(k) ? SAY[k].slice(0, h).concat(D.shuffle(SAY[k].slice(h))) : SAY[k] }, z = q.l.length;
        note(q.l[q.n < z ? q.n : h + (q.n - h) % (z - h)]); q.n++;
      }
      function wake(i) {
        var t = T[i]; t.pop = 0; dirty = true;
        if (!calm) for (var k = 0; k < 9; k++) { var u = k / 9 * 6.28 + Math.random() * .5; bits.push({ x: i % n + .5, y: (i / n | 0) + .5, u: Math.cos(u), v: Math.sin(u), t: 0, col: k % 3 ? '#fcfc54' : '#fff' }); }
        cats.forEach(function (q) { if (q.srv === i && !q.gone) leap(q, i); });
        if (F.q.length > 1 && time > .2) { chime(t.dev); if (!sv || sv.ok) speak(t.dev); }
      }
      function bye() { note(TXT.left[Math.min(2, went++)]); }
      function leap(q, i) {
        var x = i % n + .5, y = (i / n | 0) + .5; q.gone = true; api.sfx.meow();
        if (calm) { q.x = x; q.y = y; bye(); return; }
        q.hop = { x: q.x, y: q.y, X: x, Y: y, k: Math.max(1, Math.round(Math.max(Math.abs(x - q.x), Math.abs(y - q.y)))), t: -.25 };
      }
      function blocker(i) { return cats.filter(function (q) { return !q.gone && q.home === i; })[0]; }

      /* ---------- звук ---------- */
      var S = D.sound;
      function snap() { S.noise(.022, 2900, .5); S.noise(.05, 700, .55); api.buzz(8); }
      function chime(k) {
        if (k === 'server') { S.tone(880, .05, { vol: .05 }); S.tone(1175, .07, { at: .07, vol: .05 }); }
        else if (k === 'router') [1200, 2100, 1500, 2400].forEach(function (f, i) { S.tone(f, .04, { at: i * .045, vol: .025, type: 'sawtooth' }); });
        else if (k === 'kettle' || k === 'fan') S.noise(.4, k === 'fan' ? 500 : 3400, .16);
        else if (k === 'star') [784, 988, 1175, 1568].forEach(function (f, i) { S.tone(f, .12, { at: i * .07, vol: .05, type: 'triangle' }); });
        else S.tone([523, 587, 659, 784, 880][Math.floor(Math.random() * 5)], .12, { vol: .07, type: 'triangle', to: 1046 });
      }

      /* ---------- ходы ---------- */
      function deny(i) { T[i].shake = calm ? 0 : 1; dirty = true; S.noise(.06, 260, .8); api.buzz(20); }
      function rotate(i, dir) {
        var t = T[i], q = blocker(i); if (won) return;
        if (q) { deny(i); q.wake = 1.6; T.forEach(function (x) { if (x.dev === HOT && !x.lit) x.ask = 1; }); note(TXT.busy); return; }
        if (t.lock) { deny(i); note(mouse ? TXT.heldM : TXT.held); return; }
        fresh = false; if (run.i !== i) run = { i: i, k: 0, b: spent[i] };
        run.k += dir; spent[i] = run.b + price(t.m, run.k); t.rot += dir; t.go = true; if (calm) { t.a = t.rot; t.go = false; snap(); }
        S.noise(.012, 4200, .2); power(i, dir); keep(); hud(); dirty = true; if (cur.on) tell(i);
      }
      function lock(i) {
        var t = T[i]; if (won || blocker(i)) return won ? 0 : rotate(i, 1); t.lock = !t.lock; t.hold = 0; dirty = true; S.noise(.14, t.lock ? 2300 : 3300, .35); api.buzz(18); note(t.lock ? TXT.tape : TXT.peel); keep(); if (cur.on) tell(i);
      }
      /* для читалки экрана: что под рамкой */
      function tell(i) {
        var t = T[i], m = turn(t.m, t.rot), ways = [['вверх', 'up'], ['вправо', 'right'], ['вниз', 'down'], ['влево', 'left']].filter(function (x, k) { return m >> k & 1; }).map(api.L).join(', ');
        sr.textContent = api.L(['Ряд ', 'Row ']) + ((i / n | 0) + 1) + api.L([', столбец ', ', column ']) + (i % n + 1) + '. ' + (i === P.src ? api.L(NAMES.socket) + '. ' : t.dev ? api.L(NAMES[t.dev]) + '. ' : '') + api.L(['Провод ', 'Wire ']) + ways + '. ' + (blocker(i) ? api.L(['На плитке кот. ', 'A cat is on it. ']) : '') + (t.lock ? api.L(['Примотано. ', 'Taped down. ']) : '') + api.L(t.on ? ['Горит', 'Lit'] : ['Темно', 'Dark']);
      }

      /* ---------- палец и мышь ---------- */
      function hit(e) {
        var r = cv.c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * cv.w - bx, y = (e.clientY - r.top) / r.height * cv.h - by, m = c * .45;
        if (x < -m || y < -m || x > n * c + m || y > n * c + m) return -1;
        return Math.max(0, Math.min(n - 1, Math.floor(y / c))) * n + Math.max(0, Math.min(n - 1, Math.floor(x / c)));
      }
      cv.c.addEventListener('pointerdown', function (e) {
        mouse = e.pointerType === 'mouse'; if (won || mouse && e.button) return; var i = hit(e); if (i < 0) return;
        var h = held[e.pointerId] = { i: i, x: e.clientX, y: e.clientY }; T[i].down++; T[i].hold = .001; cur.on = false; cur.i = i; dirty = true;
        h.off = api.after(430, function () { if (held[e.pointerId] === h) { release(e.pointerId); lock(i); } });
        try { cv.c.setPointerCapture(e.pointerId); } catch (x) {}
      });
      // палец поехал: это поворот, а не изолента
      cv.c.addEventListener('pointermove', function (e) { var h = held[e.pointerId]; if (h && T[h.i].hold && Math.hypot(e.clientX - h.x, e.clientY - h.y) > c * .35) { h.off(); T[h.i].hold = 0; dirty = true; } });
      function release(id) { var h = held[id]; if (!h) return null; delete held[id]; h.off(); T[h.i].down--; T[h.i].hold = 0; dirty = true; return h; }
      cv.c.addEventListener('pointerup', function (e) {
        var h = release(e.pointerId); if (!h) return; var dx = e.clientX - h.x, dy = e.clientY - h.y, far = Math.hypot(dx, dy), dir = e.shiftKey ? -1 : 1;
        if (far > c * 1.4) return; // палец увели: передумал
        if (far > c * .5) { var r = cv.c.getBoundingClientRect(), px = h.x - r.left - bx - (h.i % n + .5) * c, py = h.y - r.top - by - ((h.i / n | 0) + .5) * c, z = px * dy - py * dx; if (Math.abs(z) > c * c * .04) dir = z > 0 ? 1 : -1; } // крутанули пальцем, как ручку
        rotate(h.i, dir);
      });
      ['pointercancel', 'lostpointercapture'].forEach(function (k) { cv.c.addEventListener(k, function (e) { release(e.pointerId); }); });
      cv.c.addEventListener('contextmenu', function (e) { e.preventDefault(); if (mouse) { Object.keys(held).forEach(release); var i = hit(e); if (i >= 0) { cur.on = false; lock(i); } } });

      /* ---------- кадр ---------- */
      function step(dt) {
        var busy = false, lit = 0, all = true, sub = Math.max(1, Math.ceil(dt * 240)), s, i;
        T.forEach(function (t, i) {
          if (t.go) {
            var was = t.a - t.rot;
            for (s = 0; s < sub; s++) { t.v += ((t.rot - t.a) * 1000 - t.v * 36) * dt / sub; t.a += t.v * dt / sub; }
            if (was && (t.a - t.rot) * was <= 0 && !t.hit) { t.hit = true; snap(); }
            if (Math.abs(t.a - t.rot) < .004 && Math.abs(t.v) < .08) { t.a = t.rot; t.v = 0; t.go = t.hit = false; } busy = true;
          }
          if (t.press !== (t.down ? 1 : 0)) { t.press += ((t.down ? 1 : 0) - t.press) * Math.min(1, dt * 30); if (Math.abs(t.press - (t.down ? 1 : 0)) < .02) t.press = t.down ? 1 : 0; busy = true; }
          if (t.hold) { t.hold += dt; busy = true; }
          if (t.at > 0) { t.at -= dt; busy = true; }
          else if (t.on) { if (t.q) t.p = t.q = 0; if (!t.p) t.e = t.e0; if (t.p < 1) { t.p = calm ? 1 : Math.min(1, t.p + dt / .1); busy = true; } }
          else if (t.p) { if (!t.q) t.e = t.e0; t.q = calm ? 1 : t.q + dt / .1; if (t.q >= t.p) t.p = t.q = 0; busy = true; }
          var b = t.p >= .5 && t.q < .5, w = b ? 1 : 0;
          if (b !== t.lit) { t.lit = b; if (t.dev) { if (b) wake(i); hud(); } }
          if (t.glow !== w) { t.glow = calm ? w : Math.abs(t.glow - w) < .03 ? w : t.glow + (w - t.glow) * Math.min(1, dt * 14); busy = true; }
          if (t.pop < 1) { t.pop += dt * 1.6; busy = true; }
          ['shake', 'ask'].forEach(function (k) { if (t[k] > 0) { t[k] = Math.max(0, t[k] - dt * (k === 'ask' ? .9 : 3)); busy = true; } });
          if (t.dev && t.lit) lit++; if (t.on && t.p < 1 || t.go) all = false;
        });
        cats.forEach(function (q) {
          var h = q.hop; if (q.wake > 0) { q.wake -= dt; busy = true; } if (q.sq > 0) { q.sq = Math.max(0, q.sq - dt * 4); busy = true; }
          if (!h) return; busy = true; h.t += dt / .16; var u = Math.max(0, Math.min(h.k, h.t)); q.x = h.x + (h.X - h.x) * u / h.k; q.y = h.y + (h.Y - h.y) * u / h.k;
          if (h.t >= h.k) { q.hop = null; q.sq = 1; T[q.srv].pop = .4; S.noise(.09, 300, .8); bye(); }
        });
        bits = bits.filter(function (b) { b.t += dt * 2; return b.t < 1; }); if (bits.length) busy = true;
        var a = lit / total; if (amb !== a) { amb = calm || Math.abs(a - amb) < .01 ? a : amb + (a - amb) * Math.min(1, dt * 4); busy = true; }
        if (won && all && !cats.some(function (q) { return q.hop; })) { if (won < .01) { note(TXT.done); words(); [0, 1, 2, 3, 4].forEach(function (k) { S.tone([392, 494, 587, 784, 988][k], .16, { at: k * .09, vol: .06, type: 'triangle' }); }); } won += dt; busy = true; if (won > (calm ? .9 : 1.9)) { finish(); return false; } }
        return busy;
      }
      function tick() {
        var now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; time += dt; if (!won && !D.room.classList.contains('off')) sec += dt;
        var b = step(dt); if (won > 90) return;
        if (b || dirty || !calm && time - seen > .066) { seen = time; dirty = false; draw(); }
        api.after(0, tick);
      }

      /* ---------- рисование ---------- */
      function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
      function X(i) { return bx + (i % n + .5) * c + (T[i].shake ? Math.sin(time * 60) * T[i].shake * c * .06 : 0); }
      function Y(i) { return by + ((i / n | 0) + .5) * c; }
      function axes(t, i, f) {
        var s = Math.abs(Math.sin(Math.PI * t.a)), w = won > .01 && !calm ? Math.max(0, Math.sin(Math.min(1, Math.max(0, won * 2.2 - Math.hypot(i % n - P.src % n, (i / n | 0) - (P.src / n | 0)) * .17)) * Math.PI)) : 0;
        g.save(); g.translate(X(i), Y(i)); if (w) g.scale(1 + w * .07, 1 + w * .07); f(s, w); g.restore();
      }
      function spin(t, s) { g.rotate((t.a - t.press * .05) * Math.PI / 2); var k = (1 - .15 * s) * (1 - .06 * t.press); g.scale(k, k); }
      function plate(t, i) {
        axes(t, i, function (s, w) {
          var gap = Math.max(1, c * .035), z = c - gap * 2, th = c * .06, top = mix(mix(PAL.plate, PAL.plate2, amb), PAL.lit, t.glow), low = mix(mix(PAL.side, PAL.side2, amb), PAL.side3, t.glow);
          if (w) top = mix(top, '#ffffff', w * .6);
          [[th * .55, low], [-th * .45, top]].forEach(function (q) { g.save(); g.translate(0, q[0]); spin(t, s); rr(-z / 2, -z / 2, z, z, c * .13); g.fillStyle = q[1]; g.fill(); g.restore(); });
          if (t.ask) { g.save(); g.globalAlpha = Math.abs(Math.sin(t.ask * 9)); rr(-z / 2, -z / 2, z, z, c * .13); g.lineWidth = c * .07; g.strokeStyle = '#fcfc54'; g.stroke(); g.restore(); }
        });
      }
      /* кусок провода от q до p: свет входит со стороны e и выходит в остальные */
      function wire(t, q, p) {
        var m = t.m, e = t.e, h = c / 2, k, a = -1, b = -1; g.beginPath();
        if (deg(m) === 2 && m !== 5 && m !== 10 && (e >= 0 || !t.p)) {
          for (k = 0; k < 4; k++) if (m >> k & 1) { if (a < 0) a = k; else b = k; } if (b === e) { b = a; a = e; }
          var u = 1 - q, w = 1 - p; g.moveTo((u * u * DX[a] + q * q * DX[b]) * h, (u * u * DY[a] + q * q * DY[b]) * h);
          g.quadraticCurveTo((u * w * DX[a] + q * p * DX[b]) * h, (u * w * DY[a] + q * p * DY[b]) * h, (w * w * DX[a] + p * p * DX[b]) * h, (w * w * DY[a] + p * p * DY[b]) * h); return;
        }
        for (k = 0; k < 4; k++) if (m >> k & 1) {
          if (k === e || e < 0 && !t.p) { if (q >= .5) continue; a = 1 - 2 * q; b = Math.max(0, 1 - 2 * p); } else { if (p <= .5 && t.p) continue; a = Math.max(0, 2 * q - 1); b = 2 * p - 1; }
          g.moveTo(DX[k] * h * a, DY[k] * h * a); g.lineTo(DX[k] * h * b, DY[k] * h * b);
        }
      }
      function cords(list) {
        g.lineCap = 'butt'; g.lineJoin = 'round';
        list.forEach(function (i) { var t = T[i]; if (t.p >= 1 && !t.q) return; axes(t, i, function (s) { spin(t, s); var p = t.p, e = t.e; t.p = 0; t.e = -1; wire(t, 0, 1); t.p = p; t.e = e; g.lineWidth = Math.max(2, c * .06); g.strokeStyle = mix(PAL.dark, '#ffffff', amb * .3); g.setLineDash([c * .1, c * .08]); g.stroke(); g.setLineDash([]); }); });
        var cap = list.length && T[list[0]].go ? 'butt' : 'round';
        [[.215, INK], [.115, PAL.wire], [.04, PAL.vein]].forEach(function (z, k) {
          list.forEach(function (i) { var t = T[i]; if (!t.p) return; axes(t, i, function (s) { spin(t, s); wire(t, t.q, t.p); g.lineCap = cap; g.lineWidth = c * z[0]; g.strokeStyle = z[1]; if (k > 1) { g.lineCap = 'butt'; g.setLineDash([c * .1, c * .15]); g.lineDashOffset = calm ? 0 : -Math.floor(time * 15) / 15 * c * .75; } g.stroke(); g.setLineDash([]); }); });
        });
      }
      /* праздник: огоньки по бокам провода, бегут от розетки вслед за током */
      function lights(list) {
        list.forEach(function (i) {
          var t = T[i], m = t.m, k; if (i === P.src) return;
          axes(t, i, function (s) {
            spin(t, s);
            for (k = 0; k < 4; k++) if (m >> k & 1) {
              var q = bead(i, m, k, t.dev), px = q[0], py = q[1], u = t.dev ? .4 : .29, at = k === t.e ? .5 - u : .5 + u, on = t.p > at && t.q < at, hot, r;
              hot = on && !calm && (((F.dep[i] * 2 + (k === t.e ? 0 : 1) - Math.floor(time * 7)) % 4) + 4) % 4 === 0; r = c * (hot ? .1 : on ? .07 : .045);
              g.beginPath(); g.arc(px * c, py * c, r, 0, 6.3); g.fillStyle = on ? HUES[(i * 3 + k) % 5] : mix(HUES[(i * 3 + k) % 5], PAL.dim, .55); g.fill(); if (!on) continue; g.lineWidth = c * .035; g.strokeStyle = INK; g.stroke();
              if (hot) { g.beginPath(); g.arc(px * c, py * c, r * .45, 0, 6.3); g.fillStyle = '#fff'; g.fill(); }
            }
          });
        });
      }
      function strokes(list, lit, hue) {
        g.lineCap = g.lineJoin = 'round';
        list.forEach(function (q) { var p = q.p || (q.p = new Path2D(q[0])); if (q[1]) { g.fillStyle = tint(q[1], lit, hue); g.fill(p); } if (q[2]) { g.strokeStyle = q[3] ? tint(q[3], lit) : INK; g.lineWidth = q[2]; g.stroke(p); } });
      }
      function puff(x, y, f, col) { var u = (time * .7 + f) % 1; g.save(); g.translate(x, y - u * 14); g.globalAlpha = 1 - u; strokes([['M0 0q-7 -7 0 -14', 0, 6, col]], true); g.restore(); }
      function gadget(t, i) {
        var kind = i === P.src ? 'socket' : t.dev; if (!kind) return;
        axes(t, i, function () {
          var k, one = 0, z = c * .0071, lit = t.lit || i === P.src, u; for (k = 0; k < 4; k++) if (t.m >> k & 1) one = k;
          if (t.dev) { u = (one + t.a) * Math.PI / 2; g.translate(-Math.sin(u) * c * .06, Math.cos(u) * c * .06); if (t.pop < 1) z *= 1 + .38 * Math.exp(-5 * t.pop) * Math.cos(t.pop * 15); }
          g.scale(z * (1 - .05 * t.press), z * (1 - .05 * t.press)); if (kind === 'bulb') g.rotate(u);
          if (lit && !calm && kind === 'ball' && cats.some(function (q) { return q.srv === i && q.gone && !q.hop; })) { g.translate(0, -40); g.rotate(Math.sin(time * 4) * .16); g.translate(0, 40); }
          strokes(layers(kind, lit, calm), lit, t.hue);
          if (kind === 'fan') { g.translate(0, -8); if (lit && !calm) g.rotate(time * 9); strokes([[BLADES, '#5a7fb8', 5]], lit); }
          if (!lit || calm) return;
          var b = Math.floor(time * 7);
          if (kind === 'server') LEDS.forEach(function (q, k) { var on = (b * 5 + k * 7 + i * 3) % 11 > 3; strokes([[disc(q[0], q[1], on ? 7 : 5), on ? k % 3 ? '#2fe04a' : '#ffb300' : '#3f5a4a']], true); });
          else if (kind === 'router') strokes(ART.router.sv.slice(0, Math.floor(time * 3) % 3), true);
          else if (kind === 'kettle') { puff(-36, -28, 0, '#fff'); puff(-24, -32, .5, '#fff'); }
          else if (kind === 'bowl') { puff(-18, -26, 0, '#e4502f'); puff(2, -28, .35, '#e4502f'); puff(22, -26, .7, '#e4502f'); }
          else if (kind === 'monitor') { if (b % 6 < 3) strokes(ART.monitor.sv, true); }
          else if (kind === 'printer') { u = Math.min(1, time * .6 % 1.4); strokes([['M-26 8h52v' + (8 + Math.round(u * 26)) + 'h-52z', '#fffdf4', 6]], true); }
          else if (kind === 'bulb' || kind === 'star') { if (Math.floor(time * 2.2 + i * .37) % 2) strokes([[rays(kind === 'star' ? 54 : 50, 64, 8, .5), 0, 7, kind === 'star' ? '#ff9d1c' : t.hue]], true); }
        });
      }
      function tapes(t, i) {
        var u = t.lock ? 1 : t.hold > .12 ? Math.min(1, (t.hold - .12) / .31) : 0; if (!u) return;
        axes(t, i, function () {
          for (var k = 0; k < 4; k++) {
            var v = Math.min(1, u * 4 - k); if (v <= 0) return; g.save(); g.rotate(k * Math.PI / 2 - Math.PI / 4); g.translate(0, -c * .53); g.beginPath(); g.rect(-c * .19, -c * .07, c * .38 * v, c * .14);
            g.fillStyle = '#3f8cf0'; g.fill(); g.lineWidth = Math.max(1, c * .03); g.strokeStyle = INK; g.stroke(); g.restore();
          }
        });
      }
      function pic(coat, eyes) {
        var px = Math.round(c * cv.c.width / cv.w), k = coat + eyes + px, q = pics[k]; if (q) return q; q = pics[k] = document.createElement('canvas'); q.width = q.height = px;
        var im = new Image(); im.onload = function () { q.getContext('2d').drawImage(im, 0, 0, px, px); dirty = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(catSvg(coat, eyes, px)); return q;
      }
      function drawCat(q) {
        var h = q.hop, t = q.srv >= 0 ? T[q.srv] : null, rest = q.gone && !h, z = rest ? NY ? .66 : .74 : .9, u = h ? Math.max(0, h.t) % 1 : 0, sq = q.sq * Math.sin(q.sq * 12) * .2, x = bx + q.x * c, y = by + q.y * c;
        var eyes = h ? 'wide' : rest ? won > .01 && !NY ? 'happy' : t.lit ? NY ? 'big' : 'closed' : 'wide' : q.wake > 0 ? 'half' : 'closed';
        if (h && h.t < 0) sq = -h.t * .5; if (!q.gone && T[q.home].shake) x += Math.sin(time * 60) * T[q.home].shake * c * .05;
        if (rest) { y -= c * (NY ? -.11 : .2); if (NY) x += c * .19; } if (h) y -= Math.sin(u * Math.PI) * c * .5 + c * .1;
        var w = c * z; g.save(); g.translate(x, y + w * .42); g.scale(1 + sq, 1 - sq); g.drawImage(pic(q.coat, eyes), -w / 2, -w * .92, w, w); g.restore();
        if (eyes === 'closed' && !calm) for (var k = 0; k < 2; k++) { u = (time * .35 + k * .5) % 1; g.save(); g.globalAlpha = Math.sin(u * Math.PI); g.fillStyle = q.gone ? INK : '#fff'; g.font = Math.round(c * (.17 + u * .1)) + 'px VGA, monospace'; g.fillText('z', x + c * (.2 + u * .14), y - c * (.16 + u * .26)); g.restore(); }
      }
      function draw() {
        var flat = [], up = [], i; g.clearRect(0, 0, cv.w, cv.h); g.fillStyle = mix('#00001c', '#0000a8', amb); g.fillRect(0, 0, cv.w, cv.h);
        var b = Math.max(2, c * .06); rr(bx - b, by - b, n * c + 2 * b, n * c + 2 * b, c * .16); g.fillStyle = mix(PAL.bed, PAL.bed2, amb); g.fill();
        for (i = 0; i < N; i++) (T[i].go ? up : flat).push(i);
        [flat, up].forEach(function (l) { l.forEach(function (i) { plate(T[i], i); }); cords(l); if (NY) lights(l); l.forEach(function (i) { gadget(T[i], i); tapes(T[i], i); }); });
        // искра на оборванном конце: досюда ток дошёл, дальше некуда
        if (!won) T.forEach(function (t, i) {
          if (t.p < 1 || t.q || t.go) return; var m = turn(t.m, t.rot);
          for (var k = 0; k < 4; k++) if (m >> k & 1) { var j = near(n, i, k); if (j >= 0 && T[j].on && turn(T[j].m, T[j].rot) >> (k + 2) % 4 & 1) continue; var f = calm ? 1 : (Math.floor(time * 11) * 7 + i * 5 + k * 3) % 5; if (f > 2) continue; g.save(); g.translate(X(i) + DX[k] * c * .52, Y(i) + DY[k] * c * .52); g.rotate(f * .6); g.scale(c * .0042, c * .0042); strokes([[starPath(30 + f * 8, 11), '#fcfc54', 7]], true); g.restore(); }
        });
        cats.forEach(function (q) { if (!q.hop) drawCat(q); }); cats.forEach(function (q) { if (q.hop) drawCat(q); });
        bits.forEach(function (q) { var r = c * (.35 + .55 * (1 - Math.pow(1 - q.t, 3))), s = c * .09 * (1 - q.t); g.fillStyle = q.col; g.fillRect(bx + q.x * c + q.u * r - s / 2, by + q.y * c + q.v * r - s / 2, s, s); });
        if (fresh && !won) { // стрелка на первой плитке, пока человек ни разу не крутил
          i = P.hint; g.save(); g.translate(X(i), Y(i)); g.rotate(calm ? 0 : Math.max(0, Math.sin(time * 3)) * .7); g.lineCap = 'round';
          [[.15, INK], [.075, '#fcfc54']].forEach(function (z) { g.beginPath(); g.arc(0, 0, c * .31, -2.5, .9); g.lineWidth = c * z[0]; g.strokeStyle = z[1]; g.stroke(); });
          g.rotate(.95); g.beginPath(); g.moveTo(c * .16, -c * .02); g.lineTo(c * .46, -c * .02); g.lineTo(c * .31, c * .2); g.closePath(); g.lineJoin = 'round'; g.lineWidth = c * .07; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fcfc54'; g.fill(); g.restore();
        }
        if (cur.on && !won) { i = cur.i; rr(X(i) - c / 2, Y(i) - c / 2, c, c, c * .14); g.lineWidth = c * .13; g.strokeStyle = INK; g.stroke(); g.lineWidth = c * .07; g.strokeStyle = '#fcfc54'; g.stroke(); }
      }

      /* ---------- размер ---------- */
      function layout(w, h) {
        if (!w || !h) return; var wide = w > h * 1.3, z, s;
        c = Math.floor(wide ? Math.min((h - Math.max(4, h * .05 - 6)) / n, 84) : Math.min((w - 4) / n, (h - 78) / n, 108)); z = c * n; s = wide ? 0 : Math.min(h - z - 5, 190);
        bx = wide ? w - z - Math.round(Math.max(8, w * .025)) : Math.round((w - z) / 2); by = Math.round(wide ? (h - z) / 2 : s + (h - s - z) / 2);
        api.box.classList.toggle('wr-wide', wide); side.style.width = (wide ? bx - 10 : w) + 'px'; side.style.height = (wide ? h : by - 4) + 'px'; paper(); dirty = true;
        cats.forEach(function (q) { ['closed', 'half', 'wide', NY ? 'big' : 'happy'].forEach(function (e) { pic(q.coat, e); }); });
      }

      function finish() {
        var t = turns(), x = t - P.min, score = x < 1 ? 10 : Math.min(9, Math.floor(10 * P.min / t)), e = ENDS.filter(function (q) { return score >= q[0]; })[0], s = Math.round(sec), marks = ''; won = 99;
        for (var k = 0; k < 10; k++) marks += k < score ? NY ? ['🔴', '🟡', '🟢', '🔵'][k % 4] : '💡' : '⚫';
        api.end({
          score: score, title: e[1], pose: score > 9 ? 'belly' : score > 7 ? 'sleep' : score > 4 ? 'loaf' : 'judge',
          text: ['Поворотов ' + t + (x < 1 ? ', и меньше не бывает. ' : ', можно было за ' + P.min + '. ') + e[2][0], t + ' turns' + (x < 1 ? ', and it can’t be done in fewer. ' : ', and it could be done in ' + P.min + '. ') + e[2][1]],
          rows: [[['Поворотов', 'Turns'], x < 1 ? [t + ', меньше нельзя', t + ', can’t be fewer'] : [t + ', минимум ' + P.min, t + ', fewest is ' + P.min]], [['Лишние', 'Extra'], x < 1 ? ['ни одного', 'none'] : [x + ', минус ' + (10 - score), x + ', minus ' + (10 - score)]], [['Время', 'Time'], Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2)]],
          share: [(NY ? 'Гирлянда зажглась за ' : 'Свет вернулся за ') + times(t) + (x < 1 ? ', меньше нельзя' : ', можно было за ' + P.min), (NY ? 'Got the lights on in ' : 'Got the power back in ') + t + ' turns' + (x < 1 ? ', the fewest possible' : '. It could be done in ' + P.min)],
          night: [(NY ? 'Гирлянда зажглась за ' : 'Свет вернулся за ') + times(t), (NY ? 'Holiday lights back on in ' : 'Power back on in ') + t + ' turns'],
          marks: marks + (NY && score > 9 ? '🌟' : ''), b: { n: n, m: P.sol, k: P.kind, s: P.src, x: spent.map(function (q, i) { return q - price(P.sol[i], P.sol[i] === P.start[i] ? 0 : [1, 2, 3].filter(function (k) { return turn(P.start[i], k) === P.sol[i]; })[0]); }) }
        });
      }

      api.cat('cable'); api.onSize(layout); layout(api.w(), api.h()); note(sv ? TXT.again : TXT.first); words(); power(-1, 0); if (sv) api.after(1500, function () { sv.ok = 1; }); api.after(0, tick);
      return {
        lang: words,
        key: function (e) {
          var d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key], j, act = e.key === ' ' || e.key === 'Enter', L = /^[lд]$/i.test(e.key);
          if (d == null && !act && !L || act && e.target.closest && e.target.closest('button,a')) return false;
          if (won || e.repeat && d == null) return true; mouse = true;
          if (!cur.on) { cur.on = true; api.sfx.tick(); } else if (d != null) { j = near(n, cur.i, d); if (j >= 0) { cur.i = j; api.sfx.tick(); } } else if (L) { lock(cur.i); return true; } else { rotate(cur.i, e.shiftKey ? -1 : 1); return true; }
          tell(cur.i); dirty = true; return true;
        }
      };
    },
    /* разбор: поле целиком, цифры там, где крутил лишнее */
    detail: function (o) {
      var b = o.b, s = '', big = b.x.some(function (q) { return q > 0; }), i, x, y;
      for (i = 0; i < b.m.length; i++) s += svgTile(i % b.n * 50 + 28, (i / b.n | 0) * 50 + 28, 50, b.m[i], 1, i === b.s ? 'socket' : b.k[i], HUES[(i * 7 + (i / b.n | 0)) % 5], 0, i);
      for (i = 0; i < b.m.length; i++) if (b.x[i] > 0) { x = i % b.n * 50 + 40; y = (i / b.n | 0) * 50 + 40; s += '<circle cx="' + x + '" cy="' + y + '" r="12" fill="#fc5454" stroke="' + INK + '" stroke-width="3"/><text x="' + x + '" y="' + (y + 5.5) + '" text-anchor="middle" font-size="16" fill="#000" font-family="VGA,monospace">' + Math.min(99, b.x[i]) + '</text>'; }
      x = b.n * 50 + 6;
      return '<figure class="wr-map"><svg viewBox="0 0 ' + x + ' ' + x + '" aria-hidden="true"><rect width="' + x + '" height="' + x + '" rx="8" fill="' + PAL.bed2 + '"/>' + s + '</svg><figcaption>' + D.L(big ? ['Красным отмечено, где крутил лишнее', 'Red marks the wasted turns'] : ['Ни одного лишнего поворота на всём поле', 'Not one wasted turn on the whole board']) + '</figcaption></figure>';
    }
  });
})();
