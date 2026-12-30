/* Новогодний кабинет: гирлянда, на которой играют, отсчёт на календаре, полночь и ёлка из хлама.
   Подключается после app.js и только в сезон (Season.on). stop() убирает всё и возвращает календарь как был. */
(function () {
  'use strict';
  var D = window.DevCats, room = D.room, L = D.L, reduced = D.reduced, YEAR = Season.year;
  var $ = function (i) { return document.getElementById(i); };
  var M = D.mem.decor; if (!M || M.y !== YEAR) M = D.mem.decor = { y: YEAR, got: [] };
  var timers = {}, undo = [];
  function later(k, fn, ms) { clearTimeout(timers[k]); timers[k] = setTimeout(fn, ms); }
  function on(ev, fn) { undo.push(D.on(ev, fn)); }
  function put(s, v) { return L(s).replace(/\{(\w+)\}/g, function (a, k) { return v[k]; }); }
  function div(cls, html, tag) { var e = document.createElement(tag || 'div'); e.className = cls; if (html) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; }
  function rect(q) { var e = document.querySelector(q), r = e && e.getBoundingClientRect(); return r && r.width ? r : null; }
  function focus() { return room.hasAttribute('data-focus'); }

  var T = {
    group: ['Музыкальная гирлянда. Стрелки выбирают лампочку, Enter играет', 'Musical string lights. Arrow keys pick a bulb, Enter plays it'],
    bulb: ['Лампочка {n}, {k}', 'Bulb {n}, {k}'], next: [', следующая', ', next one'], dead: [', не горит', ', not lit'], burnt: [', сгоревшая', ', burnt out'],
    box: ['Сменить мелодию. Сейчас {s}', 'Change the tune. Now: {s}'],
    ask: ['Тронь лампочку. Мне лень', 'Touch a bulb. I can’t be bothered'],
    on: ['Звук включён.', 'Sound is on.'], onTouch: ['Звук включён. Не слышно? Телефон на беззвучном.', 'Sound is on. Can’t hear it? Your phone is on silent.'], off: ['Выключить', 'Turn it off'],
    mute: ['Звук выключен, гирлянда играет молча.', 'Sound is off, so the lights play in silence.'], unmute: ['Включить', 'Turn it on'],
    dark: ['Тут всё последовательно: сгорела одна, молчит весь кусок', 'They’re wired in series: one died, the whole section went quiet'],
    found: ['Вот она, сгоревшая. Вкрути новую', 'That’s the dead one. Screw in a new one'],
    fixed: ['Горит. Единая точка отказа устранена', 'It’s alive. Single point of failure removed'],
    lamp: ['Запасную беру на шапку', 'I’m keeping the spare on my hat'],
    done: ['Сыграно. Фальшивых нот: {w}. {c}', 'Done. Wrong notes: {w}. {c}'],
    c0: ['Подозрительно, проверь тесты', 'Suspicious. Check your tests'], c1: ['В проде сойдёт', 'Good enough for prod'], c2: ['Назовём это ремиксом', 'Let’s call it a remix'],
    go: ['Дальше {s}', 'Next up: {s}'], all: ['Репертуар кончился. Дальше импровизация', 'That’s the whole repertoire. Improvise from here'],
    cat: [['ещё', 'more'], ['мр-р', 'mrr'], ['в ноты попал, уже хорошо', 'you hit the notes, that’s something']],
    waltz: ['«Собачий вальс». В Японии он называется «Наступил на кошку». Кот в курсе', 'In Russia this is the Dog Waltz. In Japan it’s “I Stepped on the Cat”. The cat knows'],
    ow: ['АЙ', 'OW'], hurt: ['Собачий. При мне', 'A dog waltz. In front of me']
  };

  /* ---------- мелодии ----------
     Буква — нота (маленькая октавой выше, B — си-бемоль), цифра — длина в восьмых.
     Всё в фа мажоре, поэтому каждая лампочка всегда звучит одинаково. Все три мелодии — общественное достояние:
     Джеймс Пирпонт, 1857; Леонид Бекман (1872–1939), 1905; шотландская народная, напечатана в 1799-м. */
  var STEP = { C: 72, D: 74, E: 76, F: 77, G: 79, A: 81, B: 82, c: 84, d: 86, e: 88, f: 89 };
  var SING = { 0: ['до', 'C'], 2: ['ре', 'D'], 4: ['ми', 'E'], 5: ['фа', 'F'], 7: ['соль', 'G'], 9: ['ля', 'A'], 10: ['си', 'Bb'] };
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function tune(name, ms, up, bar, chords, s) {
    return { name: name, ms: ms, up: up, bar: bar, chords: chords.split(' '), n: s.split(/[\s|]+/).map(function (x) { return [STEP[x[0]], +x.slice(1)]; }) };
  }
  var TUNES = [
    tune(['«Jingle Bells»', '“Jingle Bells”'], 165, 0, 8, 'F F F F B F C F', 'A2 A2 A4|A2 A2 A4|A2 c2 F3 G1|A8|B2 B2 B3 B1|B2 A2 A2 A1 A1|c2 c2 B2 G2|F8'),
    tune(['«В лесу родилась ёлочка»', '“V lesu rodilas yolochka”'], 300, 1, 4, 'F F C F B F F F', 'C1|A1 A1 G1 A1|F1 C1 C1 C1|A1 A1 B1 G1|c3 c1|D1 D1 B1 B1|A1 G1 F1 C1|A1 A1 G1 A1|F3'),
    tune(['«Auld Lang Syne»', '“Auld Lang Syne”'], 215, 2, 8, 'F C F B F C B F', 'C2|F3 F1 F2 A2|G3 F1 G2 A2|F3 F1 A2 c2|d6 d2|c3 A1 A2 F2|G3 F1 G2 A2|F3 D1 D2 C2|F6')
  ];
  var CHORD = { F: [65, 69, 72], B: [65, 70, 74], C: [64, 67, 70] };
  var WALTZ = [86, 84, 77, 81, 81, 86, 84, 77]; // ре до фа ля ля, ре до фа

  /* ---------- звук ---------- */
  var bus, frozen = 0, told = 0;
  /* музыкальная шкатулка: основной тон, тихая октава и короткий звон железа */
  function bell(m, vol, at) {
    var a = D.sound.audio(); if (!a) return;
    if (a.state === 'running') frozen = 0; else at = frozen++ * .08; // айфон пустит звук, только когда палец поднимут: сыграем по очереди
    if (!bus) { bus = a.createDynamicsCompressor(); bus.connect(a.destination); }
    var f = hz(m), n = a.currentTime + (at || 0) + .003;
    [[1, 1, 1.5], [2, .16, .8], [5.4, .09, .1]].forEach(function (p) {
      var o = a.createOscillator(), g = a.createGain();
      o.frequency.value = f * p[0]; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol * p[1], n + .004); g.gain.exponentialRampToValueAtTime(.0001, n + p[2]);
      o.connect(g).connect(bus); o.start(n); o.stop(n + p[2] + .02);
    });
  }
  function setSound(v) { D.mem.sound = v; D.save(); $('kSound').setAttribute('aria-pressed', v); D.emit('sound', v); $('toast').classList.remove('on'); }
  /* тронул лампочку, значит, хочет услышать. Но если звук выключали руками, спрашиваем */
  function wake() {
    if (D.sound.on() || told) return;
    told = 1;
    if (D.mem.sound === false) { D.toast(L(T.mute), 6000, [[L(T.unmute), function () { setSound(true); }]]); return; }
    setSound(true); D.toast(L(matchMedia('(pointer:coarse)').matches ? T.onTouch : T.on), 6000, [[L(T.off), function () { setSound(false); }]]);
  }

  /* ---------- гирлянда ---------- */
  var COLORS = ['#e4502f', '#ffd12e', '#35c13c', '#4a9fe0', '#f08a24', '#fffdf4'];
  var ALL = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84, 86, 88, 89], CUTS = [4, 7, 11], DEAD = [72, 74, 76], BURNT = 76;
  var gar = div('dc-gar'), wire, box, bulbs = [], gap = 40, under = false, cur = 0, pos = 0, miss = 0, next = -1, party = null, heard = [];
  gar.style.position = 'absolute'; gar.setAttribute('role', 'group');
  var BULB = '<i></i><svg viewBox="0 0 32 50" aria-hidden="true"><path class="ray" d="M4 47l-6 7M16 54v9M28 47l6 7"/><path class="cap" d="M10 2h12v14H10z"/><path class="glass" d="M16 48C7 41 4 32 5 24Q6 15 16 15Q26 15 27 24C28 32 25 41 16 48Z"/><path class="core" d="M11 24q-2 7 1 13"/></svg><b></b>';

  function build() {
    var W = innerWidth, H = innerHeight, hull = rect('.hull'), kb = rect('#keyboard'), cal = rect('#calendar'), sw = rect('#light'), cat = rect('#cat');
    under = H > W; gar.hidden = !hull || focus() && (under || H < 480);
    if (gar.hidden) return;
    var x0, x1, y, h, b, sag, bw, parts, list, low, high, n, off = room.getBoundingClientRect().top;
    if (under) {
      var band = (kb ? kb.top : hull.bottom + 40) - hull.bottom;
      x0 = hull.left + 6; bw = W < 400 ? 40 : 52; x1 = hull.right - 4 - bw; y = hull.bottom - 7;
      n = Math.max(9, Math.min(15, Math.floor((x1 - x0) / 46))); high = Math.min(14, 3 + n); low = Math.max(0, high - n + 1);
      gap = (x1 - x0) / n; b = Math.min(27, gap * .62, (band + 4) / 1.56); sag = Math.min(12, band * .22); h = band + 22;
      parts = [[x0, x1, ALL.slice(low, high + 1), low]];
    } else {
      x0 = cal && cal.top < 60 ? cal.right + 10 : -8; bw = H < 480 ? 40 : 52; x1 = (sw && sw.top < 60 ? sw.left - 12 : W - 14) - bw; y = H < 480 ? 3 : 7;
      var cx = W / 2, g = Math.max(20, (cat ? cat.width : 300) * .16), min = H < 480 ? 40 : 54;
      low = 7 - Math.max(3, Math.min(7, Math.floor((cx - g - x0) / min))); high = 6 + Math.max(6, Math.min(8, Math.floor((x1 - cx - g) / min)));
      gap = Math.min((cx - g - x0) / (7 - low), (x1 - cx - g) / (high - 6)); b = Math.min(H < 480 ? 17 : 28, gap * .6); sag = H < 480 ? 9 : 24; h = sag + b * 1.6 + 22;
      parts = [[x0, cx - g, ALL.slice(low, 7), low], [cx + g, x1, ALL.slice(7, high + 1), 7]];
    }
    gar.classList.toggle('under', under); gar.style.cssText = 'position:absolute;left:0;width:' + W + 'px;top:' + Math.round(y - 8 - off) + 'px;height:' + Math.round(h) + 'px;--b:' + b.toFixed(1) + 'px';
    var d = '', pegs = [], old = {}; bulbs.forEach(function (q) { old[q.m] = q; }); list = [];
    parts.forEach(function (p, k) {
      var step = (p[1] - p[0]) / p[2].length, xa = p[0], from = 0;
      if (k) d += 'Q' + (parts[0][1] + p[0]) / 2 + ' 14 ' + p[0].toFixed(1) + ' 8';
      else d = 'M' + p[0].toFixed(1) + ' 8';
      p[2].forEach(function (m, i) {
        var last = i === p[2].length - 1;
        if (!last && CUTS.indexOf(p[3] + i + 1) < 0) return;
        var xb = p[0] + step * (i + 1), c = i + 1 - from, s = sag * Math.min(1, .55 + c * .12), j;
        d += 'Q' + ((xa + xb) / 2).toFixed(1) + ' ' + (8 + s * 2).toFixed(1) + ' ' + xb.toFixed(1) + ' 8'; pegs.push(xa, xb);
        for (j = from; j <= i; j++) { var t = (j - from + .5) / c; list.push({ m: p[2][j], x: xa + (xb - xa) * t, y: 8 + 4 * s * t * (1 - t) }); }
        xa = xb; from = i + 1;
      });
    });
    var end = x1 + bw / 2; d += 'Q' + (x1 + 6) + ' 13 ' + end + ' 13';
    wire.innerHTML = '<path d="' + d + '"/><path d="' + d + '"/><path d="' + d + '"/><path d="' + d + '" pathLength="1"/>' + pegs.filter(function (x, i) { return x > 0 && pegs.indexOf(x) === i; }).map(function (x, i) {
      return under ? '<rect x="' + (x - 9).toFixed(1) + '" y="0" width="18" height="11" rx="1.5" transform="rotate(' + (i % 2 ? 7 : -9) + ' ' + x.toFixed(1) + ' 6)"/>' : '<circle cx="' + x.toFixed(1) + '" cy="6" r="5"/>';
    }).join('');
    box.style.left = Math.round(x1 + 2) + 'px'; box.style.width = bw - 4 + 'px'; box.classList.toggle('sm', bw < 50);
    bulbs = list.map(function (q, i) {
      var o = old[q.m], e = o ? o.el : div('dc-bulb', BULB, 'button'); delete old[q.m];
      q.el = e; q.dead = DEAD.indexOf(q.m) >= 0; e.style.cssText = 'left:' + q.x.toFixed(1) + 'px;top:' + (q.y - 2).toFixed(1) + 'px;--c:' + COLORS[ALL.indexOf(q.m) % 6] + ';--t:' + [-5, 4, -2, 6, -4, 3][i % 6] + 'deg;--w:' + (i * .7 % 3.2).toFixed(1) + 's';
      gar.insertBefore(e, box); return q;
    });
    Object.keys(old).forEach(function (m) { old[m].el.remove(); });
    gar.classList.toggle('calm', focus()); if ('inert' in gar) gar.inert = focus();
    if (!focus() && next < 0 && !party || focus()) hint();
    else mark();
  }
  function idx(m) { for (var i = 0; i < bulbs.length; i++) if (bulbs[i].m === m) return i; return -1; }

  /* какая лампочка следующая. Если она в мёртвом куске, зовём к сгоревшей */
  function hint() {
    var t = TUNES[cur], i = -1;
    if (t && !focus()) { i = idx(t.n[pos][0]); if (i >= 0 && bulbs[i].dead && !M.fixed) i = idx(BURNT); }
    next = i; mark();
  }
  function mark() {
    var t = TUNES[cur], at = next >= 0 ? next : 0, k = 0;
    if (t && next >= 0 && !(bulbs[next].dead && !M.fixed)) while (t.n[pos + k] && t.n[pos + k][0] === bulbs[next].m) k++;
    bulbs.forEach(function (b, i) {
      var c = b.el.classList, dark = b.dead && !M.fixed, w = SING[b.m % 12];
      c.toggle('dead', dark); c.toggle('burnt', dark && b.m === BURNT); c.toggle('next', i === next); b.el.tabIndex = i === at ? 0 : -1;
      b.el.lastChild.textContent = i === next && k > 1 ? k : '';
      b.el.dataset.n = L(w); b.el.setAttribute('aria-label', put(T.bulb, { n: i + 1, k: L(w) }) + (dark ? L(b.m === BURNT ? T.burnt : T.dead) : i === next ? L(T.next) : ''));
    });
    if (wire.children[3]) wire.children[3].style.strokeDasharray = (t ? pos / t.n.length : 0) + ' 1';
    box.lastChild.textContent = cur + 1; box.setAttribute('aria-label', put(T.box, { s: t ? L(t.name) : '—' }));
  }

  function flash(b, big) {
    if (reduced) { b.el.classList.add('hit'); setTimeout(function () { b.el.classList.remove('hit'); }, 260); return; }
    var t = getComputedStyle(b.el).getPropertyValue('--t'), k = big ? 1.4 : 1.28;
    b.el.animate([{ transform: 'rotate(' + t + ')' }, { transform: 'rotate(calc(' + t + ' * -3)) scale(' + k + ')', offset: .25 }, { transform: 'rotate(calc(' + t + ' * 2)) scale(1.05)', offset: .6 }, { transform: 'rotate(' + t + ')' }], { duration: 520, easing: 'ease-out' });
    b.el.firstChild.animate([{ opacity: .75, transform: 'scale(1.5)' }, { opacity: .2, transform: 'none' }], { duration: 520, easing: 'ease-out' });
    var s = div('dc-note', '', 'span'); s.textContent = b.el.dataset.n; s.style.left = b.x + 'px'; s.style.top = b.y + 'px'; gar.appendChild(s); setTimeout(function () { s.remove(); }, 700);
  }
  function look(b) { var r = gar.getBoundingClientRect(); D.lookAt(r.left + b.x, r.top + b.y + 20); }

  function strike(i, tap, at) {
    var b = bulbs[i], t = TUNES[cur];
    if (party) party();
    if (b.dead && !M.fixed) { dud(b, tap); return; }
    flash(b); bell(b.m, tap ? .2 : .14, at); D.buzz(8); look(b);
    heard.push(b.m); if (heard.length > WALTZ.length) heard.shift();
    if (tap && heard.join() === WALTZ.join()) { heard = []; waltz(); return; }
    if (!t || next < 0) return;
    if (b.m === t.n[pos][0]) { if (++pos >= t.n.length) finish(); else hint(); } else if (tap) miss++;
  }

  /* ---------- перегорела ---------- */
  function dud(b, tap) {
    if (!tap) return;
    if (b.m === BURNT) { repair(b); return; }
    D.sound.noise(.05, 700, .3); if (!reduced) b.el.animate([{ transform: 'rotate(8deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], { duration: 260 });
    D.toast(L(T.dark), 3600);
  }
  function repair(b) {
    if (!b.el.classList.contains('out')) {
      var c = b.el.cloneNode(true); c.className = 'dc-bulb dead burnt fall'; c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); gar.appendChild(c); setTimeout(function () { c.remove(); }, 900);
      b.el.classList.add('out'); D.sound.noise(.08, 3200, .3); later('tink', function () { D.sound.noise(.12, 5200, .4); }, 620); D.toast(L(T.found), 5000); return;
    }
    b.el.classList.remove('out'); M.fixed = 1; D.save(); room.classList.add('dc-lamp');
    var run = bulbs.filter(function (q) { return q.dead; }).reverse(); // ток идёт от новой к краю
    run.forEach(function (q) { q.el.classList.add('wait'); }); hint();
    run.forEach(function (q, i) { setTimeout(function () { q.el.classList.remove('wait'); flash(q, 1); bell(q.m, .18); }, 160 * i); });
    D.toast(L(T.fixed), 4200); react('cable', 5200, T.lamp);
  }

  /* ---------- кот ---------- */
  /* кот, который сейчас должен лежать на мониторе: по адресу или кот дня */
  function real() {
    var h = location.hash.slice(1).split('/'), p = D.byId(h[0]), q = p || D.today();
    return [q.pose, p && Cat.COATS[h[1]] ? h[1] : D.defaultCoat(q.id), D.prop(q)];
  }
  var acting = false, mine = false;
  function pose(p, coat, pr) { mine = true; D.setCat(p, coat, pr); mine = false; }
  function free() { return D.mode() === 'cat' && !room.classList.contains('lasing') && !room.classList.contains('off'); }
  function react(p, ms, words) {
    if (!free()) return;
    var r = real(); if (r[0] === 'missing') return;
    pose(p, r[1]); acting = true; if (words && D.bubble) D.bubble(L(words), Math.min(ms, 2800));
    later('cat', calmCat, ms);
  }
  function calmCat() { clearTimeout(timers.cat); if (!acting) return; acting = false; if (free()) { var r = real(); pose(r[0], r[1], r[2]); } }

  /* ---------- доиграл ---------- */
  function finish() {
    var t = TUNES[cur], w = miss; M.got[cur] = 1; D.save(); next = -1; mark();
    D.toast(put(T.done, { w: w, c: L(w ? w < 9 ? T.c1 : T.c2 : T.c0) }), 5200);
    react('belly', 9000, T.cat[cur % 3]);
    play(t, function () {
      pos = miss = 0; cur = (cur + 1) % TUNES.length; hint();
      var all = TUNES.every(function (q, i) { return M.got[i]; });
      if (all && !M.all) { M.all = 1; D.save(); D.toast(L(T.all), 4200); } else D.toast(put(T.go, { s: L(TUNES[cur].name) }), 3000);
    });
  }
  /* гирлянда играет сама: разбег по всем лампочкам, потом вся мелодия с аккордами. then() в конце или когда перебили */
  function play(t, then) {
    var lit = bulbs.map(function (b, i) { return i; }).filter(function (i) { return !bulbs[i].dead || M.fixed; }), q = [], at = 0;
    if (party) party();
    lit.concat(lit.slice(0, -1).reverse()).forEach(function (i) { q.push([at, bulbs[i].m, .1]); at += 55; });
    at += 420; var t0 = at, beat = 0;
    t.n.forEach(function (n) { q.push([at, n[0], .2]); at += n[1] * t.ms; beat += n[1]; });
    t.chords.forEach(function (c, i) { [0, 1, 2, 1].forEach(function (k, j) { var w = t0 + (t.up + i * t.bar + j * t.bar / 4) * t.ms; if (w < at) q.push([w, CHORD[c][k], .05, 1]); }); });
    q.sort(function (a, b) { return a[0] - b[0]; });
    var i = 0, start = performance.now(); gar.classList.add('party');
    D.catEl.style.setProperty('--beat', t.ms * (t.bar > 4 ? 4 : 2) + 'ms'); D.catEl.classList.add('dc-bob');
    party = function () { clearTimeout(timers.party); party = null; gar.classList.remove('party'); D.catEl.classList.remove('dc-bob'); then(); };
    (function step() {
      var now = performance.now() - start;
      while (i < q.length && q[i][0] <= now + 8) { var e = q[i++], b = bulbs[idx(e[1])]; bell(e[1], e[2]); if (!e[3] && b) { flash(b); look(b); } }
      if (i < q.length) later('party', step, Math.max(4, q[i][0] - now)); else later('party', function () { if (party) party(); }, 900);
    })();
  }
  function waltz() {
    react('panic', 9000, T.ow); D.sound.chirp(); D.buzz([30, 30, 60]); D.toast(L(T.waltz), 7000); M.waltz = 1; D.save();
    later('hurt', function () { if (acting && free()) { pose('butt', real()[1]); if (D.bubble) D.bubble(L(T.hurt), 2800); } }, 1900);
  }

  /* ---------- пальцы и клавиши ---------- */
  var fingers = {}, over = -1;
  function near(e, pull) {
    var x = e.clientX - gar.getBoundingClientRect().left, best = -1, d = 1e9;
    bulbs.forEach(function (b, i) { var q = Math.abs(b.x - x) - (pull && i === next ? gap * .3 : 0); if (q < d) { d = q; best = i; } }); // подсказанная берёт касание чуть охотнее
    return d < Math.max(30, gap * .75) ? best : -1;
  }
  gar.addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('.dc-box')) return;
    var i = near(e, true); if (i < 0) return;
    fingers[e.pointerId] = i; try { gar.setPointerCapture(e.pointerId); } catch (x) {}
    M.ask = 1; wake(); strike(i, true);
  });
  gar.addEventListener('pointermove', function (e) {
    var f = fingers[e.pointerId], i = near(e), n = 0;
    if (f == null) { if (e.pointerType === 'mouse' && i !== over) { over = i; if (i >= 0 && !reduced) bulbs[i].el.animate([{ transform: 'rotate(7deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(var(--t))' }], { duration: 480, easing: 'ease-out' }); } return; }
    if (i < 0 || !bulbs[f]) return;
    while (f !== i) { f += f < i ? 1 : -1; strike(f, false, n++ * .035); }
    fingers[e.pointerId] = i;
  });
  gar.addEventListener('pointerleave', function () { over = -1; });
  ['pointerup', 'pointercancel'].forEach(function (ev) { gar.addEventListener(ev, function (e) { delete fingers[e.pointerId]; D.sound.audio(); }); });
  gar.addEventListener('click', function (e) {
    if (e.target.closest('.dc-box')) { pick(); return; }
    var i = bulbs.findIndex(function (b) { return b.el === e.target.closest('.dc-bulb'); });
    if (i < 0 || e.detail) return; // мышь и палец уже сыграли на нажатии, здесь только клавиатура и читалка
    M.ask = 1; wake(); strike(i, true); if (next >= 0 && !party) bulbs[next].el.focus();
  });
  gar.addEventListener('keydown', function (e) {
    var i = bulbs.findIndex(function (b) { return b.el === document.activeElement; }), to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: bulbs.length - 1 }[e.key];
    if (i < 0 || to == null) return;
    e.preventDefault(); e.stopPropagation(); to = Math.max(0, Math.min(bulbs.length - 1, to)); bulbs[i].el.tabIndex = -1; bulbs[to].el.tabIndex = 0; bulbs[to].el.focus();
  });
  /* коробочка на проводе: одна кнопка, как у всех гирлянд */
  function pick() {
    D.sound.click(); if (party) { party(); return; }
    cur = (cur + 1) % TUNES.length; pos = miss = 0; hint(); D.toast(put(T.go, { s: L(TUNES[cur].name) }), 2400);
  }

  /* ---------- жизнь и смерть ---------- */
  function start() {
    wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wire.setAttribute('class', 'dc-wire'); wire.setAttribute('aria-hidden', 'true'); gar.appendChild(wire);
    box = div('dc-box', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l10 -2v12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6.5" cy="18.5" rx="3.6" ry="2.8" fill="currentColor"/><ellipse cx="16.5" cy="15.5" rx="3.6" ry="2.8" fill="currentColor"/></svg><b></b>', 'button'); gar.appendChild(box);
    room.insertBefore(gar, $('pins')); room.classList.add('dc'); room.classList.toggle('dc-lamp', !!M.fixed);
    label(); build();
    on('mode', function () { if (focus() && party) party(); acting = false; build(); }); on('resize', build); on('lang', function () { label(); mark(); });
    on('cat', function () { if (!mine) acting = false; });
    if (!M.ask) later('ask', function () { if (free() && !M.ask && !document.hidden && D.bubble) { D.bubble(L(T.ask), 4200); if (next >= 0) look(bulbs[next]); } }, 9000);
  }
  function label() { gar.setAttribute('aria-label', L(T.group)); }
  function stop() {
    undo.splice(0).forEach(function (f) { f(); }); Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); });
    gar.remove(); room.classList.remove('dc', 'dc-lamp');
  }

  D.decor = { stop: stop, tunes: TUNES, hz: hz };
  start();
})();
