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
  /* на телефоне тост ложится на кнопки корпуса, поэтому висит недолго */
  function offer(s, ms, b, fn) { D.toast(s, innerWidth < 721 ? Math.min(ms, 6000) : ms, [[L(b), fn]]); }
  /* реплика кота. На телефоне облачко узкое, иначе накроет ему морду */
  function speak(s, ms) { if (!D.bubble) return; room.classList.add('dc-say'); D.bubble(s, ms); later('say', function () { room.classList.remove('dc-say'); }, ms + 200); }

  var T = {
    group: ['Музыкальная гирлянда. Стрелки выбирают лампочку, Enter играет', 'Musical string lights. Arrow keys pick a bulb, Enter plays it'],
    bulb: ['Лампочка {n}, {k}', 'Bulb {n}, {k}'], next: [', следующая', ', next one'], dead: [', не горит', ', not lit'], burnt: [', сгоревшая', ', burnt out'],
    box: ['Сменить мелодию. Сейчас {s}', 'Change the tune. Now: {s}'],
    ask: ['Тронь лампочку. Мне лень', 'Touch a bulb. I can’t be bothered'],
    on: ['Звук включён.', 'Sound is on.'], off: ['Выключить', 'Turn it off'],
    mute: ['Звук выключен, гирлянда играет молча.', 'Sound is off, so the lights play in silence.'], unmute: ['Включить', 'Turn it on'], silent: ['Звук выключен, салют идёт молча.', 'Sound is off, so the fireworks are silent.'], soon: ['Полночь со звуком?', 'Midnight with sound?'],
    out: ['Гирлянда выключена', 'Lights off'], outTap: ['Гирлянда выключена. Включается кнопкой с нотой', 'The lights are off. The button with the note turns them on'],
    dark: ['Тут всё последовательно: сгорела одна, молчит весь кусок', 'They’re wired in series: one died, the whole section went quiet'],
    found: ['Вот она, сгоревшая. Вкрути новую', 'That’s the dead one. Screw in a new one'],
    fixed: ['Горит. Единая точка отказа устранена', 'It’s alive. Single point of failure removed'],
    lamp: ['Запасную беру на шапку', 'I’m keeping the spare on my hat'],
    done: ['Сыграно. Фальшивых нот: {w}. {c}', 'Done. Wrong notes: {w}. {c}'],
    c0: ['Подозрительно, проверь тесты', 'Suspicious. Check your tests'], c1: ['В проде сойдёт', 'Good enough for prod'], c2: ['Назовём это ремиксом', 'Let’s call it a remix'],
    go: ['Дальше {s}', 'Next up: {s}'], all: ['Репертуар кончился. Дальше импровизация', 'That’s the whole repertoire. Improvise from here'],
    cat: [['ещё', 'more'], ['мр-р', 'mrr'], ['в ноты попал, уже хорошо', 'you hit the notes, that’s something']],
    waltz: ['«Собачий вальс». В Японии он называется «Наступил на кошку». Кот в курсе', 'In Russia this is the Dog Waltz. In Japan it’s “I Stepped on the Cat”. The cat knows'],
    ow: ['АЙ', 'OW'], hurt: ['Собачий. При мне', 'A dog waltz. In front of me'],
    days: ['ещё {n} {d}', '{n} {d} left'], dayRu: ['день', 'дня', 'дней'], dayEn: ['day', 'days'], hours: ['ещё {n} ч', '{n} h left'], secRu: ['секунда', 'секунды', 'секунд'], secEn: ['second', 'seconds'], till: [' до Нового года', ' until New Year'],
    setup: ['Устанавливаем {y}', 'Installing {y}'], wait: ['Не выключайте компьютер', 'Do not turn off your computer'],
    come: ['В полночь ставим {y}. Приходи смотреть', '{y} installs at midnight. Come and watch'], carry: ['Что переносим в {y}?', 'What are we carrying over to {y}?'], same: ['Как и в прошлом году', 'Same as last year'], carried: ['Переносим {s}. Ждём полночь', 'Carrying over: {s}. Now we wait'], moved: ['Перенесено из {y}: {s}', 'Carried over from {y}: {s}'],
    hello: ['С Новым годом. Версия {y} установлена', 'Happy New Year. Version {y} is installed'], notes: ['Что нового: мелкие исправления', 'What’s new: minor fixes'], boot: ['Перезагрузка не нужна', 'No reboot needed'],
    busy: ['С Новым годом. Салют ждёт на главном экране.', 'Happy New Year. The fireworks are waiting on the main screen.'], see: ['Смотреть', 'Watch'], title: ['{y} уже установлен', '{y} is installed'],
    patch: ['Вышел патч', 'There’s a patch'], ver: ['Патч {v}', 'Patch {v}'], read: ['Читать: патч {v}', 'Read patch {v}'], more: ['Следующий завтра', 'Next one tomorrow'], lts: ['До 31 декабря', 'Until December 31'], replay: ['Салют', 'Fireworks'],
    boo: ['Салют не согласован', 'Nobody approved the fireworks'], pin: ['Прикалывать рано: версию {y} ещё не тестировали', 'Too early to pin it: version {y} hasn’t been tested'], tree: ['Ёлка из того, что нашлось в серверной', 'A tree made of what was lying around in the server room'],
    clean: ['Всё потрогано. Nothing to commit, working tree clean', 'You touched everything. Nothing to commit, working tree clean']
  };

  /* ---------- патч дня ----------
     С 1 по 7 января на календаре версия, по касанию открывается список изменений. Один в день, вперёд не заглянуть */
  var PATCH = [
    ['judge', ['Известная проблема: в подвале сайта всё ещё 2026', 'Known issue: the footer still says 2026']],
    ['fat', ['Оливье переведён в режим «только чтение»', 'The leftover salad is now read-only']],
    ['loaf', ['Дни недели временно отключены. Включим одиннадцатого', 'Days of the week are temporarily disabled. Back on Monday']],
    ['sleep', ['Баг «подъём в 8:00» не воспроизводится. Закрыли', 'Bug “up at 8:00” cannot be reproduced. Closed']],
    ['hide', ['Обещания на этот год перенесены в бэклог', 'New Year’s resolutions moved to the backlog']],
    ['stare', ['Дедлайн «до Нового года» уточнён: до следующего', 'The “by New Year” deadline moved by exactly one New Year']],
    ['senior', ['Версия LTS. Поддержка до 31 декабря, потом только обновляться', 'LTS release. Supported until December 31, then you have to upgrade']]
  ];
  function patchNo() { var d = new Date(); return d.getMonth() === 0 && d.getFullYear() === YEAR && d.getDate() < 8 ? d.getDate() : 0; }
  function version(n) { return n > 6 ? YEAR + '.1' : YEAR + '.0.' + n; }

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
    var a = D.sound.audio(); if (!a) return; D.sound.loud();
    if (a.state === 'running') frozen = 0; else at = frozen++ * .08; // айфон пустит звук, только когда палец поднимут: сыграем по очереди
    if (!bus) { bus = a.createDynamicsCompressor(); bus.connect(a.destination); }
    var f = hz(m), n = a.currentTime + (at || 0) + .003;
    [[1, 1, 1.5], [2, .16, .8], [5.4, .09, .1]].forEach(function (p) {
      var o = a.createOscillator(), g = a.createGain();
      o.frequency.value = f * p[0]; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol * p[1], n + .004); g.gain.exponentialRampToValueAtTime(.0001, n + p[2]);
      o.connect(g).connect(bus); o.start(n); o.stop(n + p[2] + .02);
    });
  }
  /* звук, который начинается сам, без пальца. Пока браузер держит его замороженным, молчим: иначе вся очередь грохнет при первом касании */
  function awake() { var a = D.sound.audio(); return !!a && a.state === 'running'; }
  function setSound(v) { D.mem.sound = v; D.save(); if (v) D.sound.audio(); $('kSound').setAttribute('aria-pressed', v); D.emit('sound', v); $('toast').classList.remove('on'); }
  /* тронул лампочку, значит, хочет услышать. Но если звук выключали руками, спрашиваем */
  function wake() {
    if (D.sound.on() || told) return;
    told = 1;
    if (D.mem.sound === false) { offer(L(T.mute), 6000, T.unmute, function () { setSound(true); }); return; }
    setSound(true); offer(L(T.on), 6000, T.off, function () { setSound(false); });
  }

  /* ---------- гирлянда ---------- */
  var COLORS = ['#e4502f', '#ffd12e', '#35c13c', '#4a9fe0', '#f08a24', '#fffdf4'];
  var ALL = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84, 86, 88, 89], CUTS = [4, 7, 11], DEAD = [72, 74, 76], BURNT = 76;
  var gar = div('dc-gar'), wire, box, bulbs = [], gap = 40, under = false, cur = M.off ? TUNES.length : 0, pos = 0, miss = 0, next = -1, party = null, heard = [];
  gar.style.position = 'absolute'; gar.setAttribute('role', 'group');
  var BULB = '<i></i><svg viewBox="0 0 32 50" aria-hidden="true"><path class="ray" d="M4 47l-6 7M16 54v9M28 47l6 7"/><path class="cap" d="M10 2h12v14H10z"/><path class="glass" d="M16 48C7 41 4 32 5 24Q6 15 16 15Q26 15 27 24C28 32 25 41 16 48Z"/><path class="core" d="M11 24q-2 7 1 13"/><path class="snap" d="M10 27l5 5l2 -6l5 6"/></svg><b></b>';

  function build() {
    plant();
    var W = innerWidth, H = innerHeight, hull = rect('.hull'), kb = rect('#keyboard'), cal = rect('#calendar'), sw = rect('#light'), cat = rect('#cat');
    under = H > W; gar.hidden = !hull || focus() && (under || H < 480);
    if (gar.hidden) return;
    var x0, x1, y, h, b, sag, bw, parts, list, low, high, n, off = room.getBoundingClientRect().top;
    var band = 0;
    if (under) {
      band = (kb ? kb.top : hull.bottom + 40) - hull.bottom;
      x0 = hull.left + 6; bw = W < 400 ? 40 : 52; x1 = hull.right - 4 - bw; y = hull.bottom + 1;
      n = Math.max(9, Math.min(15, Math.floor((x1 - x0) / 46))); high = Math.min(14, 3 + n); low = Math.max(0, high - n + 1);
      gap = (x1 - x0) / n; b = Math.min(27, gap * .62, (band + 4) / 1.56); sag = Math.min(12, band * .22); h = band + 12;
      parts = [[x0, x1, ALL.slice(low, high + 1), low]];
    } else {
      x0 = cal && cal.top < 60 ? cal.right + 10 : -8; bw = H < 480 ? 40 : 52; x1 = (sw && sw.top < 60 ? sw.left - 12 : W - 14) - bw; y = H < 480 ? 3 : 7;
      var cx = W / 2, g = Math.max(20, (cat ? cat.width : 300) * .16), min = H < 480 ? 40 : 54;
      low = 7 - Math.max(3, Math.min(7, Math.floor((cx - g - x0) / min))); high = 6 + Math.max(6, Math.min(8, Math.floor((x1 - cx - g) / min)));
      gap = Math.min((cx - g - x0) / (7 - low), (x1 - cx - g) / (high - 6)); b = Math.min(H < 480 ? 17 : 28, gap * .6); sag = H < 480 ? 9 : 24; h = sag + b * 1.6 + 22;
      parts = [[x0, cx - g, ALL.slice(low, 7), low], [cx + g, x1, ALL.slice(7, high + 1), 7]];
    }
    gar.classList.toggle('under', under); gar.style.cssText = 'position:absolute;left:0;width:' + W + 'px;top:' + Math.round(y - 8 - off) + 'px;height:' + Math.round(h) + 'px;--b:' + b.toFixed(1) + 'px;--hit:' + Math.min(gap, 48).toFixed(1) + 'px';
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
    box.style.left = Math.round(x1 + 2) + 'px'; box.style.width = bw - 4 + 'px'; box.classList.toggle('sm', bw < 50); box.style.top = under ? Math.round(7 + (band - 30) / 2) + 'px' : H < 480 ? '9px' : '';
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
      c.toggle('dead', dark); c.toggle('burnt', dark && b.m === BURNT); c.toggle('next', i === next); c.toggle('num', i === next && k > 1); b.el.tabIndex = i === at ? 0 : -1;
      b.el.lastChild.textContent = i === next && k > 1 ? k : '';
      b.el.dataset.n = L(w); b.el.setAttribute('aria-label', put(T.bulb, { n: i + 1, k: L(w) }) + (dark ? L(b.m === BURNT ? T.burnt : T.dead) : i === next ? L(T.next) + (k > 1 ? ' ×' + k : '') : ''));
    });
    if (wire.children[3]) wire.children[3].style.strokeDasharray = (t ? pos / t.n.length : 0) + ' 1';
    box.lastChild.textContent = t ? cur + 1 : 0; box.setAttribute('aria-label', t ? put(T.box, { s: L(t.name) }) : L(T.out)); gar.classList.toggle('off', !t);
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
    if (M.off && !party) { if (tap) D.toast(L(T.outTap), 3000); return; }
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
    b.el.classList.remove('out'); M.fixed = 1; D.save(); room.classList.add('dc-lamp'); plant();
    var run = bulbs.filter(function (q) { return q.dead; }).reverse(); // ток идёт от новой к краю
    run.forEach(function (q) { q.el.classList.add('wait'); }); hint();
    run.forEach(function (q, i) { setTimeout(function () { q.el.classList.remove('wait'); flash(q, 1); bell(q.m, .18); }, 160 * i); });
    D.toast(L(T.fixed), 4200); react('cable', 5200, T.lamp);
  }

  /* ---------- кот ---------- */
  /* кот, который сейчас должен лежать на мониторе: по адресу или кот дня */
  function real() {
    if (eve) return eve === 'patch' ? [PATCH[patchNo() - 1][0], coat] : shown ? ['box', coat, String(YEAR)] : ['stare', coat];
    var h = location.hash.slice(1).split('/'), p = D.byId(h[0]), q = p || D.today();
    return [q.pose, p && Cat.COATS[h[1]] ? h[1] : D.defaultCoat(q.id), D.prop(q)];
  }
  var acting = false, mine = false;
  function pose(p, coat, pr) { mine = true; D.setCat(p, coat, pr); mine = false; }
  function free() { return D.mode() === 'cat' && !room.classList.contains('lasing') && !room.classList.contains('off'); }
  function react(p, ms, words) {
    if (!free()) return;
    var r = real(); if (r[0] === 'missing') return;
    pose(p, r[1]); acting = true; if (words) speak(L(words), Math.min(ms, 2800));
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
      // ноты уходят в аудиочасы на 120 мс вперёд: ритм ровный, даже если страница занята снегом и салютом
      while (i < q.length && q[i][0] <= now + 120) { var e = q[i++], w = Math.max(0, e[0] - now); if (awake()) bell(e[1], e[2], w / 1000); if (!e[3]) setTimeout(shine, w, e[1]); }
      if (i < q.length) later('party', step, Math.max(4, q[i][0] - now - 100)); else later('party', function () { if (party) party(); }, 1000);
    })();
  }
  function shine(m) { var b = party && bulbs[idx(m)]; if (b) { flash(b); look(b); } }
  function waltz() {
    react('panic', 9000, T.ow); D.sound.chirp(); D.buzz([30, 30, 60]); D.toast(L(T.waltz), 7000); M.waltz = 1; D.save();
    later('hurt', function () { if (acting && free()) { pose('butt', real()[1]); speak(L(T.hurt), 2800); } }, 1900);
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
    cur = (cur + 1) % (TUNES.length + 1); pos = miss = 0; if (cur < TUNES.length) delete M.off; else M.off = 1; D.save(); hint(); // после последней мелодии «выкл»
    D.toast(M.off ? L(T.out) : put(T.go, { s: L(TUNES[cur].name) }), 2400);
  }

  /* ---------- ёлка ----------
     Ветки из проводов сплетены как git log --graph, игрушки из ящика стола. Стоит только там, где есть место:
     широкий экран, правый угол стола. На телефоне её честно нет. */
  function key(c, t) { return '<rect x="-14" y="-12" width="28" height="25" rx="5" fill="' + c + '"/><rect x="-9" y="-9" width="18" height="15" rx="3" fill="#fff" stroke="none" opacity=".45"/>' + t; }
  var TOYS = [
    [75, 15, 'star', ['Клавиша со звёздочкой', 'Asterisk key'], ['Звёздочка. Ещё это указатель, умножение и все файлы сразу', 'An asterisk. Also a pointer, a multiplication and every file at once'], key('#ffd12e', '<path d="M0 -8v13M-5.6 -4.8l11.2 6.6M5.6 -4.8l-11.2 6.6" stroke-width="3.2"/>')],
    [45, 78, '', ['Резистор', 'Resistor'], ['220, но Ом', '220, but ohms'], '<path d="M-17 0h34" stroke-width="3"/><rect x="-11" y="-6.5" width="22" height="13" rx="6" fill="#ecd7a4"/><path d="M-5 -5v10M0 -5v10" stroke="#e4502f"/><path d="M5 -5v10" stroke="#7a4a2a"/>'],
    [106, 86, '', ['Клавиша Esc', 'Esc key'], ['В vim её нажимают чаще, чем дышат', 'In vim it gets pressed more often than you breathe'], key('#fffdf4', '<text y="4" text-anchor="middle">Esc</text>')],
    [74, 113, '', ['Конденсатор', 'Capacitor'], ['Вздулся, но висит', 'Swollen, but hanging in there'], '<path d="M-4 8v7M4 8v7"/><path d="M-9 -8Q0 -18 9 -8V9H-9Z" fill="#2f6fd0"/><path d="M-9 -8Q0 -18 9 -8Q0 -4 -9 -8Z" fill="#c9cdd6"/><path d="M5 -1v7" stroke="#fff"/>'],
    [27, 126, '', ['Шарик от мышки', 'Mouse ball'], ['Ворс девяносто восьмого года', 'Lint included. Vintage 1998'], '<circle r="11.5" fill="#8d93a0"/><path d="M-5 -6q3 -2 5 -1" stroke="#fff"/><path d="M-9 5q4 -3 7 2t8 -1M2 -9q1 4 7 4" stroke="#5b5f6b" stroke-width="1.8"/>'],
    [123, 134, '', ['Коннектор RJ-45', 'RJ-45 plug'], ['Обжато вручную. Пингуется через раз', 'Crimped it myself. Answers every other ping'], '<path d="M0 4v12" stroke-width="8"/><path d="M0 6v9" stroke="#4a9fe0" stroke-width="4"/><path d="M-10 -12h20v18h-20z" fill="#dcf0f7"/><path d="M-5.5 -10v7M-1.8 -10v7M1.8 -10v7M5.5 -10v7" stroke="#d9a514" stroke-width="2"/>'],
    [77, 152, '', ['Батарейка CR2032', 'CR2032 battery'], ['Когда она садится, компьютер каждый раз празднует 1 января 1980-го', 'When it dies, the computer celebrates January 1, 1980 at every boot'], '<circle r="13" fill="#d3d7dd"/><circle r="9" fill="#eceef1" stroke-width="1.6"/><path d="M-4 0h8M0 -4v8" stroke-width="2.4"/>'],
    [13, 172, '', ['Винтик', 'Screw'], ['Остался после сборки. Системник работает и без него', 'Left over after assembly. The PC works without it'], '<path d="M-3.5 -4h7v13l-3.5 6l-3.5 -6z" fill="#c3c8d0"/><path d="M-4 1l8 3M-4 6l8 3" stroke-width="1.8"/><path d="M-10 -5Q-9 -13 0 -13Q9 -13 10 -5Z" fill="#dfe3e8"/>'],
    [138, 180, 'dud', ['Сгоревшая лампочка', 'Burnt-out bulb'], ['Та самая. Выбросить жалко', 'The dead one. Couldn’t bring myself to throw it out'], '<path d="M-5 -15h10v8h-10z" fill="#3d7367"/><path d="M0 15Q-11 6 -9 -3Q-8 -8 0 -8Q8 -8 9 -3Q11 6 0 15Z" fill="#4a4552"/><path d="M-5 1l4 4l2 -5l4 5" stroke="#b9b2c2" stroke-width="2"/>'],
    [75, 209, 'disk', ['Дискета', 'Floppy disk'], ['Установочных дискет тринадцать. Не читается седьмая', 'Thirteen setup disks. It’s always the seventh that won’t read'], '<path d="M-21 -20h38l5 5v36h-43z" fill="#e4502f"/><path d="M-10 -20h20v12h-20z" fill="#c9cdd6"/><path d="M4 -17v6" stroke-width="3"/><path d="M-14 1h28v20h-28z" fill="#fffdf4"/><text y="15" text-anchor="middle">7/13</text>']
  ];
  var RAIL = 'M75 26V200M75 40C75 60 46 56 46 78S75 92 75 108M75 48C75 68 105 64 105 86S75 100 75 116M75 74C75 98 28 94 28 124S75 140 75 160M75 82C75 106 122 102 122 132S75 148 75 168M75 112C75 142 13 138 13 168S75 180 75 196M75 120C75 150 138 146 138 174S75 184 75 200';
  var tree = null;
  function plant() {
    var W = innerWidth, H = innerHeight, desk = rect('.desk'), hull = rect('.hull'), sw = rect('#light'), x = hull ? hull.right + 12 : W, base = desk ? desk.top + 36 : 0, top, w;
    [].forEach.call(document.querySelectorAll('.pin'), function (e) { var r = e.getBoundingClientRect(); if (r.left > W / 2 && r.bottom > base - 215) x = Math.max(x, r.right + 4); }); // приколотые коты главнее
    top = sw && sw.right > W - 160 ? sw.bottom + 12 : 0; w = Math.min(150, W - 6 - x, (base - top) / 1.55);
    if (focus() || W < 1241 || H < 560 || w < 96) { if (tree) tree.hidden = true; return; }
    if (!tree) grow();
    tree.hidden = false; tree.style.cssText = 'left:' + Math.round(W - 6 - w - Math.max(0, Math.min(70, (W - x - w) * .3))) + 'px;top:' + Math.round(base - w * 1.55 - room.getBoundingClientRect().top) + 'px;--s:' + (w / 150).toFixed(3);
    tree.classList.toggle('fixed', !!M.fixed);
  }
  function grow() {
    tree = div('dc-tree', '<svg viewBox="0 0 150 232" aria-hidden="true"><path d="' + RAIL + '"/><path d="' + RAIL + '"/>' + [[75, 44], [75, 78], [75, 134], [75, 172], [46, 60], [122, 110], [28, 104], [104, 146], [44, 146]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="0"/>'; }).join('') + '</svg>');
    tree.setAttribute('role', 'group');
    TOYS.forEach(function (q, i) { var b = div('dc-toy ' + q[2], '<svg viewBox="-18 -18 36 36" aria-hidden="true">' + q[5] + '</svg>', 'button'); b.style.left = q[0] / 1.5 + '%'; b.style.top = q[1] / 2.32 + '%'; b.dataset.i = i; b.tabIndex = i ? -1 : 0; tree.appendChild(b); });
    tree.addEventListener('click', function (e) { var b = e.target.closest('.dc-toy'); if (b) touch(b); });
    tree.addEventListener('keydown', function (e) {
      var a = [].filter.call(tree.querySelectorAll('.dc-toy'), function (b) { return b.offsetWidth; }), i = a.indexOf(document.activeElement), d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (i < 0 || !d) return;
      e.preventDefault(); e.stopPropagation(); a[i].tabIndex = -1; i = (i + d + a.length) % a.length; a[i].tabIndex = 0; a[i].focus();
    });
    tree.classList.toggle('clean', !!M.clean); names(); room.insertBefore(tree, room.querySelector('.desk').nextSibling);
  }
  function names() { if (tree) { tree.setAttribute('aria-label', L(T.tree)); [].forEach.call(tree.querySelectorAll('.dc-toy'), function (b) { b.setAttribute('aria-label', L(TOYS[b.dataset.i][3])); }); } }
  function touch(b) {
    var i = +b.dataset.i, r = b.getBoundingClientRect(), t = M.toys = M.toys || [];
    if (!reduced) b.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    D.sound.tone(900 + i * 130, .05, { type: 'triangle', vol: .12 }); D.lookAt(r.left + r.width / 2, r.top + r.height / 2); D.toast(L(TOYS[i][4]), 4200);
    if (t.indexOf(i) < 0) t.push(i);
    if (!M.clean && t.length >= TOYS.length - (M.fixed ? 0 : 1)) { M.clean = 1; tree.classList.add('clean'); later('clean', function () { D.toast(L(T.clean), 5200); }, 2600); }
    D.save();
  }

  /* ---------- календарь: сколько осталось ---------- */
  var NY = +new Date(YEAR, 0, 1), EVE = 216e5, calEl = $('calendar'), row = div('dc-left', '', 'span'), waited = Date.now() < NY, turned = !waited, shown = false, counting = false, coat = 'ginger';
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function remain(ms) {
    var s = Math.ceil(ms / 1000), n = Math.ceil(ms / 864e5);
    if (s <= 60) return String(s);
    if (ms <= EVE) return two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60);
    return ms <= 864e5 ? put(T.hours, { n: Math.ceil(ms / 36e5) }) : put(T.days, { n: n, d: D.plural(n, T.dayRu, T.dayEn) });
  }
  function paint() {
    var d = new Date(), ms = NY - d, on = ms > 0 && ms < 18 * 864e5, n = patchNo(), s = n ? version(n) : remain(ms), c = calEl.classList;
    if (+$('calDay').textContent !== d.getDate()) page(d);
    c.toggle('dc-cal', on || n > 0); c.toggle('dc-ver', n > 0); c.toggle('dc-new', unread()); c.toggle('dc-tick', on && ms <= EVE); c.toggle('dc-last', on && ms <= 6e4);
    if (d.getMonth() === 0 && d.getDate() <= (D.lang() === 'ru' ? 8 : 1)) c.add('red');
    if (!on && !n) { row.remove(); return; }
    if (!row.parentNode) calEl.appendChild(row);
    if (n) calEl.setAttribute('aria-label', dayLabel(d, s, put(T.read, { v: s })));
    if (on && ms <= 6e4 && room.classList.contains('nap')) D.idle(true); // последняя минута года: просыпаемся, даже если мышь никто не трогал
    if (row.textContent === s) return;
    row.textContent = s; row.dataset.u = on && ms <= 6e4 ? D.plural(+s, T.secRu, T.secEn) : '';
    s = dayLabel(d, (ms > EVE ? s : put(T.hours, { n: Math.ceil(ms / 36e5) })) + L(T.till)); if (on && calEl.getAttribute('aria-label') !== s) calEl.setAttribute('aria-label', s); // секунды вслух не читаем
  }
  function fmt(d, o) { return d.toLocaleDateString(D.lang() === 'ru' ? 'ru' : 'en-GB', o); }
  /* имя листка начинается с того, что на нём написано: так его находят голосом */
  function dayLabel(d, s, what) { return fmt(d, { day: 'numeric', month: 'long' }) + ', ' + s + '. ' + (what || D.t('calendar')); }
  /* новый листок: те же строки, что пишет app.js, только без перезагрузки */
  function page(d) {
    $('calDay').textContent = d.getDate(); $('calWeek').textContent = fmt(d, { weekday: 'long' });
    $('calMonth').textContent = D.lang() === 'ru' ? fmt(d, { day: 'numeric', month: 'long' }).split(' ')[1] : fmt(d, { month: 'long' });
    calEl.classList.toggle('red', d.getDay() % 6 === 0); calEl.setAttribute('aria-label', dayLabel(d, $('calWeek').textContent));
  }
  function tear() {
    if (reduced || !calEl.offsetWidth) return;
    var e = calEl.cloneNode(true); e.removeAttribute('id'); [].forEach.call(e.querySelectorAll('[id]'), function (q) { q.removeAttribute('id'); });
    e.className += ' dc-tear'; e.disabled = true; e.setAttribute('aria-hidden', 'true'); room.insertBefore(e, calEl.nextSibling); setTimeout(function () { e.remove(); }, 1700);
  }
  function ended() { var d = new Date(), m = d.getMonth(), n = d.getDate(); return !/[?&]ny=1/.test(location.search) && !(m === 11 && n > 14 || m === 0 && n < 15); }
  function tick() {
    if (ended()) { stop(); return; }
    var now = Date.now(), ms = NY - now, near = ms > 0 && ms <= EVE + 6e4;
    later('tick', tick, near ? 1000 - now % 1000 + 5 : 6e4 - now % 6e4 + 5); // сперва заводим следующий такт: сбой в одном не остановит часы перед полночью
    if (ms <= 0 && !turned) { turned = true; tear(); }
    paint();
    if (due()) midnight(); else if (waited && ms > 0 && ms <= 10500) countdown(Math.ceil(ms / 1000));
  }

  /* ---------- полночь ---------- */
  function busy() { return focus() || !!document.querySelector('dialog[open]'); }
  function due() { var late = Date.now() - NY; return waited && !shown && late >= 0 && late < 864e5; }
  var dimmed = false, byMe = false, told2 = 0, sky = null, eve = false, inst = false, asked = false, past = false;
  /* перед салютом свет гаснет сам, потом возвращается. Кто щёлкнул выключателем, тот и прав */
  function dim(v) {
    var c = room.classList; if (v === dimmed || v === c.contains('night')) { if (!v) dimmed = false; return; }
    dimmed = v; byMe = true; c.toggle('night', v); $('light').setAttribute('aria-pressed', v); D.emit('night', v); byMe = false; if (awake()) D.sound.click();
  }
  /* режим остаётся cat, иначе модуль снега уберёт окно и кота, которого человек слепил */
  function setup(l, r) { D.setMode('cat', { path: 'SETUP.EXE', nav: 'cat' }); eve = true; line(l, r); }
  function line(l, r) { D.status(L(l), r && innerWidth > 560 ? L(r) : ''); $('statR').disabled = true; }
  /* 31 декабря листок зовёт на полночь и спрашивает, что переносим. Ответ попадёт в список изменений */
  var CARRY = [['Тесты', 'Tests'], ['Рефакторинг', 'Refactoring'], ['Сон', 'Sleep']];
  function lastDay() { var ms = NY - Date.now(); return waited && ms > 6e4 && ms < 864e5; }
  function carry() {
    if (!free() || eve || !lastDay()) return;
    if (CARRY[M.carry]) { speak(put(T.carried, { s: L(CARRY[M.carry]).toLowerCase() }), 4200); return; }
    speak(put(T.come, { y: YEAR }), 4600); M.come = 1; D.save();
    D.toast(put(T.carry, { y: YEAR }), 9000, CARRY.map(function (q, i) { return [L(q), function () { M.carry = i; D.save(); D.sound.click(); speak(L(T.same), 3400); }]; }));
  }
  function moved() { var q = CARRY[M.carry]; return q ? T.moved.map(function (s, i) { return s.replace('{y}', YEAR - 1).replace('{s}', q[i].toLowerCase()); }) : T.notes; }
  /* на праздничном экране «Поделиться» даёт новогоднюю открытку, а не прошлого кота, «Следующий кот» ведёт к коту дня */
  function eveKeys(e) {
    var b = !past && e.target.closest && e.target.closest('#kShare, #kHit, #kNext, #statR, #calendar'), k = b && b.id, n = patchNo(), s, r; if (!b) return;
    if (k === 'calendar' && !eve && lastDay()) later('carry', carry, 700);
    if (k === 'calendar' ? !n || eve === 'patch' : !eve) return;
    e.stopPropagation(); D.sound.click();
    if (k === 'calendar') { patch(n); return; }
    if (k === 'kNext') { past = true; calEl.click(); past = false; return; }
    if (k === 'statR') { unshow(); midnight(); return; }
    if (k === 'kHit') { D.toast(put(T.pin, { y: YEAR }), 3600); return; }
    r = real(); s = eve === 'patch' ? put(T.ver, { v: version(n) }) + '. ' + L(PATCH[n - 1][1]) : put(shown ? T.hello : T.setup, { y: YEAR }) + (shown && CARRY[M.carry] ? '. ' + L(moved()) : '');
    Card.scene({ pose: shown || eve === 'patch' ? r[0] : 'box', coat: coat, text: s, prop: r[2] || String(YEAR), acc: 'santa' }).then(Card.blob).then(function (f) { return D.sendFile(f, 'devcats-' + YEAR + '.png', s + '.', D.base()); }).catch(function () { D.copy(s + '. ' + D.base(), D.t('copied')); });
  }
  function unread() { var n = patchNo(); return n > 0 && M.patch !== n; }
  function patch(n) {
    var q = PATCH[n - 1]; unshow(); acting = false; M.patch = n; D.save();
    D.setMode('cat', { path: put(T.ver, { v: version(n) }), nav: 'cat' }); eve = 'patch';
    function words(quick) { D.path(put(T.ver, { v: version(n) })); D.status(L(n > 6 ? T.lts : T.more), L(T.replay)); D.phrase(L(q[1]), quick); }
    words(); D.stay(function () { words(true); return true; }); pose(q[0], coat); paint();
  }
  /* табло установки. На нём либо секунды до полуночи, либо проценты */
  function gauge(big, n) {
    var v = D.view.querySelector('.dc-setup'), h = D.view.clientHeight; if (!v) return false; // ушёл к другому коту, не держим
    v.className = 'dc-setup s' + (h > 225 ? 0 : h > 130 ? 1 : h > 96 ? 2 : h > 70 ? 3 : 4);
    v.children[1].textContent = big; [].forEach.call(v.children[2].children, function (e, i) { e.className = i < n ? 'on' : ''; }); return true;
  }
  function board() { D.view.innerHTML = '<div class="dc-setup"><p>' + put(T.setup, { y: YEAR }) + '</p><b></b><div aria-hidden="true">' + new Array(11).join('<i></i>') + '</div></div>'; }
  /* полночь проспал: при первом заходе в новом году обновление ставится при нём. На 99% висит, как положено */
  function install() {
    if (shown || D.mode() !== 'cat' || location.hash) return;
    if (document.hidden || busy()) { later('ny', install, 700); return; }
    var at = 0; acting = false; dim(true); setup(T.wait); inst = true; pose('stare', coat);
    function show() { line(T.wait); board(); gauge(at + '%', Math.floor(at / 10)); return true; }
    show(); D.stay(show);
    [[450, 12], [850, 37], [1200, 64], [1550, 99], [3300, 100]].forEach(function (q) { later('in' + q[1], function () { if (!inst) return; at = q[1]; gauge(at + '%', Math.floor(at / 10)); if (awake()) D.sound.tone(500 + at * 3, .04, { vol: .04 }); }, q[0]); });
    later('ny', function () { if (inst) midnight(); }, 3700);
  }
  function countdown(s) {
    if (document.hidden || busy()) return;
    if (!counting) {
      counting = true; if (party) party(); acting = false; dim(true);
      setup(T.wait); D.stay(function () { counting = false; countdown(Math.max(1, Math.ceil((NY - Date.now()) / 1000))); return true; });
      board(); if (!D.sound.on() && !asked) { asked = true; offer(L(T.soon), 9000, T.unmute, function () { setSound(true); }); }
      pose('stare', coat); next = -1; mark(); bulbs.forEach(function (b) { b.el.classList.add('wait'); });
    }
    var lit = bulbs.filter(function (b) { return !b.dead || M.fixed; }), n = Math.round((11 - s) / 10 * lit.length);
    if (!gauge(s, 11 - s)) return;
    lit.slice(0, n).forEach(function (b, i) { if (b.el.classList.contains('wait')) { b.el.classList.remove('wait'); flash(b); if (i === n - 1) { if (awake()) bell(b.m, .16); look(b); } } });
  }
  function midnight() {
    if (document.hidden) { document.title = put(T.title, { y: YEAR }); return; } // вернётся на вкладку и всё увидит
    if (!focus() && busy()) { later('ny', function () { if (due()) midnight(); }, 700); return; } // открыт паспорт или снимок, подождём
    if (busy()) { if (!told2) { told2 = 1; offer(L(T.busy), 9000, T.see, function () { D.go('cat'); }); D.buzz(60); } return; }
    shown = true; counting = inst = false; M.seen = 1; D.save(); dim(true); acting = false; $('toast').classList.remove('on');
    function words(quick) { line(moved(), T.boot); D.phrase(put(T.hello, { y: YEAR }), quick); }
    setup(moved(), T.boot); words(); D.stay(function () { words(true); return true; });
    bulbs.forEach(function (b) { b.el.classList.remove('wait'); });
    pose('panic', coat); D.buzz([80, 60, 80, 60, 160]);
    later('box', function () { pose('box', coat, String(YEAR)); later('box', function () { if (eve && innerWidth > 560) speak(L(T.boo), 3000); }, 700); }, 1900);
    if (!D.sound.on() && !asked) later('hush', function () { asked = true; if (eve && !D.sound.on()) offer(L(T.silent), 7000, T.unmute, function () { setSound(true); }); }, 3400);
    fireworks(); play(TUNES[D.lang() === 'ru' ? 1 : 2], hint); later('light', function () { dim(false); }, 17500);
  }

  /* ушёл в игру посреди отсчёта или салюта: свет вернуть, лишнего не крутить */
  function unshow() {
    if (party) party(); if (sky) sky.remove(); sky = null; clearTimeout(timers.light); clearTimeout(timers.box); clearTimeout(timers.hush); if ($('toast').textContent.indexOf(L(T.silent)) === 0) $('toast').classList.remove('on'); dim(false);
    counting = inst = false; bulbs.forEach(function (b) { b.el.classList.remove('wait'); });
  }

  /* салют плоский, с чернильным контуром, как всё остальное. Последним по стене проходит кот */
  function fireworks() {
    var W = innerWidth, H = rect('.desk').top, lid = rect('.lid').top, wide = rect('.hull').left > 170, k = Math.min(2, devicePixelRatio || 1), INK = Cat.INK;
    var c = sky = div('dc-sky', '', 'canvas'), x = c.getContext('2d'), list = [], t0 = performance.now(), R = wide ? Math.min(150, W * .1) : Math.max(48, Math.min(120, W * .16)), i, last = -1;
    c.width = W * k; c.height = H * k; c.style.height = H + 'px'; x.scale(k, k); x.lineCap = x.lineJoin = 'round'; room.insertBefore(c, calEl);
    var at = wide ? [[.1, .56], [.9, .2], [.33, .13], [.7, .12], [.1, .8], [.9, .68], [.24, .2], [.8, .4], [.17, .16], [.66, .2], [.9, .8], [.36, .1], [.08, .6], [.76, .14], [.93, .36], [.2, .5], [.1, .3], [.88, .56], [.3, .12], [.72, .16], [.9, .84], [.12, .72]]
      : [[.17, .66], [.83, .56], [.36, .2], [.68, .16], [.1, .5], [.9, .78], [.24, .84], [.76, .74], [.5, .1], [.14, .6], [.86, .5], [.3, .3], [.72, .4], [.18, .8], [.82, .66], [.38, .12], [.12, .76], [.64, .1], [.88, .7], [.24, .5], [.78, .84], [.34, .24]];
    at.forEach(function (q, j) {
      var a = COLORS[j * 2 % 5], b = COLORS[(j * 2 + 1) % 6];
      list.push({ t: j < 3 ? j * .32 : j > 17 ? 10 + (j - 18) * .14 : .5 + j * .53, d: 1.7, x: q[0] * W, y: q[1] * (wide ? H : lid), r: R * [1, .8, .9, .7][j % 4], n: j % 3 === 2 ? 18 : 14, a: j, c: a, e: b });
    });
    /* следы: на широком экране вверх по левой стене, над крышкой и вниз по правой, на телефоне поперёк */
    var steps = wide ? [[.05, .84], [.12, .74], [.06, .62], [.13, .52], [.07, .41], [.19, .24], [.27, .11], [.73, .1], [.8, .21], [.95, .3], [.87, .56], [.95, .66], [.89, .78]]
      : [0, 1, 2, 3, 4, 5, 6].map(function (i) { return [.07 + i * .143, .52 + Math.sin(i * 1.05 + .6) * .22 + (i % 2 ? .1 : -.1)]; });
    steps = steps.map(function (q) { return [q[0] * W, q[1] * (wide ? H : lid)]; });
    steps.forEach(function (q, j) {
      var u = steps[Math.max(0, j - 2)], v = steps[Math.min(steps.length - 1, j + 2)];
      list.push({ t: 11.4 + j * (wide ? .2 : .3), d: 4.8 - j * .16, paw: 1, x: q[0], y: q[1], r: wide ? R * .2 : R * .3, a: Math.atan2(v[0] - u[0], u[1] - v[1]), c: COLORS[5] });
    });
    function star(s, p) {
      var a = 1 - Math.pow(1 - Math.min(1, p / .35), 3), z = Math.max(0, (p - .3) / .7), w = s.r * .095 * (1 - z * z), o = 6.5 * Math.min(1, (1 - z) * 3), drop = z * z * s.r * .35, j, q, r1, r0;
      [1, 0].forEach(function (ink) {
        x.lineWidth = Math.max(.1, w + (ink ? o : 0)); if (ink) x.strokeStyle = INK;
        for (j = 0; j < s.n; j++) {
          q = s.a + j * 6.2832 / s.n; r1 = s.r * a * (j % 2 ? .66 : 1); r0 = r1 * (.24 + .74 * z); if (!ink) x.strokeStyle = j % 2 ? s.e : s.c;
          x.beginPath(); x.moveTo(s.x + Math.cos(q) * r0, s.y + Math.sin(q) * r0 + drop); x.lineTo(s.x + Math.cos(q) * r1, s.y + Math.sin(q) * r1 + drop); x.stroke();
        }
      });
    }
    function paw(s, p) {
      var g = p < .08 ? p / .08 * 1.2 : p < .13 ? 1.2 - (p - .08) * 4 : p > .9 ? (1 - p) * 10 : 1;
      x.save(); x.translate(s.x, s.y); x.rotate(s.a); x.scale(g * s.r / 20, g * s.r / 20); x.fillStyle = s.c; x.strokeStyle = INK; x.lineWidth = 4 * 20 / s.r;
      [[0, 6, 12, 10], [-15, -5, 5.5, 7], [-5.5, -14, 5.5, 7.5], [5.5, -14, 5.5, 7.5], [15, -5, 5.5, 7]].forEach(function (e) { x.beginPath(); x.ellipse(e[0], e[1], e[2], e[3], 0, 0, 6.2832); x.fill(); x.stroke(); }); x.restore();
    }
    function draw(t) {
      x.clearRect(0, 0, W, H); var live = false;
      list.forEach(function (s, j) {
        var p = (t - s.t) / s.d; if (p >= 1) return; live = true;
        if (p < 0) { p = (t - s.t) / .5 + 1; if (s.paw || p < 0) return; p = 1 - (1 - p) * (1 - p); var y = H + (s.y - H) * p, y2 = Math.min(H, y + 46 * (1 - p) + 8); [[INK, 9], [s.c, 3.5]].forEach(function (q) { x.strokeStyle = q[0]; x.lineWidth = q[1]; x.beginPath(); x.moveTo(s.x, y); x.lineTo(s.x, y2); x.stroke(); }); return; }
        if (j > last) { last = j; if (awake() && s.paw) D.sound.tone(520 + j * 14, .05, { type: 'sine', vol: .05 }); else if (awake()) D.sound.noise(.4, 150 + j * 23 % 90, .5); }
        (s.paw ? paw : star)(s, p);
      });
      return live;
    }
    if (reduced) { list = list.filter(function (s, j) { return j < 6; }); last = 99; list.forEach(function (s) { (s.paw ? paw : star)(s, .34); }); setTimeout(function () { c.remove(); }, 16000); return; }
    (function frame() { if (c.parentNode && draw((performance.now() - t0) / 1000)) requestAnimationFrame(frame); else c.remove(); })();
  }

  /* ---------- жизнь и смерть ---------- */
  function start() {
    wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wire.setAttribute('class', 'dc-wire'); wire.setAttribute('aria-hidden', 'true'); gar.appendChild(wire);
    box = div('dc-box', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l10 -2v12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6.5" cy="18.5" rx="3.6" ry="2.8" fill="currentColor"/><ellipse cx="16.5" cy="15.5" rx="3.6" ry="2.8" fill="currentColor"/></svg><b></b>', 'button'); gar.appendChild(box);
    room.insertBefore(gar, $('pins')); room.classList.add('dc'); room.classList.toggle('dc-lamp', !!M.fixed);
    label(); build();
    on('mode', function () { eve = false; if (focus() || inst) unshow(); acting = false; build(); if (due()) later('ny', midnight, 60); });
    on('resize', build); on('lang', function () { label(); mark(); paint(); });
    on('cat', function (c) { if (mine) return; acting = false; clearTimeout(timers.box); if (c && c.coat) coat = c.coat; });
    on('night', function () { if (!byMe) dimmed = false; });
    document.addEventListener('visibilitychange', seen); undo.push(function () { document.removeEventListener('visibilitychange', seen); });
    document.addEventListener('click', eveKeys, true); undo.push(function () { document.removeEventListener('click', eveKeys, true); });
    coat = real()[1]; tick(); if (!waited && !M.seen && patchNo()) later('ny', install, 1300);
    if (!M.ask || unread()) later('ask', function ask() { // пока открыта форточка и лепят снежного, кот про лампочки молчит
      var s = D.snow && D.snow.state(); if (s && (s.open || s.me && !s.named)) { later('ask', ask, 6000); return; }
      if (!free() || eve || document.hidden || Math.abs(NY - Date.now()) < 6e4) return;
      if (unread()) { var r = calEl.getBoundingClientRect(); speak(L(T.patch), 4200); D.lookAt(r.left + r.width / 2, r.top + r.height / 2); } else if (!M.ask && !M.off) { speak(L(T.ask), 4200); if (next >= 0) look(bulbs[next]); }
    }, 9000);
    if (!M.come && lastDay()) later('come', function come() { // лучшая сцена в полночь, а о ней никто не знает
      var s = D.snow && D.snow.state(), r = calEl.getBoundingClientRect(); if (M.come || !lastDay()) return;
      if (!free() || eve || document.hidden || busy() || document.querySelector('.bubble.on') || s && (s.balls.length || s.junk.length || s.me && !s.named)) { later('come', come, 9000); return; }
      M.come = 1; D.save(); speak(put(T.come, { y: YEAR }), 4600); D.lookAt(r.left + r.width / 2, r.top + r.height / 2);
    }, 45000);
  }
  function seen() { if (document.hidden) return; if (Season.over()) { if (D.snow) D.snow.stop(); stop(); } else tick(); }
  function label() { gar.setAttribute('aria-label', L(T.group)); names(); }
  function stop() {
    unshow();
    undo.splice(0).forEach(function (f) { f(); }); Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); });
    gar.remove(); row.remove(); if (tree) tree.remove(); tree = null; calEl.classList.remove('dc-cal', 'dc-tick', 'dc-last', 'dc-ver', 'dc-new'); page(new Date()); room.classList.remove('dc', 'dc-lamp', 'dc-say');
    if (Season.on) { Season.on = false; if (D.mode() === 'cat') { var r = real(); D.setCat(r[0], r[1], r[2]); } }
  }

  D.decor = { stop: stop, tunes: TUNES, hz: hz, busy: function () { return !!eve && (inst || counting || !!sky && !!sky.parentNode); } };
  start();
})();
