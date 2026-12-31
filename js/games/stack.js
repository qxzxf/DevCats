/* Стек котов. Рука-курсор носит кота, ты отпускаешь. Башню держит настоящее равновесие */
(function () {
  'use strict';
  var D = window.DevCats, INK = Cat.INK, HT = 44;
  var NAMES = 'main init loadConfig connect getUser render helper utils doStuff doStuff2 tmp fixLater oldVersion newVersion finalFinal hack asdf foo bar callback process process2 retry retryAgain validate parse dontTouch magic wtf todo kick sleep recursion recursion recursion recursion'.split(' ');
  var COATS = ['ginger', 'black', 'tabby', 'white', 'british', 'calico', 'tux', 'siam'], WIDE = [112, 124, 104, 136, 92, 148, 84];

  /* кот-буханка вид спереди: ноль внизу посередине */
  function loaf(coat, w, eyes) {
    var c = Cat.COATS[coat], a = w / 2, d = 'M' + -a + ' -8Q' + -a + ' 0 ' + (-a + 9) + ' 0H' + (a - 9) + 'Q' + a + ' 0 ' + a + ' -8V-20Q' + a + ' -42 ' + (a - 22) + ' -42H' + (22 - a) + 'Q' + -a + ' -42 ' + -a + ' -20Z', m = '', x;
    if (c.kind === 'tabby') for (x = 34; x < a - 4; x += 12) m += '<path d="M' + x + ' -42v22M' + -x + ' -42v22" stroke="' + c.dark + '" stroke-width="5"/>';
    if (c.kind === 'patch') m = '<path d="M' + (a - 26) + ' -44H' + a + 'V-14Q' + (a - 26) + ' -12 ' + (a - 26) + ' -44z" fill="' + c.spot + '"/><path d="M' + -a + ' -44H' + (24 - a) + 'Q' + (30 - a) + ' -8 ' + -a + ' -10z" fill="' + c.dark + '"/>';
    if (c.kind === 'point') m = '<path d="M' + (a - 12) + ' -44H' + a + 'V0h-12zM' + -a + ' -44h12V0H' + -a + 'z" fill="' + c.dark + '" opacity=".75"/>';
    if (c.kind === 'tux') m = '<path d="M-20 -30H20V2H-20z" fill="' + c.belly + '"/>';
    var pw = c.kind === 'tux' || c.kind === 'tabby' ? c.belly : c.kind === 'point' ? c.dark : c.base, id = 'l' + coat + w;
    return '<path d="M' + (a - 6) + ' -12q22 6 19 -12" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/><path d="M' + (a - 6) + ' -12q22 6 19 -12" fill="none" stroke="' + (c.kind === 'point' ? c.dark : c.base) + '" stroke-width="6" stroke-linecap="round"/><path d="' + d + '" fill="' + c.base + '"/><clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + m + '</g><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '<g fill="' + pw + '" stroke="' + INK + '" stroke-width="3.5"><ellipse cx="-15" cy="-4" rx="10" ry="6.5"/><ellipse cx="15" cy="-4" rx="10" ry="6.5"/></g><g transform="translate(0 -26) scale(.4)">' + Cat.face(coat, eyes) + '</g>';
  }
  var HAND = '<path d="M-10 6V-24q0 -7 7 -7t7 7v16l1 -10q1 -6 7 -5t6 7l-1 9q2 -6 7 -4t5 7l-3 18q-2 14 -16 16h-10q-9 0 -14 -9l-13 -19q-3 -6 2 -9t10 1z" fill="#fff" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>';
  var GRAB = '<path d="M-20 -2q0 -9 8 -9q0 -8 8 -8q3 0 5 2q2 -4 7 -3q5 1 6 6q9 -1 9 8v10q0 18 -16 20h-10q-10 0 -14 -10z" fill="#fff" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M-4 -8v7M5 -9v8M13 -7v7" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
  function pic(body, w, h, ox, oy) { var i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w * 2 + '" height="' + h * 2 + '" viewBox="' + -ox + ' ' + -oy + ' ' + w + ' ' + h + '">' + body + '</svg>'); return { i: i, w: w, h: h, x: ox, y: oy }; }

  Play.add({
    id: 'stack', name: ['Стек котов', 'Cat Stack'],
    about: ['Отпусти кота ровно над башней.', 'Drop each cat right on top.'],
    rules: [['Рука носит кота. {Коснись экрана|Нажми пробел}: отпустит.', 'The hand carries a cat. {Tap|Press Space} to let go.'], ['Криво можно, но башня кренится. Клади следующего в другую сторону.', 'Crooked is fine, but the tower leans. Balance it out.'], ['Мимо башни: кот обиделся. Трое обиделись, и всё.', 'Miss the tower and he walks off. Three walk off and it’s over.']],
    pose: 'stack',
    ranks: [[0, ['Одинокий кот', 'Lone cat']], [5, ['Кучка', 'Pile']], [10, ['Очередь за кормом', 'Dinner queue']], [18, ['Рекурсия', 'Recursion']], [28, ['Переполнение стека', 'Stack overflow']], [42, ['Кошачий небоскрёб', 'Catscraper']]],
    format: function (n) { return [n + ' ' + D.plural(n, ['кот', 'кота', 'котов']), n + (n === 1 ? ' cat' : ' cats')]; },
    cover: function () {
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0H240V150H0z" fill="#8fc6dc"/><path d="M24 40q10 -14 24 -6q16 -10 24 6zM176 74q8 -12 20 -5q14 -8 20 5z" fill="#fff"/><path d="M0 138H240V150H0z" fill="#c47f45"/><g transform="translate(118 140)">' + loaf('british', 136, 'half') + '</g><g transform="translate(126 96)">' + loaf('ginger', 112, 'wide') + '</g><g transform="translate(150 47) rotate(-9)">' + loaf('tux', 100, 'open') + '</g><g transform="translate(196 28) rotate(-14)">' + HAND + '</g></svg>';
    },

    start: function (api) {
      var cv = api.canvas(), g = cv.g, still = api.reduced, S = [], lives = 3, state = 'hold', time = 0, cam = 0, cur = null, next = null, hx = 0, ph = api.rnd() * 6, drop = 0, vy = 0, combo = 0, lean = 0, weak = -1, side = 0, bits = [], msg = '', msgT = 0, wait = 0, high = 0, gone = [], ripple = 0, perfect = 0, first = true;
      var PIC = {}, hand = pic(HAND, 80, 80, 40, 40), grab = pic(GRAB, 80, 80, 40, 40);
      function img(c, eyes) { var k = c.coat + c.w + eyes; return PIC[k] = PIC[k] || pic(loaf(c.coat, c.w, eyes), c.w + 44, 74, c.w / 2 + 18, 66); }
      function born(n) { var c = { coat: COATS[(n * 3 + D.hash('s' + n)) % COATS.length], w: Math.round(WIDE[n < 3 ? 0 : api.rnd(WIDE.length)] * Math.max(.54, 1 - Math.max(0, n - 6) * .017)), n: n, x: 0, name: n < 30 ? NAMES[n] : 'recursion' }; ['half', 'wide', 'closed', 'happy'].forEach(function (e) { img(c, e); }); return c; }
      function hud() { api.hud(api.L(['Котов в стеке: ', 'Cats in the stack: ']) + S.length, '♥♥♥'.slice(0, lives) + '···'.slice(0, 3 - lives)); }
      function say(q) { msg = api.L(q); msgT = 1.5; }
      function top() { return S.length * HT; }

      /* перевес: какой кот держит верх хуже всех и насколько */
      function balance() {
        var m = 0, mx = 0, r = 0, at = -1, sd = 0;
        for (var i = S.length - 1; i >= 0; i--) {
          if (m) { var off = mx / m - S[i].x, k = Math.abs(off) / (S[i].w * .33); if (k > r) { r = k; at = i; sd = off > 0 ? 1 : -1; } }
          m += S[i].w; mx += S[i].w * S[i].x;
        }
        var b = Math.abs(mx / m) / 92; if (S.length > 1 && b > r) { r = b; at = -1; sd = mx > 0 ? 1 : -1; }
        lean = r; weak = at; side = sd;
      }
      function sway(i) { var n = S.length, k = (i + 1) / Math.max(4, n), a = still ? 0 : Math.max(0, lean - .45) * 17 + Math.min(5, n * .12); return Math.sin(time * 1.7) * a * k * k + side * Math.max(0, lean - .55) * 16 * k * k; }

      function pace() { return 1.55 + Math.min(3.4, S.length * .085); } // выше башня, резвее рука
      function release() {
        if (state !== 'hold') return; state = 'drop'; drop = 0; vy = 0; first = false; cur.x = hx; D.sound.noise(.04, 1400, .25);
      }
      function land() {
        var n = S.length, tx = n ? S[n - 1].x + sway(n - 1) : 0, half = n ? S[n - 1].w / 2 : 96, d = cur.x - tx;
        if (Math.abs(d) > half - 2) return miss(d);
        var ok = n && Math.abs(d) < 7; if (ok) d = 0; if (!n && Math.abs(d) < 12) d = 0;
        cur.x = (n ? S[n - 1].x : 0) + d; S.push(cur); high = Math.max(high, S.length); ripple = 1; api.buzz(ok ? 25 : 14); D.sound.noise(.07, 380, .7);
        if (ok) { combo++; perfect++; D.sound.tone(520 * Math.pow(1.122, Math.min(9, combo)), .13, { type: 'triangle', vol: .12 }); if (combo % 3 === 0) { S.forEach(function (c) { c.x *= .55; }); say(['Три подряд. Башня выпрямилась', 'Three in a row. The tower straightens']); D.sound.chirp(); } else say(['Ровно', 'Spot on']); } else { combo = 0; if (S.length % 7 === 3) D.sound.chirp(); }
        balance(); hud();
        if (S.length === 10 || S.length === 20 || S.length === 30) api.cat(['stack', 'stare', 'panic'][S.length / 10 - 1]);
        if (lean > 1) return fall(); if (lean > .72) { say(side > 0 ? ['Кренится вправо, клади левее', 'Leaning right, go left'] : ['Кренится влево, клади правее', 'Leaning left, go right']); D.sound.tone(170, .22, { type: 'sawtooth', vol: .04, to: 140 }); }
        take();
      }
      function take() { cur = next || born(S.length); cur.n = S.length; cur.name = S.length < 30 ? NAMES[S.length] : 'recursion'; next = born(S.length + 1); state = 'hold'; }
      function miss(d) {
        lives--; combo = 0; var s = d > 0 ? 1 : -1; bits.push({ c: cur, x: cur.x, y: top(), vx: s * 95, vy: 60, r: 0, w: s * 2.6 }); api.sfx.bad(); api.buzz([30, 30, 30]); say([['Обиделся и ушёл', 'Offended, walked off'], ['Второй тоже ушёл', 'There goes another'], ['И этот. Больше котов нет', 'Him too. No cats left']][2 - lives]); hud();
        if (!lives) { state = 'end'; wait = 1.5; api.cat('judge'); } else { state = 'rest'; wait = .55; }
      }
      function fall() {
        state = 'fall'; wait = 2.3; var k = weak + 1; gone = S.splice(k); D.sound.noise(.35, 500, .8); api.buzz([40, 30, 40, 30, 120]); api.sfx.lose(); api.cat('panic');
        gone.forEach(function (c, i) { bits.push({ c: c, x: c.x + sway(k + i), y: (k + i) * HT, vx: side * (34 + i * 15), vy: 30 + i * 9, r: 0, w: side * (.5 + i * .16) }); });
      }
      function done() {
        var n = high, t = gone.length, ru = D.plural, kots = ['кот', 'кота', 'котов'], kotov = ['кота', 'котов', 'котов'];
        var last = S.concat(gone).slice(-5).reverse().map(function (c) { return [c.name, c.n + 1]; }), bad = t ? weak < 0 ? null : S[weak] : null;
        api.end({
          score: n, coat: 'ginger', pose: n >= 18 ? 'stack' : t ? 'liquid' : 'judge',
          title: t ? ['Стек из ' + n + ' ' + ru(n, kotov) + ' рухнул', 'A stack of ' + n + (n === 1 ? ' cat' : ' cats') + ' came down'] : ['Стек из ' + n + ' ' + ru(n, kotov) + ' устоял', 'A stack of ' + n + (n === 1 ? ' cat' : ' cats') + ' still stands'],
          text: t ? [(bad ? 'Не удержал кот №' + (bad.n + 1) + ', ' + bad.name + '(): верх перевесило ' : 'Всю башню перевесило ') + (side > 0 ? 'вправо' : 'влево') + '. Все приземлились на лапы.', (bad ? 'Cat #' + (bad.n + 1) + ', ' + bad.name + '(), couldn’t hold it: too much weight on the ' : 'The whole tower had too much weight on the ') + (side > 0 ? 'right' : 'left') + '. Everyone landed on their feet.'] : ['Трое промахнулись мимо башни и ушли. Остальные сидят, им нормально.', 'Three missed the tower and walked off. The rest are sitting there, quite happy.'],
          rows: [[['Идеально ровно', 'Placed dead center'], [perfect + ' ' + ru(perfect, ['раз', 'раза', 'раз']), perfect + (perfect === 1 ? ' time' : ' times')]], [['Обиделись и ушли', 'Walked off'], [3 - lives + ' ' + ru(3 - lives, kots), 3 - lives + (lives === 2 ? ' cat' : ' cats')]]],
          share: ['Стек из ' + n + ' ' + ru(n, kotov) + (t ? ', и он переполнился' : ', стоит до сих пор'), 'Built a stack of ' + n + (n === 1 ? ' cat' : ' cats') + (t ? ' and it overflowed' : ', still standing')], trace: last, crash: t ? 1 : 0
        });
      }

      /* ---------- рисуем ---------- */
      function sky(h) { // высота в котах → цвет
        var C = [[143, 198, 220], [104, 150, 214], [48, 66, 140], [14, 16, 48]], k = Math.max(0, Math.min(2.999, h / 14)), i = Math.floor(k), f = k - i; return 'rgb(' + [0, 1, 2].map(function (z) { return Math.round(C[i][z] + (C[i + 1][z] - C[i][z]) * f); }).join() + ')';
      }
      function draw() {
        var W = cv.w, H = cv.h, s = Math.max(.52, Math.min(1.35, Math.min(H / 390, W / 316))), flat = H < 250, cx = W / 2, by = H - 26 * s, Y = function (y) { return by - (y - cam) * s; }, i, k;
        g.fillStyle = sky(cam / HT); g.fillRect(0, 0, W, H);
        for (i = 0; i < 26; i++) { // облака, потом звёзды и спутник: стоят в мире на своих местах
          var wy = 150 + i * 88, yy = Y(wy * .82 + cam * .18), xx = (D.hash('c' + i) % 1000) / 1000 * W; if (yy < -40 || yy > H + 40) continue;
          if (i < 15) { g.fillStyle = 'rgba(255,255,255,' + (i < 9 ? .85 : .5) + ')'; g.beginPath(); g.ellipse(xx, yy, 40 * s, 11 * s, 0, 0, 7); g.ellipse(xx - 14 * s, yy - 9 * s, 16 * s, 12 * s, 0, 0, 7); g.ellipse(xx + 11 * s, yy - 12 * s, 20 * s, 15 * s, 0, 0, 7); g.fill(); } else { g.fillStyle = '#fff'; for (k = 0; k < 7; k++) g.fillRect((xx + k * 97 * s) % W, yy + (D.hash('z' + i + k) % 60) * s, 2, 2); }
        }
        if (Y(0) < H + 200) { g.fillStyle = '#c47f45'; g.fillRect(0, Y(-12), W, H); g.fillStyle = INK; g.fillRect(0, Y(-12), W, 3); g.fillStyle = '#ddd3b6'; g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(cx - 100 * s, Y(0), 200 * s, 13 * s); g.strokeRect(cx - 100 * s, Y(0), 200 * s, 13 * s); g.fillStyle = '#8d8770'; for (i = -8; i < 8; i++) g.fillRect(cx + (i * 12 + 2) * s, Y(-4), 8 * s, 5 * s); }
        ripple = Math.max(0, ripple - .06);
        g.textAlign = 'left'; g.font = Math.max(13, 15 * s) + 'px VGA, monospace';
        for (i = S.length - 1; i >= 0; i--) { // сверху вниз: уши нижнего поверх верхнего
          var c = S[i], y = Y(i * HT); if (y < -60 || y > H + 80) continue; var q = ripple * Math.max(0, 1 - (S.length - 1 - i) * .22) * Math.sin(ripple * 7) * .13, e = lean > .72 && i >= weak ? 'wide' : i === S.length - 1 ? 'half' : (i * 7 + Math.floor(time / 3)) % 9 ? 'half' : 'closed';
          sprite(img(c, e), cx + (c.x + sway(i)) * s, y, s, 0, 1 + q, 1 - q);
          if (W > 250) { g.fillStyle = cam / HT > 22 ? '#cfe3ff' : INK; g.globalAlpha = .75; var nm = c.name + '()', nw = g.measureText(nm).width, mid = cx + (c.x + sway(i)) * s, half = (c.w / 2 + 26) * s, lx = mid + half + nw < W - 4 ? mid + half : mid - half - nw; if (lx > 4) g.fillText(nm, lx, y - 14 * s); g.globalAlpha = 1; }
        }
        bits.forEach(function (b) { sprite(img(b.c, 'wide'), cx + b.x * s, Y(b.y), s, b.r, 1, 1); });
        if (cur && (state === 'hold' || state === 'drop')) {
          var hy = Y(top() + lift(flat)), dx = cx + (state === 'hold' ? hx : cur.x) * s, sw = state === 'hold' && !still ? Math.cos(ph) * .13 : 0;
          if (state === 'hold') { g.setLineDash([3, 7]); g.strokeStyle = cam / HT > 22 ? 'rgba(255,255,255,.5)' : 'rgba(33,27,40,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(dx, hy + 6); g.lineTo(dx, Y(top())); g.stroke(); g.setLineDash([]); }
          sprite(img(cur, state === 'hold' ? 'half' : 'wide'), dx, state === 'hold' ? hy : hy + drop * s, s, sw, 1, 1); sprite(state === 'hold' ? grab : hand, cx + hx * s + 2 * s, hy - 70 * s, s, 0, 1, 1);
        }
        if (msgT > 0 || first) { var tx = first ? api.L(['Коснись, чтобы отпустить', 'Tap to let go']) : msg; g.font = '700 ' + Math.max(17, Math.min(24, 20 * s)) + 'px PTN, sans-serif'; g.textAlign = 'center'; var tw = g.measureText(tx).width + 22, wide = W > H * 1.25, tc = wide ? Math.max(tw / 2 + 14, cx - 250 * s) : cx, ty = first ? wide ? H * .5 : H * .74 : wide ? H * .5 : 34; g.globalAlpha = first ? 1 : Math.min(1, msgT * 3); g.fillStyle = INK; g.fillRect(tc - tw / 2, ty - 20, tw, 30); g.fillStyle = '#fcfc54'; g.fillText(tx, tc, ty + 2); g.globalAlpha = 1; }
      }
      function lift(flat) { return flat ? 92 : 128; }
      function sprite(p, x, y, s, r, sx, sy) { if (!p.i.complete) return; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s * sy); g.drawImage(p.i, -p.x, -p.y, p.w, p.h); g.restore(); }

      cur = born(0); next = born(1); hud();
      api.onSize(draw);
      api.loop(function (dt) {
        time += dt; msgT -= dt; var flat = cv.h < 250, s = Math.max(.52, Math.min(1.35, Math.min(cv.h / 390, cv.w / 316)));
        var want = state === 'fall' ? Math.max(0, S.length * HT - 90) : Math.max(0, top() - (cv.h / s) * (flat ? .22 : .42) + 30); cam += (want - cam) * Math.min(1, dt * (state === 'fall' ? 2.4 : 5));
        if (state === 'hold') { ph += dt * pace(); hx = Math.sin(ph) * Math.min(136, cv.w / 2 / s - 50); }
        else if (state === 'drop') { vy += 1500 * dt; drop += vy * dt; if (drop >= lift(flat)) land(); }
        else if (state === 'rest') { wait -= dt; if (wait <= 0) take(); }
        else { wait -= dt; if (wait <= 0) return done(); }
        bits = bits.filter(function (b) { b.vy -= 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; return (b.y - cam) * s > -260; });
        draw();
      });
      api.box.addEventListener('pointerdown', function (e) { e.preventDefault(); release(); });
      return { key: function (e) { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { if (!e.repeat) release(); return true; } return false; }, lang: hud, peek: function () { return { S: S, hx: hx, ph: ph, state: state, lean: lean, side: side, w: cur && cur.w, v: pace() * 136 }; } };
    },

    detail: function (o) {
      if (!o.trace) return ''; var L = D.L;
      return '<div class="st-trace"><b' + (o.crash ? '' : ' class="ok"') + '>' + (o.crash ? 'RangeError: Maximum cat stack size exceeded' : 'Process finished with exit code 0') + '</b>' + o.trace.map(function (q) { return '<span>&nbsp;&nbsp;at ' + D.esc(q[0]) + ' (' + L(['кот', 'cat']) + ':' + q[1] + ')</span>'; }).join('') + (o.score > o.trace.length ? '<span>&nbsp;&nbsp;' + L(['… и ещё ' + (o.score - o.trace.length), '… ' + (o.score - o.trace.length) + ' more']) + '</span>' : '') + '</div>';
    }
  });
})();
