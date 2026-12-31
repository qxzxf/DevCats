/* Длиннокот. Ест баги и тянется; хвост и утки мешают, за краем экрана не стена */
(function () {
  'use strict';
  var D = window.DevCats, INK = Cat.INK, DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  var LONG = [ // до скольких сантиметров, с чем сравнить
    [110, ['По длине как табуретка. Для кота нормально.', 'About as long as a stool. Normal for a cat.']], [200, ['По длине как ты. Уже подозрительно.', 'About as long as you. Suspicious.']], [330, ['По длине как диван. На нём и лежит.', 'As long as a sofa. He’s lying on one.']],
    [520, ['По длине как жираф. Жираф завидует.', 'As long as a giraffe. The giraffe is jealous.']], [800, ['По длине как две машины. Припарковать негде.', 'As long as two cars. Nowhere to park him.']], [1300, ['По длине как автобус. Проезд бесплатный.', 'As long as a bus. Rides free.']], [1e9, ['Достаёт до серверной, не вставая с дивана.', 'Reaches the server room without leaving the sofa.']]
  ];
  var ART = {
    bug: '<path d="M-20 -8l-14 -8M-22 6h-15M-18 18l-13 9M20 -8l14 -8M22 6h15M18 18l13 9" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M-13 -22Q0 -38 13 -22Q8 -14 0 -14Q-8 -14 -13 -22z" fill="' + INK + '"/><path d="M0 -20C26 -20 26 28 0 32C-26 28 -26 -20 0 -20z" fill="#e4502f" stroke="' + INK + '" stroke-width="5"/><path d="M0 -18V30" stroke="' + INK + '" stroke-width="4"/><g fill="' + INK + '"><circle cx="-10" cy="-2" r="4"/><circle cx="10" cy="-2" r="4"/><circle cx="-9" cy="14" r="4"/><circle cx="9" cy="14" r="4"/></g><path d="M-7 -30l-6 -9M7 -30l6 -9" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>',
    mods: '<path d="M-32 -16L0 -28L32 -16V22L0 36L-32 22z" fill="#c98f52" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M-32 -16L0 -4L32 -16M0 -4V36" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M-16 -22L16 -10V2L8 -1V-7L-24 -19z" fill="#f2d9a8"/><path d="M6 12l20 -8v11l-20 8z" fill="#e4502f" stroke="' + INK + '" stroke-width="3"/>',
    cut: '<path d="M-18 -30L10 12M18 -30L-10 12" stroke="' + INK + '" stroke-width="14" stroke-linecap="round"/><path d="M-18 -30L10 12M18 -30L-10 12" stroke="#dfe6ea" stroke-width="6" stroke-linecap="round"/><g fill="none"><circle cx="-14" cy="22" r="11" stroke="' + INK + '" stroke-width="13"/><circle cx="14" cy="22" r="11" stroke="' + INK + '" stroke-width="13"/><circle cx="-14" cy="22" r="11" stroke="#3f82e6" stroke-width="5"/><circle cx="14" cy="22" r="11" stroke="#3f82e6" stroke-width="5"/></g>',
    duck: '<path d="M-34 6Q-32 -2 -22 0Q-12 4 -4 0Q-14 -26 8 -32Q30 -30 26 -8Q36 2 30 18Q22 34 -4 34Q-32 32 -34 6z" fill="#ffd12e" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M26 -18q16 -2 14 6q-6 8 -16 4z" fill="#f0862a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><circle cx="14" cy="-16" r="4.5" fill="' + INK + '"/><path d="M-14 12q12 14 26 2" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
  };
  function pic(body, box) { var i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="' + (box || '-44 -44 88 88') + '">' + body + '</svg>'); return i; }
  function metres(n) { return [(n / 100).toFixed(1).replace('.', ',') + ' м', (n / 100).toFixed(1) + ' m']; }

  Play.add({
    id: 'snake', name: ['Длиннокот', 'Longcat'],
    about: ['Ешь баги, тянись, не кусай себя за хвост.', 'Eat bugs, get longer, don’t bite your tail.'],
    rules: [['{Смахивай, куда ползти|Жми стрелки}. Съел баг, стал длиннее на 10 см.', '{Swipe to steer|Use the arrows}. Every bug adds 10 cm of cat.'], ['В свой хвост и в уток нельзя. За край экрана можно.', 'Avoid your tail and the ducks. The screen edge is fine.'], ['Коробка node_modules даёт 60 см разом. Ножницы укорачивают.', 'A node_modules box adds 60 cm at once. Scissors trim you.']],
    pose: 'long',
    ranks: [[0, ['Обычный кот', 'Regular cat']], [120, ['Диванный валик', 'Bolster']], [260, ['Удлинитель', 'Extension cord']], [450, ['Длиннокот', 'Longcat']], [750, ['Оптоволокно', 'Fiber optic']], [1200, ['Кот до серверной', 'Cat5e, literally']]],
    format: function (n) { return metres(n); },
    cover: function () {
      var d = 'M-20 112H70Q92 112 92 92V74Q92 52 114 52H150', q = Cat.COATS.ginger;
      function s(c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (x || '') + '/>'; }
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0H240V150H0z" fill="#0000a8"/><path d="M0 0H30V30H0zM60 0h30v30H60zM120 0h30v30h-30zM180 0h30v30h-30zM30 30h30v30H30zM90 30h30v30H90zM150 30h30v30h-30zM210 30h30v30h-30zM0 60h30v30H0zM60 60h30v30H60zM120 60h30v30h-30zM180 60h30v30h-30zM30 90h30v30H30zM90 90h30v30H90zM150 90h30v30h-30zM210 90h30v30h-30zM0 120h30v30H0zM60 120h30v30H60zM120 120h30v30h-30zM180 120h30v30h-30z" fill="#0a18b8"/>' +
        s(INK, 36) + s(q.base, 27) + s(q.dark, 27, ' stroke-dasharray="5 13" style="stroke-linecap:butt"') + '<g transform="translate(152 50) scale(.5)">' + Cat.face('ginger', 'open') + '</g><g transform="translate(212 52) rotate(70) scale(.52)">' + ART.bug + '</g><g transform="translate(180 108) scale(.56)">' + ART.duck + '</g></svg>';
    },

    start: function (api) {
      var cv = api.canvas(), g = cv.g, coats = ['ginger', 'tabby', 'siam', 'calico', 'british', 'white'], coat = coats[api.rnd(coats.length)], q = Cat.COATS[coat];
      var FACE = {}; ['open', 'wide', 'happy', 'x', 'closed'].forEach(function (e) { FACE[e] = pic(Cat.face(coat, e), '-80 -80 160 160'); });
      var IMG = {}; Object.keys(ART).forEach(function (k) { IMG[k] = pic(ART[k]); });
      var cols, rows, cell, ox, oy, S = [], dir = 'right', turn = [], f = 0, grow = 0, ducks = [], bug = null, extra = null, nextX = 9, cm = 50, bugs = 0, mods = 0, cuts = 0, phase = 'ready', grace = 0, hold = 0, bulge = [], pop = [], glad = 0, deadBy = '', time = 0, wait = 0;
      var hint = document.createElement('p'); hint.className = 'sn-hint'; hint.textContent = matchMedia('(hover:hover)').matches ? api.L(['Жми стрелку', 'Press an arrow']) : api.L(['Смахни, куда идти', 'Swipe to go']); api.box.appendChild(hint);

      function grid(w, h) {
        if (!cols) { var k = Math.max(20, Math.min(26, Math.min(w, h) / 11)); while (Math.floor(w / k) * Math.floor(h / k) > 330) k *= 1.03; cols = Math.floor(w / k); rows = Math.floor(h / k); }
        else if ((cols > rows) !== (w > h) && Math.abs(cols - rows) > 1) flip();
        cell = Math.min(w / cols, h / rows); ox = (w - cols * cell) / 2; oy = (h - rows * cell) / 2;
      }
      /* телефон повернули: поле переворачивается вместе с котом */
      function flip() {
        var sw = function (o) { if (o) { var t = o.x; o.x = o.y; o.y = t; } }; S.forEach(sw); ducks.forEach(sw); sw(bug); sw(extra); pop = [];
        var m = { left: 'up', up: 'left', right: 'down', down: 'right' }; dir = m[dir]; turn = turn.map(function (d) { return m[d]; }); var t = cols; cols = rows; rows = t;
      }
      function wrap(x, y) { return { x: (x + cols) % cols, y: (y + rows) % rows }; }
      function same(a, x, y) { return a && a.x === x && a.y === y; }
      function taken(x, y) { return S.some(function (c) { return same(c, x, y); }) || ducks.some(function (c) { return same(c, x, y); }) || same(bug, x, y) || same(extra, x, y); }
      function blocked(x, y) { for (var i = 0; i < S.length - (grow ? 0 : 1); i++) if (same(S[i], x, y)) return 'tail'; return ducks.some(function (c) { return c.t <= 0 && same(c, x, y); }) ? 'duck' : ''; }
      /* свободная клетка; far: не ближе стольких шагов от морды */
      function spot(far) {
        for (var n = 0; n < 300; n++) { var x = api.rnd(cols), y = api.rnd(rows), h = S[0], dx = Math.abs(x - h.x), dy = Math.abs(y - h.y); dx = Math.min(dx, cols - dx); dy = Math.min(dy, rows - dy); if (dx + dy < (far || 3) || taken(x, y)) continue;
          var walls = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var c = wrap(x + d[0], y + d[1]); if (ducks.some(function (k) { return same(k, c.x, c.y); })) walls++; }); if (walls > 1) continue; return { x: x, y: y, t: 0 }; }
        return null;
      }
      function hud() { api.hud(api.L(['Длина ', 'Length ']) + api.L(metres(cm)), api.L(['Багов ', 'Bugs ']) + bugs); }
      function plus(s, at, col) { pop.push({ s: s, x: at.x + .5, y: at.y + .1, t: 0, c: col || '#fcfc54' }); }

      function eat() {
        var h = S[0];
        if (same(bug, h.x, h.y)) {
          bugs++; cm += 10; grow++; bulge.push(0); glad = .5; plus(api.L(['+10 см', '+10 cm']), h); D.sound.tone(520 + bugs % 8 * 45, .05); D.sound.tone(780 + bugs % 8 * 45, .06, { at: .05 }); api.buzz(12); bug = spot(4);
          if (bugs % 6 === 0 && ducks.length < 12) { var d = spot(6); if (d) { d.t = 1.4; ducks.push(d); } }
          if (bugs % 9 === 0) api.cat(['long', 'hunt', 'stare', 'fat'][bugs / 9 % 4], coat); hud();
        } else if (extra && same(extra, h.x, h.y)) {
          if (extra.k === 'mods') { mods++; cm += 60; grow += 6; bulge.push(0, -.9, -1.8); plus(api.L(['+60 см', '+60 cm']), h); api.sfx.good(); api.buzz([20, 30, 40]); }
          else { cuts++; var cut = Math.min(7, S.length - 4); S.length -= cut; grow = 0; plus(api.L(['хвост −' + cut * 10 + ' см', 'tail −' + cut * 10 + ' cm']), h, '#54fcfc'); D.sound.noise(.05, 5200, .5); D.sound.noise(.05, 4200, .5); }
          glad = .7; extra = null; nextX = time + 9 + api.rnd() * 7; hud();
        }
      }
      function step() {
        eat(); // морда доехала до клетки
        while (turn.length && (DIR[turn[0]][0] === -DIR[dir][0] && DIR[turn[0]][1] === -DIR[dir][1] || turn[0] === dir)) turn.shift();
        var d = turn[0] || dir, n = wrap(S[0].x + DIR[d][0], S[0].y + DIR[d][1]), why = blocked(n.x, n.y);
        if (why && turn[0]) { var s = wrap(S[0].x + DIR[dir][0], S[0].y + DIR[dir][1]); if (!blocked(s.x, s.y)) { d = dir; n = s; why = ''; } }
        if (why) { if (grace <= 0) { grace = .17; deadBy = why; } return false; } // секунда на раздумье, чтобы успеть свернуть
        if (turn[0] === d) turn.shift(); dir = d; S.unshift(n); if (grow) grow--; else S.pop(); grace = 0; return true;
      }
      function die() {
        phase = 'dead'; wait = 1.35; api.sfx.bad(); D.sound.noise(.1, 300, .8); api.buzz([60, 40, 90]); api.cat(deadBy === 'duck' ? 'panic' : 'liquid', coat);
      }
      function done() {
        var like = LONG.filter(function (x) { return cm < x[0]; })[0][1], m = metres(cm), ru = D.plural;
        api.end({
          score: cm, title: ['Кот вытянулся до ' + m[0].replace(' м', ' метра'), 'The cat grew to ' + m[1].replace(' m', ' meters')], pose: cm > 450 ? 'long' : deadBy === 'duck' ? 'cone' : 'liquid', coat: coat,
          text: [(deadBy === 'duck' ? 'Кот врезался в утку. Утка цела. ' : 'Кот укусил себя за хвост и обиделся. ') + like[0], (deadBy === 'duck' ? 'He ran into a duck. The duck is fine. ' : 'He bit his own tail and took offense. ') + like[1]],
          rows: [[['Съел багов', 'Bugs eaten'], bugs], [['Съел node_modules', 'node_modules eaten'], [mods + ' ' + ru(mods, ['раз', 'раза', 'раз']), mods + (mods === 1 ? ' time' : ' times')]], [['Подстригли хвост', 'Tail trims'], [cuts + ' ' + ru(cuts, ['раз', 'раза', 'раз']), cuts + (cuts === 1 ? ' time' : ' times')]]],
          share: ['Мой кот вытянулся до ' + m[0].replace(' м', ' метра') + ' и съел ' + bugs + ' ' + ru(bugs, ['баг', 'бага', 'багов']) + '. ' + like[0], 'My cat grew to ' + m[1].replace(' m', ' meters') + ' and ate ' + bugs + (bugs === 1 ? ' bug. ' : ' bugs. ') + like[1]]
        });
      }

      /* ---------- рисуем ---------- */
      function put(im, x, y, s, rot) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
      function draw() {
        var W = cols * cell, H = rows * cell, i, x, y; g.clearRect(0, 0, cv.w, cv.h); g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, W, H); g.clip();
        g.fillStyle = '#0000a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#0a18b8'; for (y = 0; y < rows; y++) for (x = y % 2; x < cols; x += 2) g.fillRect(x * cell, y * cell, cell, cell);
        ducks.forEach(function (d) { if (d.t > 0) { g.globalAlpha = .35 + .3 * Math.sin(time * 14); g.fillStyle = '#ffd12e'; g.beginPath(); g.arc((d.x + .5) * cell, (d.y + .5) * cell, cell * (.2 + .2 * (1.4 - d.t)), 0, 7); g.fill(); g.globalAlpha = 1; } else put(IMG.duck, (d.x + .5) * cell, (d.y + .5) * cell, cell * 1.18 * Math.min(1, 1 + Math.sin(Math.min(1, -d.t * 4) * Math.PI) * .25), Math.sin(time * 1.6 + d.x) * .06); });
        if (bug) put(IMG.bug, (bug.x + .5) * cell, (bug.y + .5) * cell, cell * 1.14, Math.sin(time * 5) * .22);
        if (extra && (extra.t > 2.5 || Math.floor(time * 7) % 2)) {
          put(IMG[extra.k], (extra.x + .5) * cell, (extra.y + .5) * cell, cell * (1.45 + Math.sin(time * 6) * .08)); g.font = Math.max(13, Math.min(18, cell * .62)) + 'px PTN, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#0000a8'; g.fillStyle = '#fff'; var tx = Math.max(38, Math.min(W - 38, (extra.x + .5) * cell)), ty = extra.y > 1 ? extra.y * cell - 4 : (extra.y + 1.7) * cell, nm = extra.k === 'mods' ? 'node_modules' : api.L(['рефакторинг', 'refactoring']); g.strokeText(nm, tx, ty); g.fillText(nm, tx, ty);
        }
        cat(W, H);
        pop = pop.filter(function (p) { var k = p.t / .9; if (k >= 1) return false; g.globalAlpha = k < .6 ? 1 : (1 - k) / .4; g.font = '700 ' + Math.max(16, cell * .8) + 'px PTN, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = p.c; x = Math.max(36, Math.min(W - 36, p.x * cell)); y = Math.max(20, (p.y - k * 1.3) * cell); g.strokeText(p.s, x, y); g.fillText(p.s, x, y); g.globalAlpha = 1; return true; });
        g.restore();
      }
      function cat(W, H) {
        // разворачиваем тело в непрерывную линию, потом рисуем её со сдвигом для каждого края
        var U = [], k = phase === 'dead' ? 0 : f, i, n = S.length, hd = { x: S[0].x + .5, y: S[0].y + .5 }, cx = hd.x, cy = hd.y;
        U.push([cx, cy]);
        for (i = 1; i < n; i++) { var dx = S[i].x - S[i - 1].x, dy = S[i].y - S[i - 1].y; if (dx > 1) dx = -1; if (dx < -1) dx = 1; if (dy > 1) dy = -1; if (dy < -1) dy = 1; cx += dx; cy += dy; U.push([cx, cy]); }
        // k: доля пути от прошлой клетки к новой
        if (phase !== 'dead' && n > 1) { U[0] = [U[1][0] + (U[0][0] - U[1][0]) * k, U[1][1] + (U[0][1] - U[1][1]) * k]; if (!grow) { var a = U[n - 1], b = U[n - 2]; U[n - 1] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } }
        var P = [[U[0][0], U[0][1], 0]], L = 0, add = function (x, y) { var p = P[P.length - 1]; L += Math.hypot(x - p[0], y - p[1]); P.push([x, y, L]); };
        for (i = 1; i < n - 1; i++) { var A = i === 1 ? U[0] : [(U[i - 1][0] + U[i][0]) / 2, (U[i - 1][1] + U[i][1]) / 2], C = U[i], B = [(U[i][0] + U[i + 1][0]) / 2, (U[i][1] + U[i + 1][1]) / 2]; for (var t = .25; t <= 1; t += .25) add((1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * C[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * C[1] + t * t * B[1]); }
        add(U[n - 1][0], U[n - 1][1]);
        var tail = Math.min(2.1, L * .4), end = L - tail, body = new Path2D(), tl = new Path2D(), on = false, pt = function (d) { for (var j = 1; j < P.length; j++) if (P[j][2] >= d) { var p = P[j - 1], r = P[j], z = (d - p[2]) / (r[2] - p[2] || 1), l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [(p[0] + (r[0] - p[0]) * z) * cell, (p[1] + (r[1] - p[1]) * z) * cell, (r[0] - p[0]) / l, (r[1] - p[1]) / l]; } var e = P[P.length - 1]; return [e[0] * cell, e[1] * cell, 1, 0]; };
        P.forEach(function (p, j) { var x = p[0] * cell, y = p[1] * cell; if (p[2] <= end || !j) { if (j) body.lineTo(x, y); else body.moveTo(x, y); } });
        var e = pt(end); body.lineTo(e[0], e[1]); tl.moveTo(e[0], e[1]); P.forEach(function (p) { if (p[2] > end) { on = true; var u = (p[2] - end) / tail, w = Math.sin(time * 5 + p[2] * 2.2) * cell * .16 * u, v = pt(p[2]); tl.lineTo(p[0] * cell - v[3] * w, p[1] * cell + v[2] * w); } });
        var min = [1e9, 1e9], max = [-1e9, -1e9]; P.forEach(function (p) { for (var z = 0; z < 2; z++) { min[z] = Math.min(min[z], p[z]); max[z] = Math.max(max[z], p[z]); } });
        var paws = [.95, end - .35].map(function (d, z) { return d > .5 && d < L ? [pt(d), z] : null; }), lumps = bulge.map(function (d) { return d > .7 && d < end ? pt(d) : null; });
        var bw = cell * .74, eyes = phase === 'dead' ? 'x' : grace > 0 ? 'wide' : glad > 0 ? 'happy' : near() ? 'wide' : 'open', lk = DIR[dir];
        g.lineCap = g.lineJoin = 'round';
        for (var kx = Math.floor((min[0] - 1) / cols); kx <= Math.floor((max[0] + 1) / cols); kx++) for (var ky = Math.floor((min[1] - 1) / rows); ky <= Math.floor((max[1] + 1) / rows); ky++) {
          g.save(); g.translate(-kx * W, -ky * H);
          g.strokeStyle = INK; g.lineWidth = cell * .27 + 6; g.stroke(tl); g.strokeStyle = q.kind === 'point' ? q.dark : q.base; g.lineWidth = cell * .27; g.stroke(tl);
          paws.forEach(function (z) { if (!z) return; var p = z[0]; [-1, 1].forEach(function (s) { var a = Math.sin(time * 15 + s * 1.57 + z[1]) * cell * .2 * (phase === 'go' ? 1 : 0); g.fillStyle = q.kind === 'point' ? q.dark : q.belly; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(p[0] - p[3] * s * cell * .4 + p[2] * a, p[1] + p[2] * s * cell * .4 + p[3] * a, cell * .2, cell * .16, Math.atan2(p[3], p[2]), 0, 7); g.fill(); g.stroke(); }); });
          lumps.forEach(function (p) { if (p) { g.fillStyle = INK; g.beginPath(); g.arc(p[0], p[1], cell * .56, 0, 7); g.fill(); } });
          g.strokeStyle = INK; g.lineWidth = bw + 6; g.stroke(body);
          lumps.forEach(function (p) { if (p) { g.fillStyle = q.base; g.beginPath(); g.arc(p[0], p[1], cell * .56 - 3, 0, 7); g.fill(); } });
          g.strokeStyle = q.base; g.lineWidth = bw; g.stroke(body);
          if (q.kind === 'tabby' || q.kind === 'patch') { g.save(); g.lineCap = 'butt'; g.strokeStyle = q.dark; g.setLineDash(q.kind === 'patch' ? [cell * .9, cell * 1.7] : [cell * .17, cell * .4]); g.lineDashOffset = -cell * .9; g.lineWidth = bw; g.stroke(body); if (q.kind === 'patch') { g.strokeStyle = q.spot; g.setLineDash([cell * .6, cell * 3.4]); g.lineDashOffset = -cell * 2.2; g.stroke(body); } g.restore(); }
          put(FACE[eyes], U[0][0] * cell + (phase === 'dead' ? lk[0] * cell * .22 : 0), U[0][1] * cell + (phase === 'dead' ? lk[1] * cell * .22 : 0) - cell * .06, cell * (1.72 + (glad > 0 ? .14 : 0)), lk[0] * .1 + (phase === 'dead' ? Math.sin(time * 26) * .1 * wait : 0));
          g.restore();
        }
      }
      function near() { var a = wrap(S[0].x + DIR[dir][0], S[0].y + DIR[dir][1]), b = wrap(a.x + DIR[dir][0], a.y + DIR[dir][1]); return !turn.length && (blocked(a.x, a.y) || blocked(b.x, b.y)); }

      function go(d) {
        if (phase === 'ready') { if (DIR[d][0] === -DIR[dir][0] && DIR[d][1] === -DIR[dir][1]) { S.reverse(); } dir = d; phase = 'go'; hint.remove(); f = 1; api.sfx.tick(); return; }
        if (phase !== 'go') return; var last = turn.length ? turn[turn.length - 1] : dir; if (d === last || DIR[d][0] === -DIR[last][0] && DIR[d][1] === -DIR[last][1]) return; if (turn.length < 3) { turn.push(d); D.sound.tone(330, .02, { vol: .03 }); }
      }

      grid(api.w(), api.h()); var y0 = Math.floor(rows / 2), x0 = Math.floor(cols / 2); for (var i = 0; i < 5; i++) S.push({ x: x0 - i, y: y0 }); bug = { x: Math.min(cols - 2, x0 + 4), y: y0, t: 0 }; hud();
      api.onSize(function (w, h) { grid(w, h); draw(); });
      api.loop(function (dt) {
        time += dt; glad -= dt; pop.forEach(function (p) { p.t += dt; }); if (hold > 0) { hold -= dt; if (phase === 'go') { draw(); return; } }
        if (phase === 'go') {
          var v = Math.min(10, 5 + bugs * .07 + mods * .1); ducks.forEach(function (d) { d.t -= dt; }); bulge = bulge.map(function (d) { return d + dt * v * 1.9; }).filter(function (d) { return d < S.length; });
          if (extra) { extra.t -= dt; if (extra.t <= 0) { extra = null; nextX = time + 7 + api.rnd() * 6; } } else if (time > nextX && bugs > 3) { extra = spot(5); if (extra) { extra.k = S.length > 18 && api.rnd() < .5 ? 'cut' : 'mods'; extra.t = 8.5; D.sound.tone(980, .06, { vol: .05 }); } }
          if (grace > 0) { grace -= dt; if (turn.length) { f = 0; if (!step()) f = 1; } else f = 1; if (grace <= 0 && f >= 1) die(); }
          else { f += dt * v; if (f >= 1) { f -= 1; if (!step()) f = 1; } }
        } else if (phase === 'dead') { wait -= dt; if (wait <= 0) return done(); }
        draw();
      });
      api.swipe(api.box, go, 18);
      var KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', h: 'left', l: 'right', k: 'up', j: 'down', 'ф': 'left', 'в': 'right', 'ц': 'up', 'ы': 'down', 'р': 'left', 'д': 'right', 'л': 'up', 'о': 'down' };
      return {
        key: function (e) { var k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k) return false; if (!e.repeat) go(k); return true; },
        resume: function () { hold = .7; }, lang: hud,
        peek: function () { return { S: S, dir: dir, bug: bug, extra: extra, ducks: ducks, cols: cols, rows: rows, phase: phase, bugs: bugs, cm: cm }; } // для проверок
      };
    }
  });
})();
