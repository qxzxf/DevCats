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
  /* сегодняшнее состояние задачи: {day, st: ход, res: итог} */
  function daily(id) { var r = rec(id); if (r.day !== D.day()) { r.day = D.day(); delete r.st; delete r.res; } return r; }
  function solved() { return DAILY.filter(function (id) { return daily(id).res; }).length; }
  function streak() { var s = mem.play.streak; return s && s.d >= D.day() - 1 ? s.n : 0; }
  function left() { var q = D.tomorrow(); return t(q.h ? 'dayNext' : 'daySoon', q); }
  function top(id) { return id === 'case' ? 3 : 10; }
  function rankOf(g, score) { var r = null, next = null; (g.ranks || []).forEach(function (q) { if (score >= q[0]) r = q; else if (!next) next = q; }); return { r: r || (g.ranks || [])[0], next: next }; }
  function pic(svg) { return '<i class="gpic">' + svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') + '</i>'; }
  function num(g, n) { return g.format ? L(g.format(n)) : String(n); }

  /* ---------- список ---------- */
  function card(id) {
    var g = window.Games[id], r = isDaily(id) ? daily(id) : rec(id), s;
    if (g.ny && window.Season.on) g = g.ny;
    if (isDaily(id)) s = r.res ? '<em class="ok">' + (r.res.win === false ? t('dayFail') : t('dayOf', { n: r.res.score, m: top(id) })) + '</em>' : '<em class="new">' + (r.st ? t('dayGoOn') : L(KIND[id])) + '</em>';
    else s = '<em>' + (r.best != null ? t('best', { n: r.bt ? L(r.bt) : r.best }) : L(KIND[id])) + '</em>';
    return '<li><button type="button" class="gcard" data-g="' + id + '">' + pic(g.cover) + '<b>' + esc(L(g.name)) + '</b><span>' + esc(L(g.about)) + '</span>' + s + '</button></li>';
  }
  function showList() {
    return D.load(['js/games.js']).then(function () { // обложки и названия одним файлом, сами игры грузятся по одной
      D.setMode('games', { focus: 1, nav: 'games', hash: 'games', path: 'C:\\DEVCATS\\GAMES' });
      var k = solved(), n = streak(), has = function (id) { return window.Games[id]; }, done = k === DAILY.length, days = n > 1 ? t('streak', { n: n, d: D.plural(n, ['день', 'дня', 'дней'], ['day', 'days']) }) : '';
      if (done) D.setCat('box', D.defaultCoat('games'), '5/5', 'crown'); else D.setCat('hunt', D.defaultCoat('games'));
      D.status(t('daySolved', { n: k, m: DAILY.filter(has).length }), days);
      view.innerHTML = '<div class="scroll games" tabindex="-1">' + (done ? '<h2>' + t('dayDone', { n: D.day() }) + '</h2><p class="gday">' + t('daySum', sum()) + ' ' + left() + ' <button type="button" class="dos go" data-day>' + t('dayShare') + '</button></p>' : '<h2>' + t('dayTitle') + '</h2><p>' + t('dayHint') + ' ' + left() + '</p>') +
        '<ul class="glist">' + DAILY.filter(has).sort(function (a, b) { return !!daily(a).res - !!daily(b).res; }).map(card).join('') + '</ul>' +
        '<h2>' + t('arcTitle') + '</h2><p>' + t('arcHint') + '</p><ul class="glist">' + ARCADE.filter(has).map(card).join('') + '</ul></div>';
      view.firstChild.addEventListener('click', function (e) {
        var b = e.target.closest('[data-g], [data-day]'); if (!b) return; D.sound.click(); if (!b.dataset.g) return shareDay();
        setTimeout(function () { if (b.isConnected) b.querySelector('em').textContent = t('loading'); }, 200); D.go('play', b.dataset.g);
      });
      warm();
    }, function () { D.toast(t('loadErr'), 4000); if (!D.mode()) D.go('cat'); });
  }

  /* пока человек читает список, задачи дня тихо едут в кэш: на плохой сети касание откроет игру сразу */
  var warmed = false;
  function warm() {
    var c = navigator.connection; if (warmed || !D.online || c && (c.saveData || /2g/.test(c.effectiveType))) return; warmed = true;
    setTimeout(function () { DAILY.forEach(function (id) { if (!daily(id).res && !G[id]) ['js/games/' + id + '.js', 'css/games/' + id + '.css'].forEach(function (f) { fetch(f, { priority: 'low' }).catch(function () {}); }); }); }, 900);
  }
  /* день закрыт: один счёт на все задачи, его и показывают друзьям */
  function sum() { var n = 0, m = 0; DAILY.forEach(function (id) { var r = daily(id).res; n += r && r.score || 0; m += top(id); }); return { n: n, m: m }; }
  function shareDay() {
    var q = sum(), n = streak(), s = 'DevCats, ' + t('dayN', { n: D.day() }).toLowerCase() + ': ' + t('dayOf', q);
    DAILY.forEach(function (id) { var r = daily(id).res; s += '\n' + (r.win === false ? '🙀' : r.score === top(id) ? '👑' : '✅') + ' ' + L(window.Games[id].name) + ' ' + r.score + '/' + top(id); });
    if (n > 1) s += '\n' + t('streak', { n: n, d: D.plural(n, ['день', 'дня', 'дней'], ['day', 'days']) });
    send(s, D.base() + '#games');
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
    return D.load(['css/games/' + id + '.css', 'js/games/' + id + '.js']).then(function () { if (n !== D.ticket()) return; if (isDaily(id) && daily(id).res) try { return result(G[id], daily(id).res, false, true); } catch (e) { console.warn(e); delete daily(id).res; } intro(G[id]); }, function () { D.toast(t('loadErr'), 4000); if (!D.mode()) D.go('cat'); });
  }
  function intro(g) {
    var d = isDaily(g.id), r = d ? daily(g.id) : rec(g.id), foot;
    D.setMode('intro', { focus: 1, nav: 'games', up: 'games', hash: 'play/' + g.id, path: L(g.name) });
    D.setCat(g.pose || 'stare', D.defaultCoat(g.id));
    D.status(d ? t('dayN', { n: D.day() }) : r.best != null ? t('best', { n: num(g, r.best) }) : '', d ? t('dayAll') : '');
    foot = t(d && r.st ? 'goOn' : 'play');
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
      p.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; D.sound.click(); if (b.dataset.p === 'on') resume(); else if (b.dataset.p === 'new') { stop(); play(g, training); } else quit(); });
      box.inert = true; view.appendChild(p); p.querySelector('button').focus({ preventScroll: true });
    }
    function resume() {
      if (!paused || over) return; var p = view.querySelector('.gpause'); if (p) p.remove(); box.inert = false; paused = false;
      if (ctl.resume) ctl.resume(); if (loops.length || timers.length) wake();
    }

    var a = {
      box: box, day: D.day(), daily: d, training: !!training, reduced: D.reduced, lang: D.lang(),
      L: L, esc: esc, plural: D.plural, shuffle: D.shuffle, buzz: D.buzz, toast: D.toast, say: D.say,
      rnd: D.rng(d ? g.id + ':' + D.day() : g.id + Math.random()),
      saved: d ? r.st || null : null, save: function (o) { if (d) { r.st = o; D.save(); } },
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
      end: function (o) { if (over) return; stop(); finish(g, o, d, training); }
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
  function finish(g, o, d, training) {
    var r = d ? daily(g.id) : rec(g.id), was = r.best;
    if (o.win === false) SFX.lose(); else SFX.win();
    D.buzz(o.win === false ? [60, 40, 60] : [20, 30, 20, 30, 50]);
    if (d) {
      r.res = o; delete r.st; r.done = (r.done || 0) + 1; if (o.win !== false) r.won = (r.won || 0) + 1;
      var s = mem.play.streak, no = D.day(); if (!s || s.d !== no) mem.play.streak = { d: no, n: s && s.d === no - 1 ? s.n + 1 : 1 };
      mem.play.today = { d: no, n: solved() };
    } else if (!training && (was == null || o.score > was)) { r.best = o.score; r.bt = g.format ? g.format(o.score) : null; o.record = was != null; }
    D.save(); result(g, o, training);
  }
  function result(g, o, training, again) {
    var d = isDaily(g.id), r = rec(g.id), k = rankOf(g, o.score), n = streak(), html = '';
    D.setMode('result', { focus: 1, nav: 'games', up: 'games', hash: 'play/' + g.id, path: L(g.name) + (d && !training ? ', ' + t('dayN', { n: D.day() }).toLowerCase() : '') });
    D.setCat(o.pose || (o.win === false ? 'liquid' : 'loaf'), o.coat || D.defaultCoat(g.id), o.prop);
    D.status(d ? training ? t('training') : left() : t('best', { n: num(g, r.best || 0) }), '');
    html += '<div class="scroll gres' + (g.detail ? ' two' : '') + '"><div><h2>' + esc(L(o.title)) + '</h2>' + (o.text ? '<p>' + esc(L(o.text)) + '</p>' : '');
    if (k.r && o.score != null) html += '<div class="grank"><span>' + t('rank') + '</span><b>' + esc(L(k.r[1])) + '</b>' + (k.next && !d ? '<span>' + t('rankNext', { r: L(k.next[1]), n: num(g, k.next[0]) }) + '</span>' : '') + '</div>';
    var rows = (o.rows || []).map(function (q) { return [L(q[0]), L(q[1])]; });
    if (!d) rows.unshift([t('result'), num(g, o.score) + (o.record ? ' ' + t('newBest') : '')]);
    if (d && !training) rows.push([t('streakRow'), n + ' ' + D.plural(n, ['день', 'дня', 'дней'], ['day', 'days'])]);
    html += '<dl class="grows">' + rows.map(function (q) { return '<div><dt>' + esc(q[0]) + '</dt><dd>' + esc(q[1]) + '</dd></div>'; }).join('') + '</dl><p class="gothers" hidden></p></div>' + (g.detail ? '<div class="gdetail">' + g.detail(o) + '</div>' : '') + '</div>';
    html += '<div class="gfoot"><button type="button" class="dos" data-a="again">' + t(d ? 'trainMore' : 'again') + '</button><button type="button" class="dos" data-a="share">' + t('share') + '</button><button type="button" class="dos plain" data-a="list">' + t('otherGames') + '</button></div>';
    view.innerHTML = html;
    if (d && g.noTraining) view.querySelector('[data-a=again]').remove();
    view.querySelector('.gfoot').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; D.sound.click();
      if (b.dataset.a === 'again') play(g, d); else if (b.dataset.a === 'list') D.go('games'); else shareRes(g, o, d && !training);
    });
    view.querySelector('.dos').focus({ preventScroll: true });
    if (!training && D.online) others(g, o, d, again);
  }
  /* сравнение с остальными: сервер хранит только число, без имён */
  function others(g, o, d, again) {
    var p = view.querySelector('.gothers');
    D.api('play', { game: g.id, day: D.day(), score: Math.round(o.score || 0) }).then(function (s) {
      if (!p.isConnected || !s.n) return; p.hidden = false;
      var below = s.n - s.better - s.same;
      p.textContent = s.n < 2 ? t(d ? 'firstDay' : 'firstArc') : s.better === 0 && s.same <= 1 ? t('topOne', { n: s.n }) : below > 0 ? t('others', { n: s.n, p: Math.round(below / (s.n - 1) * 100) }) : t('othersLow', { n: s.n });
    }).catch(function () {});
  }
  function shareRes(g, o, d) {
    var k = rankOf(g, o.score), url = D.base() + 'c/' + (D.lang() === 'en' ? 'en/' : '') + 'play-' + g.id + '.html';
    var s = 'DevCats, ' + L(g.name) + (d ? ', ' + t('dayN', { n: D.day() }).toLowerCase() : '') + '\n' + (o.share ? L(o.share) : L(o.title)) + (o.marks ? '\n' + o.marks : '') + (k.r && o.score != null ? '\n' + t('rank') + ': ' + L(k.r[1]) : '');
    send(s, url);
  }
  function send(s, url) {
    if (navigator.share && FINGER.matches) navigator.share({ text: s, url: url }).catch(function (e) { if (e && e.name !== 'AbortError') D.copy(s + '\n' + url, t('resCopied')); });
    else D.copy(s + '\n' + url, t('resCopied'));
  }

  window.Play = { add: add, daily: DAILY, arcade: ARCADE, games: G, now: function () { return run; } };
  D.define('games', { show: showList }); D.define('play', { show: open });
})();
