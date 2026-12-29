(function () {
  'use strict';
  var C = window.Content, PH = C.PHRASES, SITE = 'https://devcats.netlify.app/';
  var $ = function (i) { return document.getElementById(i); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- память ---------- */
  var KEY = 'devcats2', mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  mem.seen = Array.isArray(mem.seen) ? mem.seen : [];
  mem.wall = Array.isArray(mem.wall) ? mem.wall : [];
  mem.exam = Array.isArray(mem.exam) ? mem.exam : [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }

  var lang = mem.lang || (/^(ru|uk|be|kk)/i.test(navigator.language || '') ? 'ru' : 'en');
  function t(k, v) {
    var s = C.UI[lang][k];
    if (v) Object.keys(v).forEach(function (n) { s = s.replace('{' + n + '}', v[n]); });
    return s;
  }
  function L(pair) { return pair[lang === 'ru' ? 0 : 1]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  /* ---------- выбор кота ---------- */
  function hash(s) { for (var h = 2166136261, i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  var PLAIN = Object.keys(Cat.COATS).filter(function (k) { return !Cat.COATS[k].rare; });
  function defaultCoat(id) { return PLAIN[hash(id) % PLAIN.length]; }
  function byId(id) { return PH.find(function (p) { return p.id === id; }); }
  function rollCoat() {
    var keys = Object.keys(Cat.COATS), sum = keys.reduce(function (a, k) { return a + Cat.COATS[k].w; }, 0), r = Math.random() * sum;
    for (var i = 0; i < keys.length; i++) if ((r -= Cat.COATS[keys[i]].w) < 0) return keys[i];
    return 'ginger';
  }
  var bag = [];
  function rollPhrase() {
    if (!bag.length) {
      // сначала то, чего человек ещё не видел
      var fresh = PH.filter(function (p) { return mem.seen.indexOf(p.id) < 0; });
      bag = (fresh.length ? fresh : PH).slice();
      for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = bag[i]; bag[i] = bag[j]; bag[j] = x; }
      if (cur && bag.length > 1 && bag[bag.length - 1].id === cur.p.id) bag.unshift(bag.pop());
    }
    return bag.pop();
  }
  function today() {
    var d = new Date();
    if (d.getDay() === 5) return byId('friday-deploy'); // по пятницам традиция
    return PH[hash('day' + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()) % PH.length];
  }
  function text(p) { return p[lang]; }
  function prop(p) { return lang === 'ru' ? p.propRu : p.propEn; }

  /* ---------- кот на мониторе ---------- */
  var catEl = $('cat'), shown = {}, tails = [], pupils = [];
  function drawCat(pose, coat, pr, land, acc) {
    shown = { pose: pose, coat: coat, prop: pr };
    catEl.innerHTML = '<svg viewBox="0 -40 480 420" aria-hidden="true">' + Cat.draw(pose, coat, pr, acc) + '</svg>';
    catEl.classList.remove('land', 'pushed', 'purr', 'blink');
    if (land && !reduced) { void catEl.offsetWidth; catEl.classList.add('land'); }
    tails = [].map.call(catEl.querySelectorAll('.tail'), function (g, i) {
      return { p: g.dataset.tail.split(',').map(Number), paths: g.querySelectorAll('path'), o: i * 1.7 };
    });
    pupils = [].slice.call(catEl.querySelectorAll('.pupil'));
    look();
  }
  function restoreCat(land) { var w = want; drawCat(w[0], w[1], w[2], land, w[3]); }
  var want = ['loaf', 'ginger'];
  function setCat(pose, coat, pr, acc) { want = [pose, coat, pr, acc]; restoreCat(true); }

  var mx = null, my = 0;
  function look() {
    if (mx === null) return;
    pupils.forEach(function (p) {
      var par = p.parentNode, m = par.getScreenCTM(); if (!m) return;
      var q = new DOMPoint(mx, my).matrixTransform(m.inverse()), b = p.getBBox(), dx = q.x - (b.x + b.width / 2), dy = q.y - (b.y + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90);
      p.setAttribute('transform', 'translate(' + (dx / d * 4.6 * k).toFixed(1) + ' ' + (dy / d * 4 * k).toFixed(1) + ')');
    });
  }
  var t0 = 0, lookDirty = false;
  function frame(ms) {
    if (ms - t0 > 33) {
      t0 = ms;
      tails.forEach(function (q) { var d = Cat.tailD(q.p, ms / 620 + q.o); q.paths.forEach(function (e) { e.setAttribute('d', d); }); });
      if (lookDirty) { look(); lookDirty = false; }
    }
    requestAnimationFrame(frame);
  }
  if (!reduced) requestAnimationFrame(frame);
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
    say(lang === 'ru' ? ['мяу', 'мяу?', 'мр?', 'не сейчас', 'я работаю'] : ['meow', 'meow?', 'mrp?', 'not now', 'I’m working'], e); chirp();
  });
  function purr(on) {
    catEl.classList.toggle('purr', on);
    if (on && navigator.vibrate) navigator.vibrate([12, 40, 12, 40, 12]);
    purrSound(on);
  }
  function say(list, e) {
    var s = document.createElement('span');
    s.className = 'meow'; s.textContent = list[Math.floor(Math.random() * list.length)];
    s.style.left = e.clientX + 'px'; s.style.top = e.clientY - 30 + 'px';
    s.style.setProperty('--dx', Math.random() * 50 - 25 + 'px'); s.style.setProperty('--r', Math.random() * 24 - 12 + 'deg');
    $('room').appendChild(s); setTimeout(function () { s.remove(); }, 1100);
  }

  /* ---------- звук ---------- */
  var ac, purrNode;
  function audio() {
    if (!mem.sound) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
    return ac;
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

  /* ---------- экран ---------- */
  var view = $('view'), mode = '', cur = null, typing, tick;
  function status(l, r) { $('statL').innerHTML = l; $('statR').textContent = r || ''; }
  function path(s) { $('path').textContent = s; }
  function seenText() { return t('seen', { n: mem.seen.length, m: PH.length }); }

  function phrase(s, instant) {
    clearInterval(typing);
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
    // читалка получает фразу целиком, а глазу она печатается
    p.setAttribute('aria-label', s);
    if (instant || reduced) { p.innerHTML = esc(s) + '<u></u>'; return; }
    var n = 0, step = Math.max(1, Math.round(s.length / 34));
    typing = setInterval(function () {
      n = Math.min(s.length, n + step);
      p.innerHTML = '<span aria-hidden="true">' + esc(s.slice(0, n)) + '<u></u><i>' + esc(s.slice(n)) + '</i></span>';
      if (n >= s.length) clearInterval(typing);
    }, 18);
  }

  function setMode(m) {
    mode = m; clearInterval(typing); clearInterval(tick); dropBug(); $('room').dataset.mode = m;
    $('room').classList.remove('off');
    [].forEach.call($('fbar').children, function (b) { b.toggleAttribute('aria-current', b.dataset.m === m); });
    syncHit();
  }
  function setHash(h) { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) {} }

  function showCat(p, coat, opts) {
    opts = opts || {};
    var isDay = p.id === today().id && opts.day;
    cur = { p: p, coat: coat };
    if (mem.seen.indexOf(p.id) < 0) { mem.seen.push(p.id); save(); }
    setMode('cat');
    if (!opts.keep) setCat(p.pose, coat, prop(p)); else drawCat(p.pose, coat, prop(p));
    path(isDay ? t('today') : 'C:\\DEVCATS\\' + p.id + '.cat');
    var c = Cat.COATS[coat];
    status(p.pose === 'missing' ? '—' : c[lang] + (c.rare ? ' <span class="rare">' + t('rare') + '</span>' : ''), seenText());
    phrase(text(p), opts.keep);
    setHash(opts.day ? '' : p.id + '/' + coat);
  }
  function next() { showCat(rollPhrase(), rollCoat()); }

  /* экзамен */
  var friend = null;
  function rank(n) { var r = C.RANKS[0]; C.RANKS.forEach(function (q) { if (n >= q[0]) r = q; }); return r; }
  function showExam() {
    setMode('exam'); path('C:\\DEVCATS\\EXAM.EXE'); setHash('exam');
    view.innerHTML = '<div class="scroll" tabindex="-1"><h2>' + t('examTitle') + '</h2><p>' + (friend != null ? t('examFriend', { n: friend }) : t('examHint')) + '</p><ul class="exam">' +
      C.EXAM.map(function (q, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (mem.exam.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + esc(L(q)) + '</span></label></li>'; }).join('') +
      '</ul></div><div class="examfoot"><output></output><button type="button" class="dos plain" data-a="reset">' + t('examReset') + '</button><button type="button" class="dos" data-a="done">' + t('examDone') + '</button></div>';
    var last;
    function upd() {
      var n = mem.exam.length, r = rank(n);
      view.querySelector('output').textContent = n + ' ' + t('of') + ' 50';
      status(esc(lang === 'ru' ? r[1] : r[2]), '');
      if (r !== last) { setCat(r[5], examCoat()); last = r; }
    }
    view.querySelector('.exam').addEventListener('change', function (e) {
      var i = +e.target.dataset.i, k = mem.exam.indexOf(i);
      if (e.target.checked && k < 0) mem.exam.push(i); if (!e.target.checked && k >= 0) mem.exam.splice(k, 1);
      save(); click(); upd();
    });
    view.querySelector('.examfoot').addEventListener('click', function (e) {
      var a = e.target.dataset.a;
      if (a === 'reset') { mem.exam = []; save(); showExam(); }
      if (a === 'done') openPassport(examPassport());
    });
    upd();
  }
  function examCoat() { return PLAIN[hash(me().id) % PLAIN.length]; }
  function examPassport() {
    var n = mem.exam.length, r = rank(n), marks = [];
    Object.keys(C.MARKS).forEach(function (k) {
      if (marks.length < 3 && mem.exam.some(function (i) { return C.EXAM[i][2] === k; })) marks.push(L(C.MARKS[k]));
    });
    return { kind: 'exam', score: String(n), n: n, pose: r[5], coat: examCoat(), breed: lang === 'ru' ? r[1] : r[2], note: lang === 'ru' ? r[3] : r[4], marks: marks.join(', '), ok: n >= 15, name: catName(me().id), acc: accFor(mem.days), duty: mem.days ? t('duty', { n: mem.days }) : '' };
  }

  /* паспорт */
  var pass = null;
  function openPassport(o) {
    pass = o; o.ui = C.UI[lang];
    $('passHall').hidden = o.kind !== 'exam';
    paintPass();
    if (!$('passport').open) $('passport').showModal();
  }
  function paintPass() {
    var o = pass;
    o.no = String(hash(o.kind === 'exam' ? me().id : o.name) % 900000 + 100000);
    $('passCanvas').setAttribute('role', 'img');
    $('passCanvas').setAttribute('aria-label', [t('pass'), o.name, o.breed, o.score != null ? o.score + ' ' + t('of') + ' 50' : (o.rows || []).map(function (r) { return r.join(' '); }).join(', '), o.marks, o.note].join('. '));
    return Card.passport($('passCanvas'), o);
  }
  $('passHall').addEventListener('click', function () {
    var b = this; b.disabled = true;
    api({ a: 'join', score: pass.n, coat: pass.coat }).then(function (d) {
      mem.hall = { score: pass.n, coat: pass.coat }; onDuty(d); $('passport').close(); showHall();
    }).catch(hallFail).then(function () { b.disabled = false; });
  });
  $('passShare').addEventListener('click', function () {
    paintPass().then(function () { return Card.blob($('passCanvas')); }).then(function (b) {
      var url = base() + (pass.kind === 'exam' ? 'c/' + (lang === 'en' ? 'en/' : '') + 'exam.html#' + pass.n : '#github');
      return sendFile(b, 'devcats-passport.png', pass.kind === 'exam' ? t('shareExam', { n: pass.n }) : t('shareText'), url);
    });
  });
  $('passport').addEventListener('click', function (e) { if (e.target === this) this.close(); });

  /* github */
  function showGh() {
    setMode('gh'); path('C:\\DEVCATS\\GITHUB.EXE'); setHash('github'); setCat('stare', defaultCoat('gh')); status('', '');
    view.innerHTML = '<div class="center"><h2>' + t('ghTitle') + '</h2><p>' + t('ghHint') + '</p><form class="ghform"><input name="n" aria-label="' + t('ghPlace') + '" placeholder="' + t('ghPlace') + '" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="39" required><button class="dos">' + t('ghGo') + '</button></form><div class="err" role="alert"></div></div>';
    var f = view.querySelector('form'), err = view.querySelector('.err');
    if (matchMedia('(hover:hover)').matches) f.n.focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var nick = f.n.value.trim().replace(/^@/, '');
      if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(nick)) { err.textContent = t('gh404'); return; }
      err.textContent = ''; status(t('ghLoad')); f.querySelector('button').disabled = true;
      fetch('https://api.github.com/search/commits?per_page=100&sort=author-date&order=desc&q=' + encodeURIComponent('author:' + nick), { headers: { Accept: 'application/vnd.github+json' } })
        .then(function (r) {
          if (r.status === 422) throw 'gh404';
          if (r.status === 403 || r.status === 429) throw 'ghLimit';
          if (!r.ok) throw 'ghErr';
          return r.json();
        })
        .then(function (d) {
          if (!d.items || !d.items.length) throw 'ghNone';
          if (mode === 'gh') openPassport(ghPassport(nick, d.items));
        })
        .catch(function (x) { err.textContent = t(typeof x === 'string' ? x : 'ghErr'); })
        .then(function () { if (mode === 'gh') status(''); f.querySelector('button').disabled = false; });
    });
  }
  function ghPassport(nick, items) {
    var n = items.length, night = 0, fix = 0, wk = 0, hrs = {}, short = null, len = 0;
    items.forEach(function (i) {
      // дата приходит с часовым поясом автора, поэтому берём часы прямо из строки
      var d = i.commit.author.date, h = +d.slice(11, 13), day = new Date(d.slice(0, 10) + 'T12:00:00Z').getUTCDay(), m = i.commit.message.split('\n')[0].trim();
      if (h >= 23 || h < 6) night++;
      if (day === 0 || day === 6) wk++;
      if (/\b(hot)?fix|\bbug|фикс|исправ|почин/i.test(m)) fix++;
      hrs[h] = (hrs[h] || 0) + 1; len += m.length;
      if (m && (short === null || m.length < short.length)) short = m;
    });
    var pc = function (x) { return Math.round(x / n * 100); }, peak = Object.keys(hrs).sort(function (a, b) { return hrs[b] - hrs[a]; })[0], ru = lang === 'ru', r;
    if (pc(night) >= 35) r = ['laptop', ru ? 'Ночной тыгыдык' : 'Midnight zoomer', ru ? 'Активен после 23:00. Днём моргает на созвонах и делает вид, что слушает.' : 'Active after 11 PM. Blinks through daytime calls and pretends to listen.'];
    else if (pc(fix) >= 35) r = ['cone', ru ? 'Латаный' : 'Patched-up', ru ? 'Чинит то, что вчера починил. Воротник не снимать до зелёных тестов.' : 'Fixes what was fixed yesterday. Keep the cone on until the tests go green.'];
    else if (pc(wk) >= 38) r = ['cable', ru ? 'Без выходных' : 'No days off', ru ? 'Суббота, а он в репозитории. Выпустить погулять.' : 'It’s Saturday and it’s in the repo. Take it outside.'];
    else if (len / n < 16) r = ['butt', ru ? 'Немногословный' : 'Of few words', ru ? 'Сообщения коммитов короче, чем «мяу». Подробности унесёт с собой.' : 'Commit messages shorter than a meow. Details will never be known.'];
    else r = ['loaf', ru ? 'Воспитанный дневной' : 'Well-mannered, diurnal', ru ? 'Пишет внятные коммиты в рабочее время. Вид почти вымер, беречь.' : 'Writes clear commits during work hours. Nearly extinct. Protect.'];
    return { kind: 'gh', name: nick, pose: r[0], coat: PLAIN[hash(nick.toLowerCase()) % PLAIN.length], breed: r[1], note: r[2], ok: pc(fix) < 50,
      rows: [[t('pNight'), pc(night) + '%'], [t('pFix'), pc(fix) + '%'], [t('pWeekend'), pc(wk) + '%'], [t('pPeak'), ('0' + peak).slice(-2) + ':00']],
      marks: short ? (ru ? 'самый короткий коммит: «' : 'shortest commit: “') + short.slice(0, 60) + (ru ? '»' : '”') : '' };
  }

  /* ---------- кто я: случайный номер, без имени и почты ---------- */
  function hex(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return [].map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function me() { if (!mem.me) { mem.me = { id: hex(6), key: hex(16) }; save(); } return mem.me; }
  function catName(id) { var n = C.NAMES[lang], h = hash(id); return n[0][h % n[0].length] + ' ' + n[1][(h >>> 8) % n[1].length]; }
  function passNo(id) { return hash(id) % 900000 + 100000; }
  var GIFTS = [[30, 'crown'], [14, 'phones'], [7, 'scarf'], [3, 'bell']];
  function accFor(d) { var g = GIFTS.find(function (x) { return d >= x[0]; }); return g ? g[1] : ''; }
  function utc() { return new Date().toISOString().slice(0, 10); }

  /* ---------- зал ---------- */
  var ONLINE = /^https?:/.test(location.protocol);
  function api(body) {
    if (!ONLINE) return Promise.reject('hallOff');
    if (body) { body.id = me().id; body.key = me().key; }
    return fetch('/api/hall', body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(function () { throw 'hallErr'; }).then(function (x) {
      if (x.status === 429) throw 'slow';
      if (!/json/.test(x.headers.get('content-type') || '')) throw 'hallOff';
      return x.json().then(function (d) { if (!x.ok) throw d.error || 'hallErr'; return d; });
    });
  }
  function hallFail(e) { toast(t(C.UI[lang][e] ? e : 'hallErr'), 3200); }
  /* сервер отдаёт реакции по дням, разницу с прошлым визитом считаем здесь */
  function onDuty(d) {
    var old = mem.got || {}, p = 0, f = 0, was = mem.days || 0;
    Object.keys(d.got).forEach(function (k) { var o = old[k] || [0, 0]; p += Math.max(0, d.got[k][0] - o[0]); f += Math.max(0, d.got[k][1] - o[1]); });
    mem.got = d.got; mem.days = d.days; mem.dutyDay = utc(); save();
    var msg = [];
    if (p || f) msg.push(t('away', { p: p, f: f }));
    if (d.days !== was) msg.push(C.UI[lang].gift[d.days] || t('duty', { n: d.days }));
    if (msg.length) toast(msg.join('. '), 5000);
  }
  function checkDuty() {
    if (!mem.hall || !ONLINE) return;
    api({ a: 'duty' }).then(onDuty).catch(function (e) { if (e === 'gone' || e === 'owner') { delete mem.hall; save(); } });
  }
  function catPic(c) { return '<svg viewBox="40 -34 400 300" aria-hidden="true"><path d="M0 230H480V300H0z" fill="#ddd3b6"/><path d="M0 230H480" stroke="#211b28" stroke-width="5"/>' + Cat.draw(rank(c.score)[5], Cat.COATS[c.coat] ? c.coat : 'ginger', '', accFor(c.days)) + '</svg>'; }
  function catCard(c) {
    var today = mem.pet && mem.pet.d === utc() ? mem.pet.ids : [], done = today.indexOf(c.id) >= 0, r = rank(c.score), n = catName(c.id);
    return '<li class="pcard" data-id="' + c.id + '">' + catPic(c) + '<b>' + n + '</b><span>№ ' + passNo(c.id) + '</span><span class="rk">' + esc(lang === 'ru' ? r[1] : r[2]) + ', ' + c.score + '/50</span>' +
      '<div class="acts"><button type="button" data-pet' + (done ? ' disabled' : '') + ' aria-label="' + t('pet') + ': ' + n + '">♥ <i>' + c.p + '</i></button><button type="button" data-fish aria-label="' + t('fish') + ': ' + n + '">' + FISHSVG + '<i>' + c.f + '</i></button></div></li>';
  }
  var FISHSVG = '<svg class="fish" viewBox="0 0 30 16" aria-hidden="true"><path d="M1 2l7 6-7 6zM6 8q8 -9 16 -6q6 2 7 6q-1 4 -7 6q-8 3 -16 -6z" fill="currentColor"/><circle cx="23" cy="6.5" r="1.6" fill="#0000a8"/></svg>';
  function fishLeft() { return mem.fish && mem.fish.d === utc() ? mem.fish.n : 3; }
  function showHall() {
    setMode('hall'); path('C:\\DEVCATS\\HALL'); setHash('hall');
    var h = mem.hall; setCat(h ? rank(h.score)[5] : 'stare', h ? h.coat : defaultCoat('hall'), '', h ? accFor(mem.days) : ''); status('', '');
    view.innerHTML = '<div class="center"><p>' + t('hallLoad') + '</p></div>';
    api().then(function (d) {
      if (mode !== 'hall') return;
      status(t('hallCount', { n: Math.max(d.total, mem.hall ? 1 : 0) }), mem.hall ? t('hallFish', { n: fishLeft() }) : '');
      if (!mem.hall) {
        view.innerHTML = '<div class="center"><h2>' + t('hallTitle') + '</h2><p>' + t('hallGate') + '</p><button type="button" class="dos">' + t('hallGo') + '</button></div>';
        view.querySelector('.dos').addEventListener('click', showExam); return;
      }
      var id = me().id, w = { p: 0, f: 0 }, next = GIFTS.slice().reverse().find(function (g) { return g[0] > (mem.days || 0); });
      Object.keys(mem.got || {}).forEach(function (k) { w.p += mem.got[k][0]; w.f += mem.got[k][1]; });
      var own = { id: id, score: mem.hall.score, coat: mem.hall.coat, days: mem.days || 1, p: w.p, f: w.f };
      var not = function (c) { return c.id !== id; }, top = d.top.filter(not), fresh = d.fresh.filter(function (c) { return not(c) && !top.some(function (x) { return x.id === c.id; }); });
      function sec(name, l) { return l.length ? '<h2>' + name + '</h2><ul class="hall">' + l.join('') + '</ul>' : ''; }
      view.innerHTML = '<div class="scroll"><div class="mine">' + catPic(own) + '<div><p><b>' + catName(id) + '</b>, № ' + passNo(id) + '</p><p><span class="cnt">♥ ' + own.p + '</span><span class="cnt">' + FISHSVG + own.f + '</span></p><p>' + t('duty', { n: own.days }) + (next ? '. ' + t('giftNext', { g: C.UI[lang].gifts[next[0]], n: next[0] }) : '') + '</p><button type="button" class="dos plain" data-leave>' + t('hallLeave') + '</button></div></div>' +
        (top.length + fresh.length ? '' : '<p>' + t('hallAlone') + '</p>') +
        sec(t('hallTop'), top.map(function (c) { return catCard(c); })) + sec(t('hallNew'), fresh.map(function (c) { return catCard(c); })) + '</div>';
      view.firstChild.addEventListener('click', hallClick);
    }).catch(function (e) { if (mode === 'hall') view.innerHTML = '<div class="center"><p>' + t(C.UI[lang][e] ? e : 'hallErr') + '</p></div>'; });
  }
  function hallClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-leave')) {
      api({ a: 'leave' }).then(function () { delete mem.hall; delete mem.me; delete mem.got; mem.days = 0; save(); toast(t('hallLeft'), 3200); showHall(); }).catch(hallFail); return;
    }
    var li = b.closest('.pcard'), to = li.dataset.id, fish = b.hasAttribute('data-fish');
    if (fish && !fishLeft()) return toast(t('noFish'), 3200);
    b.disabled = true;
    api({ a: fish ? 'fish' : 'pet', to: to }).then(function (d) {
      var n = b.querySelector('i'); n.textContent = +n.textContent + 1;
      li.classList.add('purr'); setTimeout(function () { li.classList.remove('purr'); }, 1500); chirp();
      var q = li.getBoundingClientRect(); say(fish ? (lang === 'ru' ? ['ням', 'хрум'] : ['nom', 'crunch']) : (lang === 'ru' ? ['мур', 'мрр'] : ['purr', 'prr']), { clientX: q.left + q.width / 2, clientY: q.top + 40 });
      if (fish) { mem.fish = { d: utc(), n: d.left }; b.disabled = false; status($('statL').innerHTML, t('hallFish', { n: d.left })); }
      else petted(to);
      save();
    }).catch(function (x) {
      if (x === 'already') { petted(to); save(); return toast(t('already')); }
      if (x === 'nofish') { mem.fish = { d: utc(), n: 0 }; save(); b.disabled = false; return toast(t('noFish'), 3200); }
      b.disabled = false; hallFail(x);
    });
  }
  function petted(id) { if (!mem.pet || mem.pet.d !== utc()) mem.pet = { d: utc(), ids: [] }; mem.pet.ids.push(id); }

  /* ---------- дело дня: одно на всех, считается из даты ---------- */
  function caseNo() { var d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 29)) / 864e5) + 1; }
  var TESTS = { stripe: function (c) { return /ginger|tabby/.test(c.coat); }, red: function (c) { return /ginger|calico/.test(c.coat); }, dark: function (c) { return /black|tux|calico/.test(c.coat); } };
  ['glasses', 'phones', 'bow'].forEach(function (a) { TESTS[a] = function (c) { return c.acc === a; }; });
  ['closed', 'wide', 'half'].forEach(function (a) { TESTS[a] = function (c) { return c.eyes === a; }; });
  Object.keys(TESTS).forEach(function (k) { var f = TESTS[k]; TESTS['no' + k] = function (c) { return !f(c); }; });
  TESTS.none = function (c) { return !c.acc; };
  function makeCase(no) {
    var seed = hash('case' + no), rnd = function (n) { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 1831565813 | 0; return ((seed ^ seed >>> 13) >>> 0) % n; };
    for (var tr = 0; tr < 500; tr++) {
      var coats = PLAIN.slice(); for (var i = 7; i > 0; i--) { var j = rnd(i + 1), x = coats[i]; coats[i] = coats[j]; coats[j] = x; }
      var cats = coats.map(function (c) { return { coat: c, acc: ['', 'glasses', 'phones', 'bow'][rnd(4)], eyes: ['closed', 'wide', 'half'][rnd(3)] }; });
      var g = rnd(8), left = cats, clues = [];
      while (left.length > 1 && clues.length < 6) {
        var opts = Object.keys(TESTS).filter(function (k) { return TESTS[k](cats[g]); }).map(function (k) { return [k, left.filter(TESTS[k])]; }).filter(function (o) { return o[1].length < left.length; });
        if (!opts.length) break;
        // первые улики мягкие, чтобы было над чем думать
        opts.sort(function (a, b) { return b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1); });
        var o = opts[clues.length ? rnd(Math.min(3, opts.length)) : Math.min(opts.length - 1, 1 + rnd(3))];
        clues.push(o[0]); left = o[1];
      }
      if (left.length === 1 && clues.length >= 3 && clues.length <= 5) return { cats: cats, guilty: g, clues: clues, title: C.CASES[(no * 5 + 14000) % C.CASES.length] };
    }
  }
  function showCase() {
    var no = caseNo(), k = makeCase(no), st = mem.kase && mem.kase.no === no ? mem.kase : (mem.kase = { no: no, open: 1, wrong: [], log: '1' });
    setMode('case'); path(t('caseN', { n: no })); setHash('case');
    setCat(st.done ? 'cone' : 'stare', st.done ? k.cats[k.guilty].coat : defaultCoat('case' + no));
    view.innerHTML = '<div class="scroll sleuth"><h2>' + esc(L(k.title)) + '</h2><p class="hint"></p><ol class="clues"></ol><div class="lineup">' + k.cats.map(function (c, i) {
      return '<button type="button" data-i="' + i + '" aria-label="' + t('suspect', { c: Cat.COATS[c.coat][lang] }) + '"><svg viewBox="-86 -92 172 172" aria-hidden="true">' + Cat.face(c.coat, c.eyes, c.acc) + '</svg></button>';
    }).join('') + '</div><div class="casefoot"><button type="button" class="dos" data-more></button></div></div>';
    var box = view.firstChild, more = box.querySelector('[data-more]');
    function paint(fresh) {
      box.querySelector('.hint').textContent = st.done ? t('caseWin') : t('caseHint');
      box.querySelector('.clues').innerHTML = k.clues.slice(0, st.open).map(function (c, i) { return '<li' + (fresh && i === st.open - 1 ? ' class="fresh"' : '') + '>' + esc(L(C.CLUES[c])) + '</li>'; }).join('');
      [].forEach.call(box.querySelectorAll('.lineup button'), function (b, i) {
        b.classList.toggle('no', st.wrong.indexOf(i) >= 0); b.classList.toggle('yes', !!st.done && i === k.guilty); b.disabled = !!st.done || st.wrong.indexOf(i) >= 0;
      });
      more.textContent = st.done ? t('caseShare') : t('caseMore'); more.hidden = !st.done && st.open >= k.clues.length;
      status(t('caseSolved', { n: mem.solved || 0 }), ''); clock();
    }
    function clock() {
      if (!st.done) return;
      var n = new Date(), m = Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4);
      $('statR').textContent = t('caseNext', { h: Math.floor(m / 60), m: m % 60 });
      if (caseNo() !== no) showCase();
    }
    tick = setInterval(clock, 15000);
    box.querySelector('.lineup').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; click();
      var i = +b.dataset.i;
      if (i === k.guilty) { st.done = 1; st.log += 'v'; mem.solved = (mem.solved || 0) + 1; setCat('cone', k.cats[i].coat); chirp(); }
      else { st.wrong.push(i); st.log += 'x'; if (st.open < k.clues.length) { st.open++; toast(t('caseWrong')); } else toast(t('caseLast')); }
      save(); paint(i !== k.guilty);
    });
    more.addEventListener('click', function () {
      click();
      if (st.done) return copy(t('caseTag', { n: no }) + ': ' + st.log.replace(/1/g, '🔍').replace(/x/g, '❌').replace(/v/g, '✅') + '\n' + base() + '#case', t('caseCopied'));
      st.open++; st.log += '1'; save(); paint(true);
    });
    paint();
  }

  /* ---------- баги ползают по экрану ---------- */
  var bugEl = null, bugT;
  function dropBug() { if (bugEl) { bugEl.remove(); bugEl = null; } }
  function planBug() { clearTimeout(bugT); bugT = setTimeout(function () { if (mode === 'cat' && !document.hidden && !bugEl) spawnBug(); planBug(); }, 14000 + Math.random() * 22000); }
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
    bugEl = b; $('screen').appendChild(b);
  }

  /* ---------- лазер ---------- */
  var laser = false, chase = 0;
  function laserMove(x, y) {
    var d = $('dot'); d.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    var q = catEl.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height * .35;
    [].forEach.call(catEl.querySelectorAll('.head'), function (h) { h.style.transform = 'rotate(' + Math.max(-16, Math.min(16, (x - cx) / 22)).toFixed(1) + 'deg) translateY(' + Math.max(-4, Math.min(7, (y - cy) / 60)).toFixed(1) + 'px)'; });
    if (++chase > 70 && !reduced) { chase = 0; catEl.classList.remove('land'); void catEl.offsetWidth; catEl.classList.add('land'); }
  }
  $('laser').addEventListener('click', function (e) {
    laser = !laser; click(); this.setAttribute('aria-pressed', laser); $('dot').hidden = !laser; $('room').classList.toggle('lasing', laser);
    if (laser) { if (mode === 'cat') setCat('stare', shown.coat); laserMove(e.clientX, e.clientY); } else { catEl.querySelectorAll('.head').forEach(function (h) { h.style.transform = ''; }); if (mode === 'cat' && cur) setCat(cur.p.pose, cur.coat, prop(cur.p)); }
  });

  /* живые коты: TheCatAPI отдаёт до 10 случайных фото без ключа */
  var pool = [], live = null, liveReq = 0;
  function photos() {
    if (pool.length) return Promise.resolve(pool.pop());
    return fetch('https://api.thecatapi.com/v1/images/search?limit=10&mime_types=jpg,png').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) {
      pool = a.map(function (x) { return x.url; }).filter(okUrl); if (!pool.length) throw 0; return pool.pop();
    });
  }
  function okUrl(u) { return /^https:\/\/[\w.-]+\/[\w./%-]+$/.test(u); }
  function loadImg(u, cors) {
    return new Promise(function (ok, no) { var i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = no; i.src = u; })
      .then(function (i) { return { img: i, clean: cors }; });
  }
  function showLive() {
    var req = ++liveReq, p = rollPhrase();
    setMode('live'); live = null; syncHit(); path('C:\\DEVCATS\\LIVE'); setHash('live');
    if (shown.pose !== 'butt') setCat('butt', rollCoat());
    status(t('liveHint'));
    view.innerHTML = '<div class="live"><p class="wait">' + t('liveLoad') + '</p></div>';
    photos().then(function (u) { return loadImg(u, true).catch(function () { return loadImg(u, false); }); }).then(function (r) {
      if (req !== liveReq || mode !== 'live') return;
      live = { u: r.img.src, p: p, img: r.img, clean: r.clean };
      var box = view.querySelector('.live'), cap = document.createElement('p');
      box.innerHTML = ''; r.img.alt = lang === 'ru' ? 'Случайный кот' : 'A random cat'; cap.textContent = text(p); box.append(r.img, cap);
      if (mem.seen.indexOf(p.id) < 0) { mem.seen.push(p.id); save(); }
      syncHit();
    }).catch(function () { if (req === liveReq && mode === 'live') view.querySelector('.wait').textContent = t('liveErr'); });
  }

  /* стена */
  function thumb(w) { return w.u ? '<img src="' + esc(w.u) + '" alt="">' : '<svg viewBox="0 -30 480 330" aria-hidden="true">' + Cat.draw((byId(w.id) || PH[0]).pose, w.c, prop(byId(w.id) || PH[0])) + '</svg>'; }
  function validWall() { mem.wall = mem.wall.filter(function (w) { return w && byId(w.id) && (w.u ? okUrl(w.u) : Cat.COATS[w.c]); }); }
  function openPin(w) {
    var p = byId(w.id);
    if (!w.u) return showCat(p, w.c);
    liveReq++; setMode('live'); path('C:\\DEVCATS\\LIVE'); status('');
    view.innerHTML = '<div class="live"></div>';
    loadImg(w.u, true).catch(function () { return loadImg(w.u, false); }).then(function (r) {
      live = { u: w.u, p: p, img: r.img, clean: r.clean };
      var cap = document.createElement('p'); cap.textContent = text(p); view.firstChild.append(r.img, cap); syncHit();
    }).catch(function () { view.innerHTML = '<div class="live"><p class="wait">' + t('liveErr') + '</p></div>'; });
  }
  function showWall() {
    setMode('wall'); path('C:\\DEVCATS\\WALL'); setHash('wall'); setCat(mem.wall.length ? 'loaf' : 'missing', defaultCoat('wall')); status(seenText(), '');
    if (!mem.wall.length) { view.innerHTML = '<div class="center"><p>' + t('wallEmpty') + '</p></div>'; return; }
    view.innerHTML = '<div class="scroll"><h2>' + t('wallTitle') + '</h2><ul class="wall">' + mem.wall.map(function (w, i) {
      return '<li><button type="button" class="open" data-o="' + i + '">' + thumb(w) + esc(text(byId(w.id))) + '</button><button type="button" class="rm" data-r="' + i + '">' + t('remove') + '</button></li>';
    }).join('') + '</ul></div>';
    view.querySelector('.wall').addEventListener('click', function (e) {
      var o = e.target.closest('[data-o]'), r = e.target.closest('[data-r]');
      if (o) openPin(mem.wall[+o.dataset.o]);
      if (r) { mem.wall.splice(+r.dataset.r, 1); save(); pins(); showWall(); }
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

  function current() {
    if (mode === 'cat' && cur) return { id: cur.p.id, c: cur.coat };
    if (mode === 'live' && live) return { id: live.p.id, u: live.u };
    return null;
  }
  function same(a, b) { return a.id === b.id && (a.u || '') === (b.u || '') && (a.c || '') === (b.c || ''); }
  function wallIndex() { var c = current(); return c ? mem.wall.findIndex(function (w) { return same(w, c); }) : -1; }
  function syncHit() {
    var on = wallIndex() >= 0;
    $('kHit').setAttribute('aria-pressed', on); $('kHit').querySelector('span').textContent = t(on ? 'unhit' : 'hit');
  }
  function hit() {
    var c = current(), i = wallIndex();
    if (!c) { if (cur) showCat(cur.p, cur.coat); return; }
    if (i >= 0) mem.wall.splice(i, 1); else mem.wall = [c].concat(mem.wall).slice(0, 60);
    save(); pins(); syncHit(); toast(t(i >= 0 ? 'unpinned' : 'pinned'));
  }

  /* выход */
  var exitN = 0;
  function showExit() {
    setMode('exit'); path('C:\\'); setHash(''); setCat(['judge', 'butt', 'loaf', 'hide', 'judge'][exitN % 5], rollCoat()); status('', '');
    phrase(t('exit')[exitN++ % t('exit').length]);
  }
  function message(s, pose) { setMode('exit'); path('DEVCATS'); setCat(pose, rollCoat()); status('', ''); phrase(s); }

  /* ---------- поделиться ---------- */
  function base() { return /^https?:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') : SITE; }
  function link() {
    var c = current(), id = c ? c.id : cur ? cur.p.id : today().id;
    return base() + 'c/' + (lang === 'en' ? 'en/' : '') + id + '.html' + (c && c.c ? '#' + c.c : '');
  }
  function copy(s, ok) {
    function fail() { toast(t('copyFail') + s, 7000); }
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(s).then(function () { toast(ok); }, fail);
  }
  function download(b, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); toast(t('saved'));
  }
  function sendFile(b, name, txt, url) {
    var file = new File([b], name, { type: 'image/png' }), data = { files: [file], text: txt + ' ' + url };
    if (navigator.canShare && navigator.canShare(data) && matchMedia('(pointer:coarse)').matches)
      return navigator.share(data).catch(function (e) { if (e && e.name !== 'AbortError') download(b, name); });
    download(b, name);
    if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + url).then(function () { toast(t('saved') + '. ' + t('copied')); }, function () {});
  }
  function share() {
    var c = current();
    if (c && c.u && !live.clean) return copy(link(), t('copied'));
    if (mode === 'exam' || mode === 'hall') return openPassport(examPassport());
    if (mode === 'case' && mem.kase && mem.kase.done) return view.querySelector('[data-more]').click();
    if (!c) { if (!cur) return; c = { id: cur.p.id, c: cur.coat }; }
    var p = byId(c.id), job = c.u ? Card.photo(live.img, text(p)) : Card.scene({ pose: p.pose, coat: c.c, text: text(p), prop: prop(p) }), url = link();
    job.then(Card.blob).then(function (b) { return sendFile(b, 'devcats-' + p.id + '.png', t('shareText') + ':', url); }).catch(function () { copy(url, t('copied')); });
  }
  function markdown() {
    var c = current(), p = c ? byId(c.id) : cur ? cur.p : today(), en = lang === 'en' ? 'en/' : '';
    copy('[![' + text(p).replace(/([\[\]\\*_<>`!])/g, '\\$1') + '](' + base() + 'c/' + en + p.id + '.png)](' + base() + 'c/' + en + p.id + '.html)', t('copiedMd'));
  }

  var tt;
  function toast(s, ms) { var e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('on'); }, ms || 2200); }

  /* ---------- управление ---------- */
  var MODES = [['1', 'f1', 'cat'], ['2', 'f2', 'case'], ['3', 'f3', 'exam'], ['4', 'f4', 'hall'], ['5', 'f5', 'gh'], ['6', 'f6', 'live'], ['7', 'f7', 'wall'], ['0', 'f0', 'exit']];
  function go(m) {
    if (m === 'cat') { if (mode === 'cat' || !cur) next(); else showCat(cur.p, cur.coat); }
    else ({ 'case': showCase, hall: showHall, exam: showExam, gh: showGh, live: showLive, wall: showWall, exit: showExit })[m]();
  }
  function advance() { if (mode === 'live') showLive(); else next(); }
  $('fbar').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { click(); go(b.dataset.m); } });
  $('kNext').addEventListener('click', function () { click(); advance(); });
  $('kHit').addEventListener('click', function () { click(); hit(); });
  $('kShare').addEventListener('click', function () { click(); share(); });
  $('kMd').addEventListener('click', function () { click(); markdown(); });
  $('kSound').addEventListener('click', function () { mem.sound = !mem.sound; save(); this.setAttribute('aria-pressed', !!mem.sound); if (mem.sound) chirp(); });
  $('kLang').addEventListener('click', function () { click(); lang = mem.lang = lang === 'ru' ? 'en' : 'ru'; save(); labels(); refresh(); });
  $('calendar').addEventListener('click', function () { showCat(today(), defaultCoat(today().id), { day: 1 }); });
  $('duck').addEventListener('click', function () { var d = C.DUCK[Math.floor(Math.random() * C.DUCK.length)]; noise(.09, 900, .5); toast(L(d), 3200); });
  $('power').addEventListener('click', function () {
    click();
    if ($('room').classList.contains('off')) { refresh(); return; }
    $('room').classList.add('off'); drawCat('judge', shown.coat); toast(t('off'), 3000);
  });
  function setNight(n) { $('room').classList.toggle('night', n); $('light').setAttribute('aria-pressed', n); document.querySelector('meta[name=theme-color]').content = n ? '#3a4168' : '#dbe7e4'; }
  $('light').addEventListener('click', function () { mem.night = !$('room').classList.contains('night'); save(); click(); setNight(mem.night); });

  var typed = '', EGGS = [
    [':q!', ['E492: Не команда редактора: q!', 'E492: Not an editor command: q!'], 'judge'],
    ['sudo', ['Кота нет в файле sudoers. Об инциденте будет доложено', 'cat is not in the sudoers file. This incident will be reported'], 'judge'],
    ['git push', ['Everything up-to-date. А ты закоммитил?', 'Everything up-to-date. Did you commit, though?'], 'half'],
    ['ls', ['корм.txt  мышь/  диван/  не_трогать.sh', 'food.txt  mouse/  sofa/  do_not_touch.sh'], 'stare'],
    ['whoami', ['человек, который открывает банку', 'the human who opens the can'], 'judge'],
    ['make love', ['make: *** No rule to make target ‘love’. Stop.', 'make: *** No rule to make target ‘love’. Stop.'], 'loaf'],
    ['idkfa', ['Лапы. Когти. Все ключи', 'Paws. Claws. All the keys'], 'laptop'],
    ['мяу', ['мяу', 'meow'], 'belly'], ['meow', ['мяу', 'meow'], 'belly']
  ];
  document.addEventListener('keydown', function (e) {
    idle();
    if (e.ctrlKey || e.metaKey || e.altKey || $('passport').open) return;
    var el = e.target, field = /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.type !== 'checkbox';
    if (field) return;
    if (e.key === ' ' && !el.closest('button,a,label,input')) { e.preventDefault(); if (e.repeat) return; $('kNext').classList.add('down'); click(); advance(); return; }
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-12);
      var egg = EGGS.find(function (g) { return typed.slice(-g[0].length) === g[0]; });
      if (egg) { typed = ''; message(L(egg[1]), egg[2] === 'half' ? 'loaf' : egg[2]); return; }
    }
    var m = MODES.find(function (q) { return q[0] === e.key; });
    if (m) go(m[2]);
  });
  document.addEventListener('keyup', function (e) { if (e.key === ' ') $('kNext').classList.remove('down'); });

  /* заскучал — уснул */
  var idleT, napping = false;
  function idle() {
    clearTimeout(idleT);
    if (napping) { napping = false; restoreCat(true); }
    idleT = setTimeout(function () { if (mode === 'cat' && shown.pose !== 'missing' && !document.hidden) { napping = true; drawCat('sleep', shown.coat); } }, 50000);
  }
  document.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; lookDirty = true; idle(); if (laser) laserMove(mx, my); }, { passive: true });
  document.addEventListener('pointerdown', function (e) { mx = e.clientX; my = e.clientY; lookDirty = true; idle(); }, { passive: true });
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? (lang === 'ru' ? 'Кот всё видит' : 'The cat can see you') : t('title'); });

  /* ---------- язык и старт ---------- */
  function labels() {
    document.documentElement.lang = lang; document.title = t('title');
    $('fbar').innerHTML = MODES.map(function (m) { return '<button type="button" data-m="' + m[2] + '"><b>' + m[0] + '</b><span>' + t(m[1]) + '</span></button>'; }).join('');
    $('kNext').querySelector('span').textContent = t('next'); $('kMd').querySelector('span').textContent = t('md'); $('kShare').querySelector('span').textContent = t('share');
    $('kLang').textContent = lang === 'ru' ? 'EN' : 'RU'; $('kLang').setAttribute('aria-label', t('lang'));
    $('kSound').setAttribute('aria-label', t('sound')); $('kSound').setAttribute('aria-pressed', !!mem.sound);
    $('keyboard').setAttribute('aria-label', t('keys')); $('light').setAttribute('aria-label', t('light')); $('power').setAttribute('aria-label', t('power')); $('duck').setAttribute('aria-label', t('duck')); catEl.setAttribute('aria-label', t('petCat'));
    $('sticker').textContent = t('note'); $('source').textContent = t('star');
    $('passShare').textContent = t('passShare'); $('passClose').textContent = t('passClose'); $('passHall').textContent = t('passHall'); $('laser').setAttribute('aria-label', t('laser'));
    var d = new Date(), loc = lang === 'ru' ? 'ru' : 'en-GB', f = function (o) { return d.toLocaleDateString(loc, o); };
    $('calDay').textContent = d.getDate(); $('calWeek').textContent = f({ weekday: 'long' });
    $('calMonth').textContent = lang === 'ru' ? f({ day: 'numeric', month: 'long' }).split(' ')[1] : f({ month: 'long' });
    $('calendar').classList.toggle('red', d.getDay() % 6 === 0); $('calendar').setAttribute('aria-label', t('calendar') + ', ' + f({ day: 'numeric', month: 'long' }));
    syncHit(); pins();
  }
  function refresh() {
    if (mode === 'cat') showCat(cur.p, cur.coat, { keep: 1 });
    else if (mode === 'live') { if (live) openPin({ id: live.p.id, u: live.u }); else showLive(); }
    else go(mode);
  }
  function route() {
    var h = location.hash.slice(1).split('/'), p = byId(h[0]);
    if (h[0] === 'exam') { if (/^\d{1,2}$/.test(h[1] || '') && +h[1] <= 50) friend = +h[1]; return showExam(); }
    if (h[0] === 'case') return showCase();
    if (h[0] === 'hall') return showHall();
    if (h[0] === 'github') return showGh();
    if (h[0] === 'live') return showLive();
    if (h[0] === 'wall') return showWall();
    if (p) return showCat(p, Cat.COATS[h[1]] ? h[1] : defaultCoat(p.id));
    showCat(today(), defaultCoat(today().id), { day: 1 });
  }

  validWall(); mem.exam = mem.exam.filter(function (i, k, a) { return C.EXAM[i] && a.indexOf(i) === k; });
  mem.seen = mem.seen.filter(byId);
  setNight(mem.night != null ? mem.night : matchMedia('(prefers-color-scheme: dark)').matches);
  labels();
  var start = document.fonts ? Promise.race([document.fonts.load('32px VGA', 'Аa'), new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve();
  start.catch(function () {}).then(function () { route(); idle(); planBug(); checkDuty(); });
  addEventListener('hashchange', route);
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { pins(); if (mode === 'cat') phrase(text(cur.p), true); }, 150); });

  console.log('%c /\\_/\\ \n( o.o )  ' + (lang === 'ru' ? 'Котов рисует js/cat.js. Без единой картинки.' : 'The cats are drawn by js/cat.js. No image files.') + '\n > ^ <', 'font: 16px monospace');
  window.DevCats = { defaultCoat: defaultCoat };
})();
