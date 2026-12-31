/* Игровая. Общая оболочка: список, правила, пауза, результат, рекорды.
   Сама игра лежит в js/games/<id>.js и вызывает Play.add({…}) */
(function () {
  'use strict';
  var D = window.DevCats, mem = D.mem, t = D.t, L = D.L, esc = D.esc, view = D.view;
  var DAILY = window.Content.GAMES.daily, ARCADE = window.Content.GAMES.arcade;
  var ALL = DAILY.concat(ARCADE), KIND = window.Content.KIND, G = {}, run = null;

  function add(g) { G[g.id] = g; }
  function isDaily(id) { return DAILY.indexOf(id) >= 0; }
  function rec(id) { return mem.play[id] = mem.play[id] || {}; }
  /* День на экране. Сменяется, когда открывают список или правила, а не посреди партии:
     задача, начатая в 23:59, остаётся во вчерашнем дне, и похвастаться им можно после полуночи */
  var now = D.day(), kept = true;
  /* состояние задачи за этот день: {day, st: ход, res: итог} */
  function daily(id) {
    var r = rec(id); if (r.day > now && r.day === D.day()) now = r.day; // в соседней вкладке новый день уже начали
    if (r.day !== now) { r.day = now; delete r.st; delete r.res; }
    if (id === 'case' && r.res && r.res.net == null && r.res.score < 4) { r.res.net = r.res.score; r.res.score = [0, 4, 7, 10][r.res.score]; } // до 31 декабря 2026 счёт был из трёх
    return r;
  }
  /* день: сколько сыграно, сколько получилось, общий счёт */
  function tally() { var q = { n: 0, w: 0, s: 0, m: DAILY.length }; DAILY.forEach(function (id) { var r = daily(id).res; if (r) { q.n++; q.s += r.score || 0; if (r.win !== false) q.w++; } }); return q; }
  /* что решать дальше: первая несыгранная после этой */
  function after(id) { var i = DAILY.indexOf(id); return DAILY.slice(i + 1).concat(DAILY.slice(0, i)).filter(function (q) { return !daily(q).res; })[0]; }
  function streak() { var s = mem.play.streak; return s && s.d >= now - 1 ? s.n : 0; }
  function soon() { var q = D.tomorrow(); if (now !== D.day()) return t('dayHere'); return t(q.h ? 'dayInH' : 'daySoon', q).replace(/\.$/, ''); }
  function left() { var q = D.tomorrow(); return t(q.h ? 'dayNext' : 'daySoon', q); }
  /* вернувшемуся: что было вчера и куда делась серия */
  function before() {
    var s = mem.play.streak, y = [mem.play.today, mem.play.past].filter(function (q) { return q && q.d === now - 1 && q.s != null; })[0];
    return !s ? '' : (y ? t('dayWas', { n: y.s, m: DAILY.length * TOP }) : '') + (s.d < now - 1 && s.n > 1 ? t('streakGone', { n: s.n }) : '');
  }
  function mark(r) { return r.win === false && !r.score ? t('dayFail') : t('dayOf', { n: r.score, m: TOP }); }
  var TOP = 10;                                 // за каждую задачу дня можно получить десять
  function info(id) { var g = window.Games[id]; return g.ny && window.Season.on ? g.ny : g; }
  function rankOf(g, score) { var r = null, next = null; (g.ranks || []).forEach(function (q) { if (score >= q[0]) r = q; else if (!next) next = q; }); return { r: r || (g.ranks || [])[0], next: next }; }
  function pic(svg) { return '<i class="gpic">' + svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') + '</i>'; }
  function num(g, n) { return g.format ? L(g.format(n)) : String(n); }

  /* ---------- список ---------- */
  function card(id) {
    var g = info(id), r = isDaily(id) ? daily(id) : rec(id), s;
    if (isDaily(id)) s = r.res ? '<em class="' + (r.res.win === false ? 'no' : 'ok') + '">' + mark(r.res) + '</em>' : '<em class="new">' + (r.st ? t('dayGoOn') : L(KIND[id])) + '</em>';
    else s = '<em>' + (r.run ? t('dayGoOn') + (r.best != null ? '. ' : '') : '') + (r.best != null ? t('best', { n: r.bt ? L(r.bt) : r.best }) : r.run ? '' : L(KIND[id])) + '</em>';
    return '<li><button type="button" class="gcard" data-g="' + id + '">' + pic(g.cover) + '<b>' + esc(L(g.name)) + '</b><span>' + esc(L(g.about)) + '</span>' + s + '</button></li>';
  }
  function showList() {
    return D.load(['js/games.js']).then(function () { // обложки и названия одним файлом, сами игры грузятся по одной
      if (D.mode() !== 'result' || tally().n < DAILY.length) now = D.day(); // с последнего итога сначала показываем журнал, даже если полночь прошла
      D.setMode('games', { focus: 1, nav: 'games', hash: 'games', path: 'C:\\DEVCATS\\GAMES' });
      var q = tally(), n = streak(), done = q.n === q.m;
      if (done) D.setCat('box', D.defaultCoat('games'), q.w + '/' + q.m, q.w === q.m ? 'crown' : ''); else D.setCat('hunt', D.defaultCoat('games'));
      D.status(q.n === q.w ? t('daySolved', { n: q.w, m: q.m }) : t('dayPlayed', q), n > 1 ? t('streak', { n: n }) : '');
      view.innerHTML = '<div class="scroll games lit" tabindex="-1">' + lamps() + (done ? '<h2>' + t('dayDone', { n: now }) + '</h2><p class="gday"><b class="gs">' + t('dayOf', { n: q.s, m: q.m * TOP }) + '</b><button type="button" class="dos go" data-day>' + t('dayShare') + '</button>' + (now === D.day() ? '<span>' + before() + left() + ' <i></i></span>' : '<button type="button" class="dos" data-new>' + t('dayHere') + '</button>') + '</p><ol class="gpm">' + story().map(function (x) { return '<li' + (x.r.win === false ? ' class="no"' : '') + '><time>' + x.at + '</time><span>' + esc(x.s) + '</span><b>' + (x.r.score ? '+' + x.r.score : 0) + '</b></li>'; }).join('') + '</ol>' : '<h2>' + t('dayTitle') + '</h2><p>' + (before() || t('dayHint')) + ' ' + left() + '</p>') +
        '<ul class="glist">' + DAILY.slice().sort(function (a, b) { return !!daily(a).res - !!daily(b).res; }).map(card).join('') + '</ul>' +
        '<h2>' + t('arcTitle') + '</h2><p>' + t('arcHint') + '</p><ul class="glist">' + ARCADE.map(card).join('') + '</ul></div>';
      view.firstChild.addEventListener('click', function (e) {
        var b = e.target.closest('[data-g], [data-day], [data-new]'); if (!b) return; D.sound.click(); if (b.hasAttribute('data-new')) return showList(); if (!b.dataset.g) return shareDay();
        setTimeout(function () { var m = b.isConnected && b.querySelector('em'); if (m) m.textContent = t('loading'); }, 200); D.go('play', b.dataset.g);
      });
      // завтрашнее дело называем заранее: есть ради чего вернуться
      if (done && now === D.day()) D.load(['js/games/case.js']).then(function () { var i = view.querySelector('.gday i'); if (i) i.textContent = t('dayTom', { s: L(G.case.tease(now + 1)).replace(/“/g, '‘').replace(/”/g, '’').replace(/«/g, '„').replace(/»/g, '“') }); }, function () {});
      warm();
    });
  }

  /* пока человек читает список, задачи дня тихо едут в кэш: на плохой сети касание откроет игру сразу */
  var warmed = false;
  function warm() {
    if (warmed) return; warmed = true;
    setTimeout(function () { DAILY.forEach(function (id) { if (!daily(id).res) D.warm(['js/games/' + id + '.js', 'css/games/' + id + '.css']); }); }, 900);
  }
  /* пять лампочек дня свисают с рамки: горит, если решена, перегорела, если не вышло. Касание открывает задачу */
  var BULB = '<svg viewBox="0 0 26 46" aria-hidden="true"><path class="w" d="M13 0v15"/><path class="c" d="M8 14h10v8H8z"/><path class="g" d="M13 22c7 0 9 4.500 9 9 0 5-4 9.500-9 13-5-3.500-9-8-9-13 0-4.500 2-9 9-9z"/><path class="x" d="M9 28l4 4-3 3 5 5"/></svg>';
  function lamps(now, pop) {
    return '<div class="lamps">' + DAILY.map(function (id) {
      var r = daily(id).res;
      return '<button type="button" data-g="' + id + '" class="' + (r ? r.win === false ? 'bad' : 'on' : '') + (id === now ? pop ? ' now pop' : ' now' : '') + '"' + (id === now ? ' aria-current="true"' : '') + ' aria-label="' + esc(L(info(id).name) + ': ' + (r ? mark(r) : t('dayNot'))) + '">' + BULB + '</button>';
    }).join('') + '</div>';
  }
  /* день закрыт: из пяти итогов складывается журнал одной ночи, его и показывают друзьям. Ответов в нём нет */
  var NIGHT = ['wires', 'regex', 'mines', 'word', 'case'];
  function story() {
    var at = 194, rnd = D.rng('night:' + now);
    return NIGHT.filter(isDaily).map(function (id) {
      var r = daily(id).res, x = { r: r, at: '0' + Math.floor(at / 60) + ':' + ('0' + at % 60).slice(-2), s: r.night ? L(r.night) : L(info(id).name) + ': ' + t('dayOf', { n: r.score, m: TOP }) }; at += 9 + rnd(19); return x;
    });
  }
  function shareDay() {
    var q = tally(), n = streak(), s = 'DevCats, ' + t('dayLog', { n: now });
    story().forEach(function (x) { s += '\n' + x.at + ' ' + (x.r.win === false ? '🙀' : x.r.score === TOP ? '👑' : '✅') + ' ' + x.s; });
    send(s + '\n' + t('daySum', { n: q.s, m: q.m * TOP }) + (n > 1 ? ' ' + t('streak', { n: n }) + '.' : '') + '\n' + t('dayDare'), D.base() + '#games');
  }

  /* ---------- правила перед игрой ---------- */
  /* {палец|клавиши}: каждому своё. Игра может подрисовать правила через ink */
  var FINGER = matchMedia('(pointer: coarse)');
  function rules(g) {
    return '<ol class="grules">' + g.rules.map(function (r) { var s = esc(L(r)).replace(/\{([^|}]*)\|([^}]*)\}/g, function (x, a, b) { return FINGER.matches ? a : b; }); return '<li>' + (g.ink ? g.ink(s) : s) + '</li>'; }).join('') + '</ol>';
  }
  function open(arg) {
    var id = String(arg || '').split('/')[0];
    if (ALL.indexOf(id) < 0) return showList(); var n = D.ticket();
    return D.load(['js/games.js', 'css/games/' + id + '.css', 'js/games/' + id + '.js']).then(function () { if (n !== D.ticket()) return; now = D.day(); if (isDaily(id) && daily(id).res) try { return result(G[id], daily(id).res, false, true); } catch (e) { console.warn(e); delete daily(id).res; } intro(G[id]); });
  }
  function intro(g) {
    var d = isDaily(g.id), r = d ? daily(g.id) : rec(g.id), foot;
    D.setMode('intro', { focus: 1, nav: 'games', up: 'games', hash: 'play/' + g.id, path: L(g.name) });
    D.setCat(g.pose || 'stare', D.defaultCoat(g.id));
    D.status(d ? t('dayN', { n: now }) : r.best != null ? t('best', { n: num(g, r.best) }) : '', d ? t('dayAll') : '');
    foot = t(r.st || r.run && !d ? 'goOn' : 'play');
    view.innerHTML = '<div class="gintro">' + pic(g.cover()) + '<div><h2>' + esc(L(g.name)) + '</h2><p>' + esc(L(g.about)) + '</p>' + rules(g) + '<button type="button" class="dos big">' + foot + '</button></div></div>';
    var b = view.querySelector('.big'), go = function () { D.sound.click(); play(g, false); };
    b.addEventListener('click', go); b.focus({ preventScroll: true });
    D.keys(function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !(e.target.closest && e.target.closest('button:not(.big),a'))) { go(); return true; } });
  }

  /* ---------- игра ---------- */
  function play(g, training) {
    var d = isDaily(g.id) && !training, r = d ? daily(g.id) : rec(g.id), over = false, paused = false, real = false, last = 0, raf = 0, clock = 0;
    var loops = [], timers = [], sized = [], extra = [], canvases = [], ctl = {}, box, ro, off = [];
    D.setMode('play', { focus: 1, play: 1, nav: 'games', up: 'games', hash: 'play/' + g.id, path: L(g.name) + (training ? ': ' + t('training') : '') });
    D.status('', '');
    view.innerHTML = '<div class="gbox g-' + g.id + '"></div>'; box = view.firstChild;
    if (!d) r.n = (r.n || 0) + 1;

    function frame(ms) {
      var dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; clock += dt;
      timers.slice().forEach(function (q) { if (clock >= q.at) { timers.splice(timers.indexOf(q), 1); q.fn(); } });
      loops.slice().forEach(function (f) { if (!over) f(dt, clock); });
      raf = !over && !paused ? requestAnimationFrame(frame) : 0;
    }
    function wake() { if (!raf && !paused && !over) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function size() {
      canvases.forEach(function (c) {
        var k = Math.min(2, devicePixelRatio || 1); c.w = box.clientWidth; c.h = box.clientHeight;
        c.c.width = Math.round(c.w * k); c.c.height = Math.round(c.h * k); c.g.setTransform(k, 0, 0, k, 0, 0);
      });
      sized.forEach(function (f) { f(box.clientWidth, box.clientHeight); });
    }
    function bars() { D.bar([['Esc', t('quit'), function () { esc_(); }], ['?', t('rulesBtn'), function () { pause(true); }]].concat(extra)); }
    function esc_() { if (paused) quit(); else if (real) pause(); else quit(); }
    function quit() { D.go('games'); }
    function stop() {
      if (over) return; over = true;
      cancelAnimationFrame(raf); ro.disconnect(); off.forEach(function (f) { f(); }); if (ctl.stop) ctl.stop(); if (run === self) run = null;
    }
    /* пауза и правила: один и тот же лист поверх игры */
    function pause(help) {
      if (over || paused) return; paused = true; cancelAnimationFrame(raf); raf = 0; if (ctl.pause) ctl.pause();
      var p = document.createElement('div'); p.className = 'gpause';
      p.innerHTML = '<div><h2>' + (help ? esc(L(g.name)) : t('paused')) + '</h2>' + rules(g) + '<p><button type="button" class="dos" data-p="on">' + t(help && !real ? 'gotIt' : 'goOn') + '</button>' + (real ? '<button type="button" class="dos plain" data-p="new">' + t('restart') + '</button><button type="button" class="dos plain" data-p="out">' + t('quit') + '</button>' : '') + '</p></div>';
      p.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; D.sound.click(); if (b.dataset.p === 'on') resume(); else if (b.dataset.p === 'new') { stop(); if (!d) delete r.run; play(g, training); } else quit(); });
      box.inert = true; view.appendChild(p); p.querySelector('button').focus({ preventScroll: true });
    }
    function resume() {
      if (!paused || over) return; var p = view.querySelector('.gpause'); if (p) p.remove(); box.inert = false; paused = false;
      if (ctl.resume) ctl.resume(); if (loops.length || timers.length) wake();
    }

    var a = {
      box: box, day: now, daily: d, training: !!training, reduced: D.reduced, lang: D.lang(),
      L: L, esc: esc, plural: D.plural, shuffle: D.shuffle, buzz: D.buzz, toast: D.toast, say: D.say,
      rnd: D.rng(d ? g.id + ':' + now : g.id + Math.random()),
      saved: (d ? r.st : training ? 0 : r.run) || null, save: function (o) { if (training) return; if (d) r.st = o; else r.run = o; D.save(); }, // у задачи дня хранится ход, у длинной аркады вся партия
      w: function () { return box.clientWidth; }, h: function () { return box.clientHeight; },
      onSize: function (f) { sized.push(f); }, hud: function (l, q) { D.status(l == null ? '' : esc(l), q == null ? '' : q); },
      bar: function (list) { extra = list || []; bars(); },
      canvas: function () { var c = document.createElement('canvas'), o = { c: c, g: c.getContext('2d'), w: 0, h: 0 }; box.appendChild(c); canvases.push(o); size(); return o; },
      loop: function (f) { real = true; loops.push(f); wake(); return function () { loops.splice(loops.indexOf(f), 1); }; },
      after: function (ms, f) { var q = { at: clock + ms / 1000, fn: f }; timers.push(q); wake(); return function () { var i = timers.indexOf(q); if (i >= 0) timers.splice(i, 1); }; },
      cat: function (pose, coat, prop) { D.setCat(pose, coat, prop); },
      swipe: function (el, f, min) {
        var x, y, id = null; el.style.touchAction = 'none';
        el.addEventListener('pointerdown', function (e) { id = e.pointerId; x = e.clientX; y = e.clientY; });
        el.addEventListener('pointermove', function (e) {
          if (e.pointerId !== id) return; var dx = e.clientX - x, dy = e.clientY - y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < (min || 22)) return;
          x = e.clientX; y = e.clientY; f(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up');
        });
        ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function (e) { if (e.pointerId === id) id = null; }); });
      },
      sfx: SFX,
      end: function (o) { if (over) return; stop(); finish(g, o, d, training, a.day); }
    };
    var self = run = { stop: stop, pause: pause, api: a };
    ro = new ResizeObserver(size); ro.observe(box);
    off.push(D.on('off', function () { if (real) pause(); }));
    var hid = function () { if (document.hidden && real) pause(); }; document.addEventListener('visibilitychange', hid); off.push(function () { document.removeEventListener('visibilitychange', hid); });
    D.leave(stop); bars();
    D.stay(function (why) {
      if (why === 'on') return true;                              // монитор выключили и включили: игра на месте
      if (d) { stop(); play(g, training); return true; }          // задача дня хранит ход, перерисуем на новом языке
      bars(); if (ctl.lang) ctl.lang(); return true;
    });
    D.keys(function (e) {
      if (e.key === 'Escape') { esc_(); return true; }
      if (paused) { if ((e.key === 'p' || e.key === 'з') && !e.repeat) { resume(); return true; } return false; }
      if (e.key === '?' || e.key === 'F1') { pause(true); return true; }
      if (real && (e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З')) { pause(); return true; }
      return ctl.key ? ctl.key(e) : false;
    });
    ctl = self.ctl = g.start(a) || {}; size();
  }

  var SFX = {
    tick: function () { D.sound.tone(660, .03, { vol: .04 }); }, move: function () { D.sound.noise(.025, 1900, .22); }, drop: function () { D.sound.noise(.07, 420, .7); },
    good: function () { D.sound.tone(660, .07); D.sound.tone(880, .1, { at: .07 }); }, bad: function () { D.sound.tone(190, .16, { type: 'sawtooth', to: 120, vol: .07 }); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { D.sound.tone(f, .11, { at: i * .1 }); }); }, lose: function () { [392, 330, 262, 196].forEach(function (f, i) { D.sound.tone(f, .15, { at: i * .14, type: 'triangle', vol: .12 }); }); },
    meow: D.sound.chirp
  };

  /* ---------- итог ---------- */
  function finish(g, o, d, training, day) {
    if (d) { D.save(); if (day !== now || daily(g.id).res) { d = false; training = true; } } // пока играл, в соседней вкладке это уже решили или начали новый день
    var r = d ? daily(g.id) : rec(g.id), was = r.best;
    if (o.win === false) SFX.lose(); else SFX.win();
    D.buzz(o.win === false ? [60, 40, 60] : [20, 30, 20, 30, 50]);
    if (d) {
      D.rewind('games'); r.res = o; delete r.st; r.done = (r.done || 0) + 1; if (o.win !== false) r.won = (r.won || 0) + 1;
      var s = mem.play.streak, y = mem.play.today, q = tally(), k = s && s.d === now - 1 ? s.n + 1 : 1;
      if (!s || s.d !== now && s.d !== now + 1) mem.play.streak = { d: now, n: k, top: Math.max(k, s && s.n || 0, s && s.top || 0) };
      if (y && y.d < now) mem.play.past = y; mem.play.today = { d: now, n: q.n, w: q.w, s: q.s };
    } else if (!training && (was == null || o.score > was)) { r.best = o.score; r.bt = g.format ? g.format(o.score) : null; o.record = was != null; }
    if (!d && !training) delete r.run;
    kept = D.save(); result(g, o, training);
  }
  function result(g, o, training, again) {
    var d = isDaily(g.id), fair = d && !training, r = rec(g.id), k = rankOf(g, o.score), n = streak(), q = d && tally(), next = d && after(g.id), top = (mem.play.streak || {}).top || 0, html = '', why;
    D.setMode('result', { focus: 1, nav: 'games', up: 'games', hash: 'play/' + g.id, path: L(g.name) + (fair ? ', ' + t('dayN', { n: now }).toLowerCase() : '') });
    D.setCat(o.pose || (o.win === false ? 'liquid' : 'loaf'), o.coat || D.defaultCoat(g.id), o.prop);
    if (d) D.status(training ? t('training') : t('dayPlay', q), training ? '' : soon()); else D.status(t('best', { n: num(g, r.best || 0) }), '');
    html += '<div class="scroll gres' + (g.detail ? ' two' : '') + (fair ? ' lit' : '') + '">' + (fair ? lamps(g.id, !again) : '') + '<div>' + (d && training ? '<p class="gtrain">' + t('trainNote') + '</p>' : '') + (fair && !kept ? '<p class="gtrain">' + t('noSave') + '</p>' : '') + '<h2 id="gh">' + esc(L(o.title)) + '</h2>';
    // счёт, звание, сразу под ними за что сняли очки, потом рассказ
    var more = k.next ? '<span>' + t('rankNext', { r: L(k.next[1]), n: d ? k.next[0] : num(g, k.next[0]) }) + '</span>' : '';
    if (o.score != null) html += '<div class="grank" id="gk"><b class="gs">' + (d ? t('dayOf', { n: o.score, m: TOP }) : num(g, o.score)) + '</b>' + (o.record ? '<span class="rec">' + t('newBest') + '</span>' : '') + (k.r ? '<span>' + t('rank') + ' <b>' + esc(L(k.r[1])) + '</b></span>' : '') + (d ? '' : more) + '</div>';
    var tale = o.text ? '<p class="gtext">' + esc(L(o.text)) + '</p>' : '', rows = (o.rows || []).map(function (x) { return [L(x[0]), L(x[1])]; });
    if (fair) rows.push([t('streakRow'), n + (top > n ? ', ' + t('streakTop', { n: top }) : '')]);
    why = '<dl class="grows">' + rows.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (fair && kept && n === 1 && q.n === 1) tale += '<p class="gnext">' + t('dayLocal') + '</p>'; // после самой первой задачи: где всё это хранится
    html += (d ? why + (more && '<p class="gnext">' + more + '</p>') + tale : tale + why) + '<p class="gothers" hidden></p></div>' + (g.detail ? '<div class="gdetail">' + g.detail(o) + '</div>' : '') + '</div>';
    // после задачи дня зовём к следующей, после пятой к итогу дня
    html += '<div class="gfoot' + (d ? ' day' : '') + '">' + (d ? '<button type="button" class="dos go" data-a="' + (next ? 'next">' + t('dayGo', { s: L(info(next).name) }) : 'list">' + t('dayEnd', { n: q.s, m: q.m * TOP })) + '</button>' : '') +
      (g.noTraining && d ? '' : '<button type="button" class="dos" data-a="again">' + t(fair ? 'trainMore' : d ? 'trainNext' : 'again') + '</button>') + '<button type="button" class="dos" data-a="share">' + t('share') + '</button>' + (d && !next ? '' : '<button type="button" class="dos plain" data-a="list">' + t('otherGames') + '</button>') + '</div>';
    view.innerHTML = html;
    view.querySelector('.gfoot').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; D.sound.click();
      if (b.dataset.a === 'again') play(g, d); else if (b.dataset.a === 'list') D.go('games'); else if (b.dataset.a === 'next') D.go('play', next); else shareRes(g, o, fair, d && training);
    });
    if (fair) { view.querySelector('.lamps').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b && b.dataset.g !== g.id) { D.sound.click(); D.go('play', b.dataset.g); } }); if (!again) setTimeout(function () { D.sound.tone(o.win === false ? 240 : 1180, .09, { vol: .07 }); }, 620); }
    var go = view.querySelector('.dos'); go.setAttribute('aria-describedby', 'gh gk'); go.focus({ preventScroll: true }); // читалка вместе с кнопкой прочтёт итог и счёт
    if (!training && D.online) others(g, o, d, again);
  }
  /* сравнение с остальными: сервер хранит только число, без имён */
  function others(g, o, d, again) {
    var p = view.querySelector('.gothers');
    D.api('play', { game: g.id, day: now, score: o.net != null ? o.net : Math.round(o.score || 0) }).then(function (s) {
      if (!p.isConnected || !s.n) return; p.hidden = false;
      var below = s.n - s.better - s.same;
      p.textContent = s.n < 2 ? t(d && o.win !== false ? 'firstDay' : 'firstArc') : s.better === 0 && s.same <= 1 ? t('topOne', { n: s.n }) : below > 0 ? t('others', { n: s.n, p: Math.round(below / (s.n - 1) * 100) }) : t('othersLow', { n: s.n });
    }).catch(function () {});
  }
  function shareRes(g, o, d, training) {
    var k = rankOf(g, o.score), url = D.base() + 'c/' + (D.lang() === 'en' ? 'en/' : '') + 'play-' + g.id + '.html';
    var s = 'DevCats, ' + L(g.name) + (d ? ', ' + t('dayN', { n: now }).toLowerCase() : training ? ', ' + t('training') : '') + '\n' + (o.share ? L(o.share) : L(o.title)) + (o.marks ? '\n' + o.marks : '') + (k.r && o.score != null ? '\n' + t('rank') + ': ' + L(k.r[1]) : '');
    send(s, url);
  }
  function send(s, url) {
    if (navigator.share && FINGER.matches) navigator.share({ text: s, url: url }).catch(function (e) { if (e && e.name !== 'AbortError') D.copy(s + '\n' + url, t('resCopied')); });
    else D.copy(s + '\n' + url, t('resCopied'));
  }

  window.Play = { add: add, daily: DAILY, arcade: ARCADE, games: G, now: function () { return run; } };
  D.define('games', { show: showList }); D.define('play', { show: open });
})();
