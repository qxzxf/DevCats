/* Ядро: память, кот, звук, экран, режимы. Остальное лежит в отдельных файлах
   и подгружается, когда нужно: паспорт и зал, игры, тесты, живые фото. */
(function () {
  'use strict';
  var C = window.Content, PH = C.PHRASES, SITE = 'https://devcats.netlify.app/';
  var $ = function (i) { return document.getElementById(i); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- память ---------- */
  var KEY = 'devcats2', mem, last = raw(), snap;      // last: что лежит в браузере, snap: что мы об этом знаем
  function raw() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function plain(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function parse(s) {
    try { var o = JSON.parse(s); return plain(o) ? o : {}; } catch (e) { // запись оборвана: спасаем хотя бы серию
      var m = /"streak":(\{"d":\d+,"n":\d+[^{}]*\})/.exec(s); try { return m ? { play: { streak: JSON.parse(m[1]) } } : {}; } catch (x) { return {}; }
    }
  }
  function tidy() {
    ['seen', 'wall', 'exam'].forEach(function (k) { if (!Array.isArray(mem[k])) mem[k] = []; });
    ['play', 'quiz'].forEach(function (k) { if (!plain(mem[k])) mem[k] = {}; Object.keys(mem[k]).forEach(function (q) { if (!plain(mem[k][q])) delete mem[k][q]; }); });
    if (!plain(mem.me) || !mem.me.id) delete mem.me; if (mem.lang !== 'ru' && mem.lang !== 'en') delete mem.lang;
  }
  mem = parse(last); tidy(); snap = JSON.stringify(mem);
  /* В ту же память пишет соседняя вкладка. Берём у неё всё, чего сами не меняли, иначе старая вкладка сотрёт сегодняшний счёт.
     Объекты правим на месте: на них уже смотрят другие файлы. Итог задачи остаётся тот, что записан первым */
  function mix(my, was, its) {
    if (my.day && its.day && my.day !== its.day) { if (my.day > its.day) return; was = JSON.parse(JSON.stringify(my)); }
    Object.keys(my).forEach(function (k) { if (!(k in its) && eq(my[k], was[k])) delete my[k]; });
    Object.keys(its).forEach(function (k) {
      if (eq(my[k], its[k])) return;
      if (k === 'res' || eq(my[k], was[k]) && !(plain(my[k]) && plain(its[k]))) my[k] = its[k];
      else if (plain(my[k]) && plain(its[k])) mix(my[k], plain(was[k]) ? was[k] : {}, its[k]);
      else if (k === 'seen') my[k] = its[k].concat(my[k].filter(function (x) { return its[k].indexOf(x) < 0; }));
    });
  }
  function pull() { var now = raw(); if (!now || now === last) return false; mix(mem, JSON.parse(snap), parse(now)); tidy(); last = now; snap = JSON.stringify(mem); return true; }
  /* true, если браузер запомнил */
  function save() { var now = raw(), s; if (now && now !== last) { mix(mem, JSON.parse(snap), parse(now)); tidy(); } try { s = JSON.stringify(mem); localStorage.setItem(KEY, s); last = snap = s; return true; } catch (e) { return false; } }

  var lang = mem.lang || (/^(ru|uk|be|kk)/i.test(navigator.language || '') ? 'ru' : 'en');
  function t(k, v) {
    var s = C.UI[lang][k];
    if (v) Object.keys(v).forEach(function (n) { s = s.replace('{' + n + '}', v[n]); });
    return s;
  }
  function L(pair) { return Array.isArray(pair) ? pair[lang === 'ru' ? 0 : 1] : pair; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  /* 1 кот, 2 кота, 5 котов */
  function plural(n, ru, en) {
    if (lang !== 'ru' && en) return n === 1 ? en[0] : en[1]; // без английских форм считаем по-русски: так пишут пары [ru, en]
    var a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? ru[0] : a > 1 && a < 5 && (b < 12 || b > 14) ? ru[1] : ru[2];
  }

  /* ---------- случай и дни ---------- */
  function hash(s) { for (var h = 2166136261, i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  /* rng(зерно)(n) → целое от 0 до n-1; rng(зерно)() → дробь */
  function rng(seed) {
    var a = typeof seed === 'number' ? seed >>> 0 : hash(String(seed));
    return function (n) {
      a = a + 0x6D2B79F5 | 0; var x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
      x = ((x ^ x >>> 14) >>> 0) / 4294967296; return n ? Math.floor(x * n) : x;
    };
  }
  /* день 1 — 29 декабря 2026, считается по часам человека */
  function dayNo() { var d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 29)) / 864e5) + 1; }
  function tomorrow() { var n = new Date(), m = Math.max(1, Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4)); return { h: Math.floor(m / 60), m: m % 60 }; }

  /* ---------- выбор кота ---------- */
  var PLAIN = Object.keys(Cat.COATS).filter(function (k) { return !Cat.COATS[k].rare; });
  function defaultCoat(id) { return PLAIN[hash(id) % PLAIN.length]; }
  function byId(id) { return PH.find(function (p) { return p.id === id; }); }
  function rollCoat() {
    var keys = Object.keys(Cat.COATS), sum = keys.reduce(function (a, k) { return a + Cat.COATS[k].w; }, 0), r = Math.random() * sum;
    for (var i = 0; i < keys.length; i++) if ((r -= Cat.COATS[keys[i]].w) < 0) return keys[i];
    return 'ginger';
  }
  function shuffle(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = rnd ? rnd(i + 1) : Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  /* сначала то, чего человек ещё не видел; если выбрана тема, только из неё */
  var bag = [], bagTopic = '';
  function topicOf(id) { return Object.keys(C.TOPICS).find(function (k) { return C.TOPICS[k].ids.indexOf(id) >= 0; }); }
  function rollPhrase() {
    if (!C.TOPICS[mem.topic]) mem.topic = '';
    if (!bag.length || bagTopic !== mem.topic) {
      var all = mem.topic ? C.TOPICS[mem.topic].ids.map(byId) : PH, fresh = all.filter(function (p) { return mem.seen.indexOf(p.id) < 0; });
      bag = shuffle((fresh.length ? fresh : all).slice()); bagTopic = mem.topic;
      if (cur && bag.length > 1 && bag[bag.length - 1].id === cur.p.id) bag.unshift(bag.pop());
    }
    // дважды нажал «В точку» на одну тему: каждый третий кот про неё
    var love = {}, best; mem.wall.forEach(function (w) { var k = topicOf(w.id); love[k] = (love[k] || 0) + 1; if (!best || love[k] > love[best]) best = k; });
    if (!mem.topic && best && love[best] > 1 && Math.random() < .33) { var i = bag.findIndex(function (p) { return topicOf(p.id) === best; }); if (i >= 0) return bag.splice(i, 1)[0]; }
    return bag.pop();
  }
  function today() {
    var d = new Date();
    if (d.getDay() === 5) return byId('friday-deploy'); // по пятницам традиция
    return PH[hash('day' + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()) % PH.length];
  }
  function text(p) { return p[lang]; }
  function prop(p) { return lang === 'ru' ? p.propRu : p.propEn; }
  function sawPhrase(id) { if (mem.seen.indexOf(id) < 0) { mem.seen.push(id); save(); } }

  /* ---------- кот на мониторе ---------- */
  var room = $('room'), catEl = $('cat'), shown = {}, tails = [], pupils = [];
  function drawCat(pose, coat, pr, land, acc) {
    shown = { pose: pose, coat: coat, prop: pr };
    catEl.innerHTML = '<svg viewBox="0 -40 480 420" aria-hidden="true">' + Cat.draw(pose, coat, pr, acc || (Season.on ? 'santa' : '')) + '</svg>';
    catEl.classList.remove('land', 'pushed', 'purr', 'blink');
    if (land && !reduced) { void catEl.offsetWidth; catEl.classList.add('land'); }
    tails = [].map.call(catEl.querySelectorAll('.tail'), function (g, i) {
      return { p: g.dataset.tail.split(',').map(Number), paths: g.querySelectorAll('path'), o: i * 1.7 };
    });
    pupils = [].slice.call(catEl.querySelectorAll('.pupil'));
    look(); wake(); emit('cat', shown);
  }
  function restoreCat(land) { var w = want; drawCat(w[0], w[1], w[2], land, w[3]); }
  var want = ['loaf', 'ginger'];
  function setCat(pose, coat, pr, acc) { want = [pose, coat || shown.coat || 'ginger', pr, acc]; restoreCat(true); }

  var mx = null, my = 0;
  function look() {
    if (mx === null) return;
    pupils.forEach(function (p) {
      var par = p.parentNode, m = par.getScreenCTM(); if (!m) return;
      var q = new DOMPoint(mx, my).matrixTransform(m.inverse()), b = p.getBBox(), dx = q.x - (b.x + b.width / 2), dy = q.y - (b.y + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90);
      p.setAttribute('transform', 'translate(' + (dx / d * 4.6 * k).toFixed(1) + ' ' + (dy / d * 4 * k).toFixed(1) + ')');
    });
  }
  function lookAt(x, y) { mx = x; my = y; lookDirty = true; wake(); }
  var lookDirty = false, beat = 0;
  /* хвост и зрачки двигаем, пока есть что двигать и пока на это смотрят. В играх и тестах кот маленький, там хватает и шестнадцати кадров */
  function wake() {
    if (beat || reduced || !(tails.length || lookDirty) || room.classList.contains('nap')) return;
    beat = setTimeout(function () { requestAnimationFrame(frame); }, room.hasAttribute('data-focus') ? 52 : 20);
  }
  function frame(ms) {
    beat = 0;
    tails.forEach(function (q) { var d = Cat.tailD(q.p, ms / 620 + q.o); q.paths.forEach(function (e) { e.setAttribute('d', d); }); });
    if (lookDirty) { look(); lookDirty = false; }
    wake();
  }
  (function blink() {
    setTimeout(function () {
      catEl.classList.add('blink');
      setTimeout(function () { catEl.classList.remove('blink'); }, 130);
      blink();
    }, 2200 + Math.random() * 4200);
  })();

  /* гладить: водишь по коту — мурчит */
  var stroke = 0, lx = 0, ly = 0, purrT;
  catEl.addEventListener('pointermove', function (e) {
    stroke += Math.min(40, Math.hypot(e.clientX - lx, e.clientY - ly)); lx = e.clientX; ly = e.clientY;
    if (stroke > 260 && shown.pose !== 'missing') {
      stroke = 0; purr(true); say(lang === 'ru' ? ['мур', 'мрр', 'мур-р'] : ['purr', 'prr', 'mrr'], e);
    }
    clearTimeout(purrT); purrT = setTimeout(function () { purr(false); stroke = 0; }, 700);
  });
  catEl.addEventListener('click', function (e) {
    if (!e.isTrusted && !e.clientX) return;
    if (shown.pose === 'push' && !catEl.classList.contains('pushed')) { catEl.classList.add('pushed'); setTimeout(function () { noise(.25, 1800, .25); }, 720); return; }
    if (shown.pose === 'missing') return;
    bubble(answer()); chirp();
  });
  var pokes = 0, pokeT, lastSaid = '';
  var UA = navigator.userAgent, INSIDE = /; wv\)|Barcelona|Instagram|FBA[NV]|FB_IAB/.test(UA); // открыли прямо в Threads, Instagram или Telegram: файл там не скачать
  var AGENT = INSIDE ? 'inside' : /Firefox|FxiOS/.test(UA) ? 'firefox' : /Version\/.+Safari/.test(UA) && !/Chrom|CriOS|Android/.test(UA) ? 'safari' : '';
  function answer() {
    var d = new Date(), h = d.getHours(), a = C.CATSAYS.any.slice();
    clearTimeout(pokeT); pokeT = setTimeout(function () { pokes = 0; }, 6000);
    if (++pokes === 2 && AGENT) { var own = C.CATSAYS[AGENT]; AGENT = ''; return lastSaid = L(own); } // один раз за заход узнаёт браузер
    if (pokes > 4) a = C.CATSAYS.poke;
    else { if (d.getDay() === 5) a = a.concat(C.CATSAYS.friday); if (d.getDay() % 6 === 0) a = a.concat(C.CATSAYS.weekend); if (h >= 23 || h < 6) a = a.concat(C.CATSAYS.night); if (h > 11 && h < 15) a = a.concat(C.CATSAYS.lunch); }
    a = a.map(L).filter(function (x) { return x !== lastSaid; });
    return lastSaid = a[Math.floor(Math.random() * a.length)];
  }
  /* бумажное облачко у головы кота. Место выбирает само: сбоку, у́же, выше или ниже, лишь бы не на морде, не на снежном и не на фразе */
  var bubT;
  function cover(r, x, y, w, h, ok) { return r ? Math.max(0, Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top)) / ((r.right - r.left) * (r.bottom - r.top)) - ok) : 0; }
  function bubble(s, ms) {
    var b = $('bubble'), q = (catEl.querySelector('.head') || catEl.firstChild).getBoundingClientRect(), z = window.DevCats.snow && window.DevCats.snow.rect(), p = view.querySelector('.phrase p'), W = innerWidth, mid = (q.left + q.right) / 2, best = null, full;
    if (!b) { b = document.createElement('div'); b.id = 'bubble'; b.className = 'bubble'; b.setAttribute('role', 'status'); room.appendChild(b); }
    b.textContent = s; b.classList.remove('on', 'left', 'under'); b.onclick = null; b.style.pointerEvents = b.style.maxWidth = ''; void b.offsetWidth;
    full = b.offsetWidth; p = p && p.getBoundingClientRect(); z = z && { left: z.left, right: z.right, top: z.top, bottom: z.top + z.height / 2 };
    [full, W - q.right, q.left, z ? z.left - q.right : 0].forEach(function (max, n) {
      max = Math.floor(max); if (n && (max < 96 || max >= full)) return;
      b.style.maxWidth = n ? max + 'px' : ''; var w = b.offsetWidth, h = b.offsetHeight, up = q.top - h * .4; if (n && h > 116) return; // столбик по слову в строке не нужен
      [[q.right - 6, up], [q.left - w + 6, up], [mid - w / 2, q.top - h - 4], [q.right - 6, q.top - h], [q.left - w + 6, q.top - h], [mid - w / 2, q.bottom], [q.left - w / 2, q.bottom - 8], [q.right - w / 2, q.bottom - 8]].forEach(function (c, i) {
        var x = Math.max(6, Math.min(W - w - 6, c[0])), y = Math.max(6, c[1]), k = cover(q, x, y, w, h, .1) * 3 + cover(z, x, y, w, h, .1) * 2 + cover(p, x, y, w, h, 0) * 2 + i * .03 + (n ? .05 : 0);
        if (!best || k < best.k) best = { k: k, x: x, y: y, m: b.style.maxWidth, l: x + w / 2 < mid, u: i > 4 };
      });
    });
    b.style.maxWidth = best.m; b.classList.toggle('left', best.l); b.classList.toggle('under', best.u); b.style.left = best.x + 'px'; b.style.top = best.y + 'px';
    b.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(function () { b.classList.remove('on'); }, ms || 2200);
  }
  function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  function purr(on) {
    catEl.classList.toggle('purr', on);
    if (on) buzz([12, 40, 12, 40, 12]);
    purrSound(on);
  }
  function say(list, e) {
    var s = document.createElement('span');
    s.className = 'meow'; s.textContent = list[Math.floor(Math.random() * list.length)];
    s.style.left = e.clientX + 'px'; s.style.top = e.clientY - 30 + 'px';
    s.style.setProperty('--dx', Math.random() * 50 - 25 + 'px'); s.style.setProperty('--r', Math.random() * 24 - 12 + 'deg');
    $('room').appendChild(s); setTimeout(function () { s.remove(); }, 1100);
  }

  /* ---------- звук: всё синтезируется, файлов нет ---------- */
  var ac, purrNode;
  function audio() {
    if (!mem.sound) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(function () {}); } catch (e) { return null; }
    return ac;
  }
  /* айфон в беззвучном режиме глушит всё, кроме музыки, которую включили нарочно. Гирлянда как раз такая, а мяуканье пусть молчит */
  var hush;
  function loud() {
    var s = navigator.audioSession; if (!s) return;
    if (s.type !== 'playback') s.type = 'playback'; clearTimeout(hush); hush = setTimeout(function () { s.type = 'auto'; }, 4000);
  }
  function noiseSrc(a, sec) {
    var b = a.createBuffer(1, Math.ceil(a.sampleRate * sec), a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(); s.buffer = b; return s;
  }
  function noise(sec, freq, vol) {
    var a = audio(); if (!a) return;
    var s = noiseSrc(a, sec), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + sec);
    s.connect(f).connect(g).connect(a.destination); s.start();
  }
  /* tone(440, .1, { type: 'square', vol: .08, at: 0, to: 880 }) — писк динамика */
  function tone(freq, sec, o) {
    var a = audio(); if (!a) return; o = o || {};
    var s = a.createOscillator(), g = a.createGain(), n = a.currentTime + (o.at || 0), v = o.vol || .08;
    s.type = o.type || 'square'; s.frequency.setValueAtTime(freq, n); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, n + sec);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .008); g.gain.setValueAtTime(v, n + sec * .6); g.gain.linearRampToValueAtTime(0, n + sec);
    s.connect(g).connect(a.destination); s.start(n); s.stop(n + sec + .02);
  }
  function click() { noise(.035, 2600 + Math.random() * 500, .5); setTimeout(function () { noise(.03, 1500, .22); }, 70); }
  function chirp() {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(), n = a.currentTime;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(480, n); o.frequency.linearRampToValueAtTime(760, n + .12); o.frequency.linearRampToValueAtTime(430, n + .42);
    f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(900, n); f.frequency.linearRampToValueAtTime(1900, n + .14); f.frequency.linearRampToValueAtTime(800, n + .42);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.16, n + .06); g.gain.linearRampToValueAtTime(0, n + .44);
    o.connect(f).connect(g).connect(a.destination); o.start(); o.stop(n + .45);
  }
  function purrSound(on) {
    if (!on) { if (purrNode) { purrNode.stop(); purrNode = null; } return; }
    var a = audio(); if (!a || purrNode) return;
    var s = noiseSrc(a, 1), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain();
    s.loop = true; f.type = 'lowpass'; f.frequency.value = 190; g.gain.value = .5; l.frequency.value = 24; lg.gain.value = .5;
    l.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(a.destination); s.start(); l.start(); purrNode = s;
  }

  /* ---------- кто я: случайный номер, без имени и почты ---------- */
  var ONLINE = /^https?:/.test(location.protocol);
  function hex(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return [].map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function me() { if (!mem.me) { mem.me = { id: hex(6), key: hex(16) }; save(); } return mem.me; }
  /* api('hall') читает, api('hall', {a: 'pet', …}) пишет. Ошибка приходит кодом-строкой */
  function api(name, body) {
    if (!ONLINE) return Promise.reject('off');
    if (body) { body.id = me().id; body.key = me().key; }
    return fetch('/api/' + name, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(function () { throw 'net'; }).then(function (x) {
      if (x.status === 429) throw 'slow';
      if (!/json/.test(x.headers.get('content-type') || '')) throw 'off';
      return x.json().then(function (d) { if (!x.ok) throw d.error || 'net'; return d; });
    });
  }

  /* ---------- события для модулей ---------- */
  var subs = {};
  function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); return function () { subs[ev] = subs[ev].filter(function (f) { return f !== fn; }); }; }
  function emit(ev, x) { (subs[ev] || []).slice().forEach(function (f) { f(x); }); }

  /* ---------- экран и режимы ---------- */
  var view = $('view'), mode = '', cur = null, typing, tick, bye = null, keyFn = null, stayFn = null, up = '';
  function status(l, r) { $('statL').innerHTML = l || ''; $('statR').textContent = r || ''; $('statR').disabled = mode !== 'cat'; }
  function path(s) { var e = $('path'); e.textContent = s; if (e.scrollWidth > e.clientWidth + 1) e.textContent = s.replace(/^C:\\DEVCATS\\/, ''); } // на узком экране папку опускаем, имя важнее
  function seenText() {
    var k = C.TOPICS[mem.topic]; if (!k) return t('seen', { n: mem.seen.length, m: PH.length });
    return t('topicOn', { t: L(k.name), n: k.ids.filter(function (id) { return mem.seen.indexOf(id) >= 0; }).length, m: k.ids.length });
  }

  var said = '';
  function phrase(s, instant) {
    clearInterval(typing); said = s; if ($('live').textContent !== s) $('live').textContent = s; // читалка произносит новую фразу сама
    view.innerHTML = '<div class="phrase"><p></p></div>';
    var box = view.firstChild, p = box.firstChild, cs, sizes = [80, 64, 56, 48, 40, 32, 24, 20, 16], i = 0;
    p.textContent = s;
    cs = getComputedStyle(box);
    var h = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var longest = Math.max.apply(null, s.split(' ').map(function (x) { return x.length; }));
    if (s.length > 14) i = 1;
    for (; i < sizes.length; i++) {
      p.style.fontSize = sizes[i] + 'px';
      if (p.offsetHeight <= h && (longest * sizes[i] / 2 <= w || sizes[i] <= 24)) break;
    }
    p.innerHTML = esc(s) + '<u></u>'; if (p.getBoundingClientRect().left + p.scrollWidth > box.getBoundingClientRect().right - 2) box.classList.add('tight'); // курсор наехал бы на рамку
    if (instant || reduced) return;
    var n = 0, step = Math.max(1, Math.round(s.length / 34));
    typing = setInterval(function () {
      n = Math.min(s.length, n + step);
      p.innerHTML = esc(s.slice(0, n)) + '<u></u><i>' + esc(s.slice(n)) + '</i>'; // ненапечатанное прозрачное: место занято, а читалка получает фразу целиком
      if (n >= s.length) clearInterval(typing);
    }, 18);
  }

  /* setMode('exam', { focus: 1, nav: 'pass', up: 'pass', hash: 'exam', path: 'C:\\…' })
     focus — крупный экран без клавиатуры, nav — что подсветить в меню, up — куда ведёт Esc ('test/js' — с аргументом) */
  function setMode(m, o) {
    o = o || {};
    if (bye) { var f = bye; bye = null; f(); }
    var changed = mode !== m, box = view.querySelector('.scroll');
    if (changed && KEEP[mode] && box) tops[mode] = (box.querySelector('input') || {}).value ? 0 : box.scrollTop;
    if (changed) lost = !!KEEP[m];
    clearInterval(typing); clearInterval(tick); dropBug(); keyFn = stayFn = null;
    mode = m; up = o.up || 'cat'; room.dataset.mode = m;
    room.toggleAttribute('data-focus', !!o.focus); room.toggleAttribute('data-play', !!o.play);
    room.classList.remove('off');
    if (o.path) path(o.path);
    if (o.hash != null) setHash(o.hash, changed || o.push);
    nav(o.nav || m); syncHit(); emit('mode', m);
  }
  /* экран перерисовали вместе с кнопкой, на которой стоял фокус: ставим его на заголовок нового экрана, иначе клавиатура и читалка начинают с начала страницы */
  var held = false, lost = false, tops = {}, KEEP = { games: 1, tests: 1, cats: 1, hall: 1, wall: 1 };
  document.addEventListener('focusin', function () { held = true; });
  new MutationObserver(function () {
    var a = document.activeElement, h, box = lost && view.querySelector('.scroll');
    if (box) { lost = false; box.scrollTop = tops[mode] || 0; } // вернулся в список, а он на том же месте
    if (!held || a && a !== document.body && a.getClientRects().length) return;
    held = false; h = view.querySelector('h2, .phrase p');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }).observe(view, { childList: true });
  /* «Назад» уводит из раздела, а не листает котов задом наперёд: из мессенджера заходят на минуту и хотят обратно.
     Прошлого кота и прошлое фото помнят свайп и стрелка */
  var been = { cat: [], live: [] }; try { been = JSON.parse(sessionStorage.dcBeen); } catch (e) {} // телефон выгружает вкладку, пока её не смотрят
  function trail(h) { var q = been[mode]; if (!q) return; if (q[q.length - 1] !== h) q.push(h); try { sessionStorage.dcBeen = JSON.stringify({ cat: been.cat.slice(-30), live: been.live.slice(-30) }); } catch (e) {} }
  /* запись, под которой сразу первый экран, помечена единицей: возвращаясь на него, шагаем назад, а не кладём сверху второй такой же */
  function place(h, push) { try { history[push ? 'pushState' : 'replaceState'](push ? +!location.hash : history.state, '', h ? '#' + h : location.pathname + location.search); } catch (e) {} }
  function home() { if (history.state !== 1) return false; history.back(); return true; }
  function setHash(h, push) {
    trail(h); if ((h ? location.hash === '#' + h : !location.hash) || !h && !push && home()) return;
    place(h, push && !routing);
  }
  function prev() {
    var q = been[mode], h; if (!q || q.length < 2) return; q.pop(); h = q[q.length - 1];
    if (h || !home()) { place(h); route(); }
  }

  function showCat(p, coat, opts) {
    opts = opts || {};
    var isDay = p.id === today().id && opts.day;
    cur = { p: p, coat: coat, day: opts.day };
    sawPhrase(p.id);
    setMode('cat', { hash: opts.day ? '' : p.id + '/' + coat, push: !location.hash });
    if (!opts.keep) setCat(p.pose, coat, prop(p)); else drawCat(p.pose, coat, prop(p));
    path(isDay ? t('today') : 'C:\\DEVCATS\\' + p.id + '.cat');
    var c = Cat.COATS[coat];
    status(p.pose === 'missing' ? '—' : c[lang] + (c.rare ? ' <span class="rare">' + t('rare') + '</span>' : ''), seenText());
    phrase(text(p), opts.keep);
  }
  function next() {
    if (!mem.all && mem.seen.length >= PH.length) { mem.all = 1; save(); message(t('seenAll'), 'senior'); return; }
    showCat(rollPhrase(), rollCoat());
  }

  /* ---------- баги ползают по экрану ---------- */
  var bugEl = null, bugT;
  function dropBug() { if (bugEl) { bugEl.remove(); bugEl = null; } }
  function planBug() { clearTimeout(bugT); bugT = setTimeout(function () { if (mode === 'cat' && !document.hidden && !bugEl && !room.matches('.off, .nap')) spawnBug(); planBug(); }, 14000 + Math.random() * 22000); }
  function spawnBug() {
    if (reduced) return;
    var b = document.createElement('button'), back = Math.random() < .5;
    b.type = 'button'; b.className = 'crawler' + (back ? ' back' : ''); b.setAttribute('aria-label', t('bug')); b.tabIndex = -1;
    b.style.top = 22 + Math.random() * 52 + '%';
    b.innerHTML = '<svg viewBox="0 0 56 44" aria-hidden="true"><path d="M16 12l-8 -9M26 10l2 -9M37 12l8 -9M16 32l-8 9M26 34l2 9M37 32l8 9M46 19l8 -5M46 25l8 5" stroke="#211b28" stroke-width="4" stroke-linecap="round"/><ellipse cx="27" cy="22" rx="20" ry="14" fill="#fc5454" stroke="#211b28" stroke-width="4"/><path d="M8 22h30M38 11q6 11 0 22" stroke="#211b28" stroke-width="3" fill="none"/></svg>';
    b.addEventListener('animationend', function (e) { if (e.target === b) { if (bugEl === b) bugEl = null; b.remove(); } });
    b.addEventListener('click', function () {
      if (b.classList.contains('squash')) return;
      b.classList.add('squash'); bugEl = null; mem.bugs = (mem.bugs || 0) + 1; save(); noise(.08, 500, .6);
      setTimeout(function () { b.remove(); }, 380);
      if (Math.random() < .3) { toast(t('bugTwo')); setTimeout(function () { if (mode === 'cat') { spawnBug(); spawnBug(); } }, 500); } else toast(t('bugGot', { n: mem.bugs }));
    });
    b.style.setProperty('--w', $('screen').clientWidth + 4 + 'px'); bugEl = b; $('screen').appendChild(b);
  }

  /* ---------- лазер ---------- */
  var laser = false, chase = 0;
  function laserMove(x, y) {
    var d = $('dot'); d.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    var q = catEl.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height * .35;
    [].forEach.call(catEl.querySelectorAll('.head'), function (h) { h.style.transform = 'rotate(' + Math.max(-16, Math.min(16, (x - cx) / 22)).toFixed(1) + 'deg) translateY(' + Math.max(-4, Math.min(7, (y - cy) / 60)).toFixed(1) + 'px)'; });
    if (++chase > 70 && !reduced) { chase = 0; catEl.classList.remove('land'); void catEl.offsetWidth; catEl.classList.add('land'); }
  }
  function laserSet(v) {
    laser = v; $('laser').setAttribute('aria-pressed', v); $('dot').hidden = !v; room.classList.toggle('lasing', v);
    if (!v) catEl.querySelectorAll('.head').forEach(function (h) { h.style.transform = ''; });
  }
  $('laser').addEventListener('click', function (e) {
    click(); laserSet(!laser);
    if (laser) { if (mode === 'cat') setCat('stare', shown.coat); laserMove(e.clientX, e.clientY); } else if (mode === 'cat' && cur) setCat(cur.p.pose, cur.coat, prop(cur.p));
  });
  on('mode', function (m) { if (laser && m !== 'cat') laserSet(false); });

  /* ---------- стена ---------- */
  function photo(id) { return (window.Photos || []).find(function (x) { return x.id === id; }); }
  /* живое фото: AVIF на треть легче, а кто его не понимает, берёт WebP */
  function shot(id, alt, how) { id = 'live/' + esc(id); return '<picture><source type="image/avif" srcset="' + id + '.avif"><img src="' + id + '.webp" width="960" height="720" alt="' + esc(alt || '') + '"' + (how || '') + '></picture>'; }
  function thumb(w) { return w.f ? shot(w.f, '', ' loading="lazy"') : '<svg viewBox="0 -30 480 330" aria-hidden="true">' + Cat.draw((byId(w.id) || PH[0]).pose, w.c, prop(byId(w.id) || PH[0])) + '</svg>'; }
  function openPin(w) { if (w.f) go('live', w); else showCat(byId(w.id), w.c); }
  function showWall() {
    setMode('wall', { focus: 1, hash: 'wall', path: 'C:\\DEVCATS\\WALL' }); setCat(mem.wall.length ? 'loaf' : 'missing', defaultCoat('wall')); status(seenText(), '');
    if (!mem.wall.length) { view.innerHTML = '<div class="center"><h2>' + t('wallTitle') + '</h2><p>' + t('wallEmpty') + '</p><button type="button" class="dos">' + t('wallGo') + '</button></div>'; view.querySelector('.dos').addEventListener('click', function () { go('cat'); }); return; }
    view.innerHTML = '<div class="scroll"><h2>' + t('wallTitle') + '</h2><ul class="wall">' + mem.wall.map(function (w, i) {
      return '<li><button type="button" class="open" data-o="' + i + '">' + thumb(w) + '<span>' + esc(text(byId(w.id))) + '</span></button><button type="button" class="rm" data-r="' + i + '">' + t('remove') + '</button></li>';
    }).join('') + '</ul></div>';
    view.querySelector('.wall').addEventListener('click', function (e) {
      var o = e.target.closest('[data-o]'), r = e.target.closest('[data-r]');
      if (o) openPin(mem.wall[+o.dataset.o]);
      if (r) { var y = view.firstChild.scrollTop; mem.wall.splice(+r.dataset.r, 1); save(); pins(); showWall(); view.firstChild.scrollTop = y; }
    });
  }
  /* последние шесть висят на настоящей стене вокруг монитора */
  var SPOTS = [['l', 34, -4], ['r', 8, 5], ['l', 57, 6], ['r', 56, -5], ['l2', 44, -7], ['r2', 30, 4]];
  function pins() {
    var side = (innerWidth - $('monitor').offsetWidth) / 2, wide = side > 330;
    $('pins').innerHTML = side < 175 ? '' : mem.wall.slice(0, wide ? 6 : 4).map(function (w, i) {
      var s = SPOTS[i], off = wide ? (s[0].length > 1 ? side * .25 : side * .7) : side / 2;
      return '<button type="button" class="pin" data-i="' + i + '" style="--r:' + s[2] + 'deg;' + (s[0][0] === 'l' ? 'left' : 'right') + ':' + Math.round(off - 66) + 'px;top:' + s[1] + '%">' + thumb(w) + '<span>' + esc(text(byId(w.id))) + '</span></button>';
    }).join('');
  }
  $('pins').addEventListener('click', function (e) { var b = e.target.closest('.pin'); if (b) openPin(mem.wall[+b.dataset.i]); });

  /* что сейчас можно повесить на стену: нарисованный кот {id, c} или фото {id, f} */
  var live = null;
  function current() {
    if (mode === 'cat' && cur) return { id: cur.p.id, c: cur.coat };
    if (mode === 'live' && live) return live;
    return null;
  }
  function wallIndex() { var c = current(); return c ? mem.wall.findIndex(function (w) { return w.id === c.id && (w.f || '') === (c.f || '') && (w.c || '') === (c.c || ''); }) : -1; }
  function syncHit() {
    var on = wallIndex() >= 0;
    [].forEach.call(document.querySelectorAll('.k-hit'), function (b) { b.setAttribute('aria-pressed', on); var s = b.querySelector('span'); if (s) s.textContent = t(on ? 'unhit' : 'hit'); b.setAttribute('aria-label', t(on ? 'unhit' : 'hit')); });
  }
  function hit() {
    var c = current(), i = wallIndex(); if (!c) { bubble(t('noPin'), 3400); chirp(); return; } // на экране сообщение, а не кот
    if (i >= 0) mem.wall.splice(i, 1); else mem.wall = [{ id: c.id, c: c.c, f: c.f }].concat(mem.wall).slice(0, 60);
    save(); pins(); syncHit(); toast(t(i >= 0 ? 'unpinned' : 'pinned'));
  }

  /* выход */
  var exitN = 0;
  function showExit() {
    setMode('exit', { hash: 'exit', path: 'C:\\' }); setCat(['judge', 'butt', 'loaf', 'hide', 'judge'][exitN % 5], rollCoat()); status('', '');
    var list = t('exit').filter(function (s) { return !matchMedia('(hover:none)').matches || !/:q!/.test(s); });
    phrase(list[exitN++ % list.length]);
  }
  function message(s, pose) { setMode('exit', { path: 'DEVCATS' }); setCat(pose, rollCoat()); status('', ''); phrase(s); }

  /* ---------- поделиться ---------- */
  function base() { return /^https?:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') : SITE; }
  function link() {
    var c = current(), id = c ? c.id : cur ? cur.p.id : today().id;
    return base() + 'c/' + (lang === 'en' ? 'en/' : '') + id + '.html' + (c && c.c ? '#' + c.c : '');
  }
  function copy(s, ok) {
    function old() { // браузеры внутри соцсетей новый буфер не дают, а старую команду понимают
      var a = document.createElement('textarea'), was = document.activeElement, r = false;
      a.value = s; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; (document.querySelector('dialog[open]') || document.body).appendChild(a);
      a.select(); a.setSelectionRange(0, s.length); try { r = document.execCommand('copy'); } catch (e) {} a.remove(); if (was && was.focus) was.focus({ preventScroll: true });
      if (r) toast(ok); else toast(t('copyFail') + s, 7000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { toast(ok); }, old); else old();
  }
  function download(b, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); /* Сафари сначала спрашивает разрешение */ toast(t('saved'));
  }
  /* телефон: системное окно. Компьютер: картинка в буфере, осталось вставить в чат */
  function sendFile(b, name, txt, url) {
    var file = new File([b], name, { type: 'image/png' }), data = { files: [file], text: txt + ' ' + url };
    if (navigator.canShare && navigator.canShare(data) && matchMedia('(pointer:coarse)').matches)
      return navigator.share(data).catch(function (e) { if (e && e.name !== 'AbortError') { if (INSIDE) copy(txt + ' ' + url, t('copied')); else download(b, name); } });
    if (INSIDE) { copy(txt + ' ' + url, t('copied')); return Promise.resolve(); }
    var acts = [[t('asLink'), function () { copy(txt + ' ' + url, t('copied')); }], [t('asFile'), function () { download(b, name); }]];
    if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) { download(b, name); toast(t('saved'), 6000, acts.slice(0, 1)); return Promise.resolve(); }
    return navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { toast(t('copiedPic'), 7000, acts); }, function () { download(b, name); toast(t('saved'), 6000, acts.slice(0, 1)); });
  }
  function share() {
    var c = current(), hat = Season.on ? 'santa' : '';
    if (!c && mode === 'exit') { // уходит то, что на экране: сама шутка и адрес сайта
      Card.scene({ pose: shown.pose, coat: shown.coat, text: said, prop: shown.prop, acc: hat }).then(Card.blob).then(function (b) { return sendFile(b, 'devcats.png', t('shareText') + ':', base()); }).catch(function () { copy(base(), t('copied')); });
      return;
    }
    if (!c) { if (!cur) return; c = { id: cur.p.id, c: cur.coat }; }
    var p = byId(c.id), url = link(), img = c.f && view.querySelector('.lv img');
    if (c.f) url = base() + 'c/' + (lang === 'en' ? 'en/' : '') + 'live-' + c.f + '.html#' + c.id;
    (img ? Card.photo(img, text(p), live.credit) : Card.scene({ pose: p.pose, coat: c.c, text: text(p), prop: prop(p), acc: hat }))
      .then(Card.blob).then(function (b) { return sendFile(b, 'devcats-' + p.id + '.png', t('shareText') + ':', url); }).catch(function () { copy(url, t('copied')); });
  }
  function markdown() {
    var c = current(), p = c ? byId(c.id) : cur ? cur.p : today(), en = lang === 'en' ? 'en/' : '';
    copy('[![' + text(p).replace(/([\[\]\\*_<>`!])/g, '\\$1') + '](' + base() + 'c/' + en + p.id + '.png)](' + base() + 'c/' + en + p.id + '.html)', t('copiedMd'));
  }

  var tt, from = null, note = $('toast');
  document.addEventListener('close', function (e) { if (e.target.contains(note)) room.appendChild(note); }, true); // окно уходит вместе с сообщением внутри, а оно одно на весь сайт
  function toast(s, ms, acts) {
    var e = note, host = document.querySelector('dialog[open]') || room; // под открытым окном сообщения не видно
    if (!e.contains(document.activeElement)) from = document.activeElement;
    if (e.parentNode !== host) host.appendChild(e);
    function off() { if (e.contains(document.activeElement) && from) from.focus({ preventScroll: true }); e.classList.remove('on'); [].forEach.call(e.querySelectorAll('button'), function (b) { b.tabIndex = -1; }); } // ушедшее не ловит Tab
    e.textContent = s; (acts || []).forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q[0]; b.addEventListener('click', function () { off(); q[1](); }); e.append(' ', b); });
    e.onclick = function (x) { if (x.target === e) off(); }; // ткнул в само сообщение: прочитал, убираем
    e.classList.toggle('acts', !!acts); e.classList.add('on'); clearTimeout(tt);
    tt = setTimeout(function hide() { // пока на кнопке мышь или фокус, сообщение не уходит. После пальца наведение залипает, ему не верим
      if (acts && e.matches(matchMedia('(hover:hover)').matches ? ':hover, :focus-within' : ':focus-within')) tt = setTimeout(hide, 1500); else off();
    }, acts ? Math.max(ms || 0, 8000) : ms || 2200);
  }

  /* ---------- меню и подгрузка ---------- */
  var V = {};                                   // отпечатки файлов, их вписывает tools/build.js
  var loaded = {};
  function addr(f) { return V[f] ? f + '?v=' + V[f] : f; }
  /* файлы качаются все сразу, но скрипт запускается только после своих стилей: он сразу меряет экран */
  function load(files) {
    var css = [];
    return Promise.all((files || []).map(function (f) {
      var sheet = /\.css$/.test(f);
      loaded[f] = loaded[f] || new Promise(function (ok, no) {
        function put() {
          var e = document.createElement(sheet ? 'link' : 'script');
          if (sheet) { e.rel = 'stylesheet'; e.href = addr(f); } else { e.async = false; e.src = addr(f); }
          e.onload = ok; e.onerror = function () { delete loaded[f]; e.remove(); no(f); };
          document.head.appendChild(e);
        }
        if (sheet || !css.length) return put();
        var h = document.createElement('link'); h.rel = 'preload'; h.as = 'script'; h.href = addr(f); document.head.appendChild(h);
        Promise.all(css).then(put, function () { delete loaded[f]; no(f); });
      });
      if (sheet) css.push(loaded[f]);
      return loaded[f];
    }));
  }
  /* тихо положить файлы в кэш, чтобы потом открылось сразу. На совсем плохой сети и с экономией трафика не мешаем */
  function warm(files) {
    var c = navigator.connection; if (!ONLINE || c && (c.saveData || /2g/.test(c.effectiveType))) return;
    files.forEach(function (f) { if (!loaded[f]) fetch(addr(f), { priority: 'low' }).catch(function () {}); });
  }
  /* вкладку не закрывают неделями, а сайт за это время обновился. Узнаём об этом, когда к ней вернулись
     или когда что-то не загрузилось, и на следующем переходе перечитываем страницу целиком */
  var BUILD = document.documentElement.dataset.build, asked = Date.now(), stale = false;
  function newer() {
    if (!BUILD) return Promise.resolve(false);
    return fetch('build.txt', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : BUILD; }).then(function (s) { return stale = s.trim() !== BUILD; }, function () { return false; });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - asked > 18e5) { asked = Date.now(); newer(); } });
  function again(id, arg) {
    var was; try { was = sessionStorage.dcAgain; sessionStorage.dcAgain = BUILD; } catch (e) {}
    if (was === BUILD) return stale = false; // уже перечитывали и получили то же самое: по кругу не ходим
    history.replaceState(null, '', '#' + (id === 'cat' ? '' : id + (arg != null && arg !== '' ? '/' + arg : ''))); location.reload(); return true;
  }
  /* украшения грузятся сами, и пожаловаться некому: моргнула сеть, пробуем ещё */
  function try3(f, left) { load(f).catch(function () { if (left) setTimeout(function () { try3(f, left - 1); }, 5000); }); }
  /* режим: files подгрузить, show(аргумент) показать */
  var PASS = ['css/play.css', 'css/pass.css', 'js/pass.js'];
  var modes = {
    cat: { show: function () { if (mode === 'cat' || !cur) next(); else showCat(cur.p, cur.coat, { day: cur.day }); } },
    wall: { files: ['js/photos.js'], show: showWall },
    exit: { show: showExit },
    pass: { files: PASS }, exam: { files: PASS }, github: { files: PASS }, hall: { files: PASS },
    cats: { files: ['css/play.css', 'js/cats.js'] },
    live: { files: ['css/live.css', 'js/photos.js', 'js/live.js'] },
    games: { files: ['css/play.css', 'js/play.js'] }, play: { files: ['css/play.css', 'js/play.js'] },
    tests: { files: ['css/play.css', 'css/quiz.css', 'js/quiz.js'] }, test: { files: ['css/play.css', 'css/quiz.css', 'js/quiz.js'] }
  };
  function define(id, m) { modes[id] = Object.assign(modes[id] || {}, m); }
  var going = 0;
  function go(id, arg) {
    var m = modes[id], n = ++going, slow;
    if (!m) return;
    if (stale && again(id, arg)) return;
    if (!m.files) return m.show(arg);
    slow = setTimeout(function () { if (n === going) toast(t('loading'), 20000); }, 400);
    function done() { clearTimeout(slow); if ($('toast').textContent === t('loading')) $('toast').classList.remove('on'); }
    return load(m.files).then(function () { if (n === going) return modes[id].show(arg); }).then(done, function (e) {
      if (e instanceof Error) console.error(e);
      return newer().then(function (y) { done(); if (n !== going || y && again(id, arg)) return; if (!mode) go('cat'); toast(t('loadErr'), 4000); });
    });
  }

  var NAV = [['1', 'f1', 'cat'], ['2', 'f2', 'games'], ['3', 'f3', 'tests'], ['4', 'f4', 'pass'], ['5', 'f5', 'hall'], ['6', 'f6', 'live'], ['7', 'f7', 'wall'], ['0', 'f0', 'exit']];
  var navAt = 'cat', DAILY = window.Content.GAMES.daily.length;
  function fresh() { var p = mem.play.today; return !p || p.d !== dayNo() || p.n < DAILY; }
  function nav(m) {
    var at = NAV.findIndex(function (q) { return q[2] === (navAt = m); });
    // на телефоне в крупном режиме одна строка: четыре главных и текущий
    $('fbar').innerHTML = NAV.map(function (q, i) {
      return '<button type="button" data-m="' + q[2] + '"' + (i === at ? ' aria-current="page"' : '') + (i > 4 || i === 4 && at > 4 ? i === at ? '' : ' class="x"' : '') + (q[2] === 'games' && fresh() ? ' data-new' : '') + '><b>' + q[0] + '</b><span>' + t(q[1]) + '</span></button>';
    }).join('');
  }
  /* своя нижняя строка: bar([['Esc', 'Выйти', fn], ...]). setMode возвращает обычное меню */
  function bar(list) {
    $('fbar').innerHTML = list.map(function (q, i) { return '<button type="button" data-b="' + i + '"><b>' + esc(q[0]) + '</b><span>' + esc(q[1]) + '</span></button>'; }).join('');
    bar.list = list;
  }
  $('fbar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; click();
    if (b.dataset.m) go(b.dataset.m); else bar.list[+b.dataset.b][2]();
  });
  function advance() { if (mode === 'live') go('live'); else next(); }
  $('kNext').addEventListener('click', function () { click(); advance(); });
  var sx = null, sy;
  $('screen').addEventListener('pointerdown', function (e) { sx = e.pointerType === 'mouse' || mode !== 'cat' && mode !== 'live' ? null : e.clientX; sy = e.clientY; });
  $('screen').addEventListener('pointerup', function (e) {
    if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) { click(); if (dx < 0) advance(); else prev(); }
  });
  $('screen').addEventListener('pointercancel', function () { sx = null; });
  $('kHit').addEventListener('click', function () { click(); hit(); });
  $('kShare').addEventListener('click', function () { click(); share(); });
  $('kMd').addEventListener('click', function () { click(); markdown(); });
  $('kSound').addEventListener('click', function () { mem.sound = !mem.sound; save(); this.setAttribute('aria-pressed', !!mem.sound); if (mem.sound) chirp(); else purrSound(false); toast(t(mem.sound ? 'soundOn' : 'soundOff'), 1200); emit('sound', !!mem.sound); });
  $('kLang').addEventListener('click', function () { click(); lang = mem.lang = lang === 'ru' ? 'en' : 'ru'; save(); labels(); nav(navAt); emit('lang', lang); refresh('lang'); });
  $('statR').addEventListener('click', function () { click(); go('cats'); });
  $('calendar').addEventListener('click', function () { showCat(today(), defaultCoat(today().id), { day: 1 }); });
  $('duck').addEventListener('click', function () { var d = C.DUCK[Math.floor(Math.random() * C.DUCK.length)]; noise(.09, 900, .5); toast(L(d), 3200); });
  $('screen').addEventListener('click', function () { if (room.classList.contains('off')) $('power').click(); });
  $('power').addEventListener('click', function (e) {
    e.stopPropagation();
    click();
    if (room.classList.contains('off')) { room.classList.remove('off'); restoreCat(true); refresh('on'); return; }
    emit('off'); dropBug(); room.classList.add('off'); drawCat('judge', shown.coat); toast(t('off'), 3000);
  });
  function setNight(n) { room.classList.toggle('night', n); $('light').setAttribute('aria-pressed', n); document.querySelector('meta[name=theme-color]').content = n ? '#3a4168' : '#dbe7e4'; emit('night', n); }
  $('light').addEventListener('click', function () { mem.night = !room.classList.contains('night'); save(); click(); setNight(mem.night); });

  var typed = '', EGGS = [
    [':q!', ['E492: Не команда редактора: q!', 'E492: Not an editor command: q!'], 'judge'],
    ['sudo', ['Кота нет в файле sudoers. Об инциденте будет доложено', 'cat is not in the sudoers file. This incident will be reported'], 'judge'],
    ['git push', ['Everything up-to-date. А закоммитить?', 'Everything up-to-date. Did you commit, though?'], 'loaf'],
    ['ls', ['корм.txt  мышь/  диван/  не_трогать.sh', 'food.txt  mouse/  sofa/  do_not_touch.sh'], 'stare'],
    ['whoami', ['человек, который открывает банку', 'the human who opens the can'], 'judge'],
    ['make love', ['make: *** No rule to make target ‘love’. Stop.', 'make: *** No rule to make target ‘love’. Stop.'], 'loaf'],
    ['idkfa', ['Лапы. Когти. Все ключи', 'Paws. Claws. All the keys'], 'laptop'],
    ['мяу', ['мяу', 'meow'], 'belly'], ['meow', ['мяу', 'meow'], 'belly']
  ];
  document.addEventListener('keydown', function (e) {
    idle();
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    var el = e.target, field = /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.type !== 'checkbox';
    if (keyFn && keyFn(e)) { e.preventDefault(); return; }
    if (e.key === 'Escape' && mode !== 'cat') { e.preventDefault(); var u = up.split('/'); go(u[0], u[1]); return; }
    if (field) return;
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && (mode === 'cat' || mode === 'live')) { e.preventDefault(); if (!e.repeat) { click(); if (e.key === 'ArrowRight') advance(); else prev(); } return; }
    if (e.key === '/' && mode === 'cat') { e.preventDefault(); go('cats'); return; }
    if (e.key === ' ' && !el.closest('button,a,label,input')) {
      if (mode !== 'cat' && mode !== 'live' && mode !== 'exit') return;
      e.preventDefault(); if (e.repeat) return; $('kNext').classList.add('down'); click(); advance(); return;
    }
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-12);
      var egg = EGGS.find(function (g) { return typed.slice(-g[0].length) === g[0]; });
      if (egg) { typed = ''; message(L(egg[1]), egg[2]); return; }
    }
    var m = NAV.find(function (q) { return q[0] === e.key; });
    if (m) go(m[2]);
  });
  document.addEventListener('keyup', function (e) { if (e.key === ' ') $('kNext').classList.remove('down'); });

  /* заскучал — уснул */
  var idleT, napT, napping = false, away = 0;
  function idle(quiet) {
    clearTimeout(idleT); clearTimeout(napT);
    if (napping) { napping = false; restoreCat(true); }
    if (away) {
      var n = Math.round((Date.now() - away) / 6e4) + 3; away = 0; room.classList.remove('nap'); wake();
      if (n > 9 && mode === 'cat' && quiet !== true) setTimeout(function () { if (mode === 'cat') bubble(t(n < 100 ? 'awayMin' : 'awayLong', { n: n }), 5000); }, 400);
    }
    // три минуты никто ничего не трогает: всё замирает, чтобы не греть ноутбук и не сажать телефон
    napT = setTimeout(function () { if (mode !== 'play') { away = Date.now(); room.classList.add('nap'); } }, 18e4);
    idleT = setTimeout(function () { if (mode === 'cat' && shown.pose !== 'missing' && !document.hidden) { napping = true; drawCat('sleep', shown.coat); } }, 50000);
  }
  // перевернули телефон: кот съезжает и возмущается, один раз за заход
  var spun = !matchMedia('(pointer:coarse)').matches, tilt = matchMedia('(orientation:portrait)');
  if (tilt.addEventListener) tilt.addEventListener('change', function () { if (spun || mode !== 'cat') return; spun = true; setTimeout(function () { if (mode !== 'cat') return; restoreCat(true); bubble(t('turned'), 3600); chirp(); }, 500); });
  document.addEventListener('touchstart', function () {}, { passive: true }); // айфон показывает нажатие, только если страница слушает касания
  document.addEventListener('pointermove', function (e) { lookAt(e.clientX, e.clientY); idle(); if (laser) laserMove(mx, my); }, { passive: true });
  document.addEventListener('pointerdown', function (e) { lookAt(e.clientX, e.clientY); idle(); }, { passive: true });
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? (lang === 'ru' ? 'Кот всё видит' : 'The cat can see you') : t('title'); });

  /* ---------- язык и старт ---------- */
  function labels() {
    document.documentElement.lang = lang; document.title = t('title');
    $('kNext').querySelector('span').textContent = t('next'); $('kMd').querySelector('span').textContent = t('md'); $('kShare').querySelector('span').textContent = t('share'); $('kShare').setAttribute('aria-label', t('share'));
    $('kLang').textContent = lang === 'ru' ? 'EN' : 'RU'; $('kLang').setAttribute('aria-label', t('lang')); $('kLang').lang = lang === 'ru' ? 'en' : 'ru';
    $('kSound').setAttribute('aria-label', t('sound')); $('kSound').setAttribute('aria-pressed', !!mem.sound);
    $('keyboard').setAttribute('aria-label', t('keys')); $('light').setAttribute('aria-label', t('light')); $('power').setAttribute('aria-label', t('power')); $('duck').setAttribute('aria-label', t('duck')); catEl.setAttribute('aria-label', t('petCat'));
    $('sticker').textContent = t('note'); $('source').innerHTML = '<span>' + t('star') + '</span><span>' + t('starS') + '</span>'; $('author').textContent = t('author'); $('laser').setAttribute('aria-label', t('laser')); $('fbar').setAttribute('aria-label', t('menu'));
    var d = new Date(), loc = lang === 'ru' ? 'ru' : 'en-GB', f = function (o) { return d.toLocaleDateString(loc, o); };
    $('calDay').textContent = d.getDate(); $('calWeek').textContent = f({ weekday: 'long' });
    $('calMonth').textContent = lang === 'ru' ? f({ day: 'numeric', month: 'long' }).split(' ')[1] : f({ month: 'long' });
    $('calendar').classList.toggle('red', d.getDay() % 6 === 0); $('calendar').setAttribute('aria-label', f({ day: 'numeric', month: 'long' }) + ', ' + f({ weekday: 'long' }) + '. ' + t('calendar'));
    syncHit(); pins();
  }
  /* показать текущий режим заново: сменился язык или включили монитор.
     Идущая игра может остаться на месте: stay(fn), fn('lang' | 'on') → true */
  function refresh(why) {
    if (stayFn && stayFn(why)) return;
    if (mode === 'cat') showCat(cur.p, cur.coat, { keep: 1, day: cur.day });
    else if (mode === 'exit') go('exit');
    else route();
  }
  /* вернулись во вкладку: рядом могли играть, а за ночь мог начаться новый день. Идущую партию не трогаем */
  var born = dayNo();
  function sync() {
    if (document.hidden) return; var news = pull(), turned = dayNo() !== born; if (!news && !turned) return;
    if (turned) { born = dayNo(); labels(); } else pins();
    if (turned && mode === 'cat' && cur.day) showCat(today(), defaultCoat(today().id), { day: 1 });
    else if (/^(cat|games|pass|wall)$/.test(mode) || /^(intro|result)$/.test(mode) && C.GAMES.daily.indexOf(location.hash.split('/')[1]) >= 0) refresh('sync');
  }
  addEventListener('storage', function (e) { if (e.key === KEY) sync(); });
  addEventListener('pageshow', sync); document.addEventListener('visibilitychange', sync);
  /* тому, кто уже играл, кот сам говорит про новый день. Облачко ведёт к задачам */
  function hello() {
    var p = mem.play.today; if (mode !== 'cat' || !p || p.d >= dayNo()) return;
    bubble(p.d === dayNo() - 1 && p.s != null ? t('backWas', { n: p.s, m: DAILY * 10 }) : t('back'), 7000); var b = $('bubble'); b.style.pointerEvents = 'auto'; b.onclick = function () { b.classList.remove('on'); go('games'); };
  }
  var routing = false;
  function route() {
    var h = location.hash.slice(1).split('/'), p = byId(h[0]), r;
    routing = true;
    if (h[0] === 'case') h = ['play', 'case'];
    if (modes[h[0]] && !p) r = go(h[0], h.slice(1).join('/'));
    else if (p) showCat(p, Cat.COATS[h[1]] ? h[1] : defaultCoat(p.id));
    else showCat(today(), defaultCoat(today().id), { day: 1 });
    Promise.resolve(r).then(function () { routing = false; }, function () { routing = false; });
  }

  mem.wall = mem.wall.filter(function (w) { return w && byId(w.id) && !w.u && (w.f ? /^[\w-]+$/.test(w.f) : Cat.COATS[w.c]); });
  mem.exam = mem.exam.filter(function (i, k, a) { return C.EXAM[i] && a.indexOf(i) === k; });
  mem.seen = mem.seen.filter(byId);

  window.DevCats = {
    mem: mem, save: save, lang: function () { return lang; }, t: t, L: L, esc: esc, plural: plural, reduced: reduced,
    hash: hash, rng: rng, shuffle: shuffle, day: dayNo, tomorrow: tomorrow, today: today, byId: byId, text: text, prop: prop, saw: sawPhrase,
    plain: PLAIN, defaultCoat: defaultCoat, rollCoat: rollCoat, setCat: setCat, showCat: function (id) { showCat(byId(id), defaultCoat(id)); }, next: next, catEl: catEl, say: say, bubble: bubble, lookAt: lookAt, buzz: buzz,
    sound: { on: function () { return !!mem.sound; }, audio: audio, loud: loud, noise: noise, tone: tone, click: click, chirp: chirp },
    view: view, room: room, setMode: setMode, setHash: setHash, path: path, status: status, phrase: phrase, message: message, bar: bar,
    mode: function () { return mode; }, define: define, go: go, ticket: function () { return going; }, warm: warm, load: load, on: on, emit: emit,
    /* fn выполнится при уходе из режима; keys(fn): fn(e) → true, если клавиша обработана */
    leave: function (fn) { bye = fn; }, rewind: function (m) { delete tops[m]; }, keys: function (fn) { keyFn = fn; }, stay: function (fn) { stayFn = fn; }, nav: nav, me: me, api: api, online: ONLINE,
    idle: idle, toast: toast, copy: copy, sendFile: sendFile, base: base, share: share, hit: hit, syncHit: syncHit, setLive: function (x) { live = x; syncHit(); }, shot: shot, photo: photo
  };

  setNight(mem.night != null ? mem.night : matchMedia('(prefers-color-scheme: dark)').matches);
  labels(); nav('cat');
  var start = document.fonts ? Promise.race([document.fonts.load('32px VGA', 'Аa'), new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve();
  start.catch(function () {}).then(function () {
    route(); idle(); planBug(); setTimeout(hello, 1500);
    if (!Season.on && /[?&]snow=1/.test(location.search)) setTimeout(function () { bubble(t('snowGone'), 5200); }, 1900);
    if (Season.on) [['css/decor.css', 'js/decor.js'], ['css/snow.css', 'js/snow.js']].forEach(function (f) { try3(f, 2); });
    setTimeout(function () { warm(Object.keys(modes).reduce(function (a, k) { return a.concat((modes[k].files || []).filter(function (f) { return a.indexOf(f) < 0; })); }, ['js/games.js'])); }, 4000);
    if (mem.hall && /^https?:/.test(location.protocol)) load(['js/pass.js']).then(function () { DevCats.checkDuty(); }, function () {});
  });
  addEventListener('popstate', route);
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { pins(); if (view.querySelector('.phrase')) phrase(said, true); emit('resize'); }, 150); });

  console.log('%c /\\_/\\ \n( o.o )  ' + (lang === 'ru' ? 'Котов рисует js/cat.js. Без единой картинки.' : 'The cats are drawn by js/cat.js. No image files.') + '\n > ^ <', 'font: 16px monospace');
})();
