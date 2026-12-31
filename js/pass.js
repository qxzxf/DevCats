/* Паспорт: экзамен, кот по коммитам, визы за тесты, зал */
(function () {
  'use strict';
  var D = window.DevCats, C = window.Content, mem = D.mem, t = D.t, L = D.L, esc = D.esc, view = D.view, hash = D.hash, plural = D.plural;
  var $ = function (i) { return document.getElementById(i); }, ru = function () { return D.lang() === 'ru'; };

  function rank(n) { var r = C.RANKS[0]; C.RANKS.forEach(function (q) { if (n >= q[0]) r = q; }); return r; }
  function rname(r) { return ru() ? r[1] : r[2]; }
  function catName(id) { var n = C.NAMES[D.lang()], h = hash(id); return n[0][h % n[0].length] + ' ' + n[1][(h >>> 8) % n[1].length]; }
  function passNo(id) { return hash(id) % 900000 + 100000; }
  function coat() { return D.plain[hash(D.me().id) % D.plain.length]; }
  var GIFTS = [[30, 'crown'], [14, 'phones'], [7, 'scarf'], [3, 'bell']];
  function accFor(d) { var g = GIFTS.find(function (x) { return d >= x[0]; }); return g ? g[1] : ''; }
  function utc() { return new Date().toISOString().slice(0, 10); }
  function days(n) { return n + ' ' + plural(n, ['день', 'дня', 'дней'], ['day', 'days']); }

  /* сданные тесты: высший уровень по каждому стеку, сильные вперёд */
  function visas() {
    return Object.keys(C.STACKS).map(function (id) { var b = (mem.quiz[id] || {}).b || [], l = -1; for (var i = 0; i < 4; i++) if (b[i] >= 4) l = i; return { id: id, l: l }; })
      .filter(function (v) { return v.l >= 0; }).sort(function (a, b) { return b.l - a.l; });
  }
  function visaText(v, max) {
    return v.slice(0, max).map(function (x) { return L(C.STACKS[x.id].mark) + ' ' + t('levels')[x.l]; }).join(', ') + (v.length > max ? ' +' + (v.length - max) : '');
  }
  function codes() { return visas().map(function (v) { return v.id + v.l; }); }

  /* кнопка, которая сначала переспрашивает */
  function sure(b, text, fn) {
    var was = b.textContent, tm;
    b.addEventListener('click', function () {
      if (b.classList.contains('sure')) { clearTimeout(tm); fn(b); return; }
      b.classList.add('sure'); b.textContent = L(text); tm = setTimeout(function () { b.classList.remove('sure'); b.textContent = was; }, 12000);
    });
  }

  /* ---------- бумажный паспорт поверх монитора ---------- */
  var dlg = document.createElement('dialog'), pass = null;
  dlg.className = 'passport'; dlg.id = 'passport';
  dlg.innerHTML = '<canvas id="passCanvas" width="1000" height="1320" role="img"></canvas><form method="dialog" id="passForm"><button class="key k-hit" id="passShare" type="button" autofocus></button><button class="key" id="passHall" type="button"></button><button class="key" id="passClose" type="submit"></button></form>';
  document.body.appendChild(dlg);

  function exam() {
    var n = mem.exam.length, r = rank(n), marks = [], v = visas();
    Object.keys(C.MARKS).forEach(function (k) { if (marks.length < 3 && mem.exam.some(function (i) { return C.EXAM[i] && C.EXAM[i][2] === k; })) marks.push(L(C.MARKS[k])); });
    return {
      kind: 'exam', score: n ? String(n) : '?', n: n, pose: r[5], coat: coat(), breed: n ? rname(r) : t('pNoBreed'), note: n ? ru() ? r[3] : r[4] : t('pNoNote'), marks: marks.join(', '), ok: n >= 15,
      name: catName(D.me().id), acc: accFor(mem.days), duty: mem.hall && mem.days ? t('duty', { n: mem.days }) : '', visas: v.map(function (x) { return [L(C.STACKS[x.id].mark), x.l, t('levels')[x.l]]; })
    };
  }
  function paint(cv, o) {
    o.ui = C.UI[D.lang()]; o.no = String(o.kind === 'gh' ? hash(o.name) % 900000 + 100000 : passNo(D.me().id));
    cv.setAttribute('aria-label', [t('pass'), o.name, o.breed, o.score != null ? o.score + ' ' + t('of') + ' 50' : o.rows.map(function (r) { return r.join(' '); }).join(', '), o.marks, o.note, (o.visas || []).map(function (v) { return v[0] + ' ' + v[2]; }).join(', ')].filter(Boolean).join('. '));
    return Card.passport(cv, o);
  }
  function open(o) {
    pass = o; $('passHall').hidden = o.kind === 'gh' || !!mem.hall || !o.n; $('passHall').textContent = t('passHall'); $('passShare').textContent = t('passShare'); $('passClose').textContent = '×'; $('passClose').setAttribute('aria-label', t('passClose'));
    paint($('passCanvas'), o); if (!dlg.open) dlg.showModal();
  }
  function sharePass(o, cv) {
    return (cv ? Promise.resolve(cv) : paint(document.createElement('canvas'), o)).then(Card.blob).then(function (b) {
      var f = friend != null && o.kind === 'exam' && o.n, s = o.kind === 'gh' ? t('shareText') : f ? t(o.n > friend ? 'shareWon' : o.n < friend ? 'shareLost' : 'shareTie', { n: o.n, f: friend }) : t('shareExam', { n: o.n });
      return D.sendFile(b, 'devcats-passport.png', s, D.base() + (o.kind === 'gh' ? '#github' : 'c/' + (ru() ? '' : 'en/') + 'exam.html#' + o.n));
    }).catch(function () { D.copy(D.base() + (o.kind === 'gh' ? '#github' : '#pass'), t('copied')); });
  }
  $('passShare').addEventListener('click', function () { D.sound.click(); sharePass(pass, $('passCanvas')); });
  $('passHall').addEventListener('click', function () { var b = this; b.disabled = true; join().then(function () { dlg.close(); D.go('hall'); }, hallFail).then(function () { b.disabled = false; }); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- страница «Паспорт»: всё, что человек накопил ---------- */
  function showPass() {
    var n = mem.exam.length, v = visas(), o = exam(), s = mem.play.streak, st = s && s.d >= D.day() - 1 ? s.n : 0, won = 0;
    ['case', 'regex', 'word', 'wires', 'mines'].forEach(function (g) { won += (mem.play[g] || {}).won || 0; });
    D.setMode('pass', { focus: 1, nav: 'pass', hash: 'pass', path: 'C:\\DEVCATS\\PASSPORT' }); D.setCat(n ? rank(n)[5] : 'stare', o.coat, '', mem.hall ? accFor(mem.days) : ''); D.status('№ ' + passNo(D.me().id), '');
    var rows = [
      ['exam', t('hExam'), n ? n + ' ' + t('of') + ' 50, ' + rname(rank(n)).toLowerCase() : t('hExamNo')],
      ['tests', t('hTests'), v.length ? visaText(v, 3) : t('hTestsNo')],
      ['games', t('hGames'), won ? t('hGamesWon', { n: won }) + (st > 1 ? ', ' + t('streak', { n: st }).toLowerCase() : '') : t('hGamesNo')],
      ['hall', t('hHall'), mem.hall ? t('duty', { n: mem.days || 1 }).toLowerCase() : t('hHallNo')],
      ['github', 'GitHub', t('hGh')]
    ];
    view.innerHTML = '<div class="scroll ps"><button type="button" class="ps-card" aria-label="' + t('hOpen') + '"><canvas width="1000" height="1320"></canvas></button><div class="ps-head"><h2>' + esc(o.name) + '</h2><p>' + (friend != null && n ? t('hVs', { n: n, f: friend }) : n ? t('hText') : t('hTextNo')) + '</p></div><ul class="ps-rows">' + rows.map(function (r) {
      return '<li><button type="button" data-go="' + r[0] + '"' + (r[0] === 'exam' && !n ? ' class="go"' : '') + '><b>' + r[1] + '</b><span>' + esc(r[2]) + '</span></button></li>';
    }).join('') + '</ul></div>' + (n ? '<div class="gfoot"><button type="button" class="dos" data-a="open">' + t('hOpen') + '</button><button type="button" class="dos" data-a="share">' + t('share') + '</button>' + (mem.hall ? '' : '<button type="button" class="dos" data-a="join">' + t('passHall') + '</button>') + '</div>' : '');
    paint(view.querySelector('canvas'), o);
    view.querySelector('.ps').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; D.sound.click(); if (b.dataset.go) D.go(b.dataset.go); else open(exam()); });
    if (n) view.querySelector('.gfoot').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; D.sound.click();
      if (b.dataset.a === 'open') open(exam()); else if (b.dataset.a === 'share') sharePass(exam()); else { b.disabled = true; join().then(function () { D.go('hall'); }, function (x) { b.disabled = false; hallFail(x); }); }
    });
  }

  /* ---------- экзамен ---------- */
  var friend = null;
  function showExam(arg) {
    if (/^\d{1,2}$/.test(arg || '') && +arg <= 50) friend = +arg;
    D.setMode('exam', { focus: 1, nav: 'pass', up: 'pass', hash: 'exam', path: 'C:\\DEVCATS\\EXAM.EXE' });
    view.innerHTML = '<div class="scroll" tabindex="-1"><h2>' + t('examTitle') + '</h2><p>' + (friend != null ? t('examFriend', { n: friend }) : t('examHint')) + '</p><ul class="exam">' +
      C.EXAM.map(function (q, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (mem.exam.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + esc(L(q)) + '</span></label></li>'; }).join('') +
      '</ul></div><div class="examfoot"><output></output><span></span><button type="button" class="dos plain" data-a="reset">' + t('examReset') + '</button><button type="button" class="dos" data-a="done"></button></div>';
    var last, done = view.querySelector('[data-a=done]'), reset = view.querySelector('[data-a=reset]');
    function upd() {
      var n = mem.exam.length, r = rank(n);
      view.querySelector('output').textContent = n + ' ' + t('of') + ' 50'; done.disabled = !n; done.classList.toggle('go', !!n); done.textContent = n ? t('examDone') : t('examTick'); reset.hidden = !n;
      view.querySelector('.examfoot span').textContent = n ? rname(r) : '';
      D.status(friend != null && n ? t(n > friend ? 'vsWin' : n < friend ? 'vsLess' : 'vsTie', { f: friend, n: friend - n }) : '', '');
      if (r !== last) { D.setCat(r[5], coat()); last = r; }
    }
    view.querySelector('.exam').addEventListener('change', function (e) {
      var i = +e.target.dataset.i, k = mem.exam.indexOf(i);
      if (e.target.checked && k < 0) mem.exam.push(i); if (!e.target.checked && k >= 0) mem.exam.splice(k, 1);
      D.save(); D.sound.click(); upd();
    });
    sure(reset, ['Точно? Сотрутся все отметки', 'Sure? This clears every tick'], function () { mem.exam = []; D.save(); showExam(); });
    done.addEventListener('click', function () {
      D.sound.click(); if (mem.hall) { mem.hall.score = mem.exam.length; join().catch(function () {}); }
      showPass(); view.querySelector('.ps-card').focus({ preventScroll: true }); open(exam()); // закроют окно, и фокус вернётся на карточку
    });
    upd();
  }

  /* ---------- GitHub ---------- */
  function showGh() {
    D.setMode('github', { focus: 1, nav: 'pass', up: 'pass', hash: 'github', path: 'C:\\DEVCATS\\GITHUB.EXE' }); D.setCat('stare', D.defaultCoat('gh')); D.status('', '');
    view.innerHTML = '<div class="center"><h2>' + t('ghTitle') + '</h2><p>' + t('ghHint') + '</p><form class="ghform"><input name="n" aria-label="' + t('ghPlace') + '" placeholder="' + t('ghPlace') + '" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" required value="' + esc(mem.gh || '') + '"><button class="dos">' + t('ghGo') + '</button></form><div class="err" role="alert"></div></div>';
    var f = view.querySelector('form'), err = view.querySelector('.err');
    if (matchMedia('(hover:hover)').matches) f.n.focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var nick = f.n.value.trim().replace(/^@|^https?:\/\/github\.com\//gi, '').replace(/\/.*$/, '');
      if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(nick)) { err.textContent = t('gh404'); return; }
      if (nick.toLowerCase() === 'torvalds') return open(torvalds());
      err.textContent = ''; D.status(t('ghLoad')); f.querySelector('button').disabled = true;
      // даты из будущего подделывают, поэтому верхняя граница обязательна
      fetch('https://api.github.com/search/commits?per_page=100&sort=author-date&order=desc&q=' + encodeURIComponent('author:' + nick + ' author-date:<=' + utc()), { headers: { Accept: 'application/vnd.github+json' } })
        .then(function (r) {
          if (r.status === 422) throw 'gh404'; if (r.status === 403 || r.status === 429) throw 'ghLimit'; if (!r.ok) throw 'ghErr';
          return r.json();
        })
        .then(function (d) { if (!d.items || !d.items.length) throw 'ghNone'; mem.gh = nick; D.save(); if (D.mode() === 'github') open(ghPass(nick, d.items)); })
        .catch(function (x) { err.textContent = t(typeof x === 'string' ? x : 'ghErr'); })
        .then(function () { if (D.mode() === 'github') D.status(''); f.querySelector('button').disabled = false; });
    });
  }
  /* его именем подписывают коммиты все кому не лень, честной статистики по нику не собрать */
  function torvalds() {
    return ru() ? { kind: 'gh', name: 'torvalds', pose: 'judge', coat: 'tux', breed: 'Тот самый', ok: true, rows: [['Написал', 'Linux'], ['Потом ещё', 'Git'], ['Ревью проходит', 'не каждый'], ['Осмотр', 'отменён']], marks: 'живёт почти в каждом сервере', note: 'По коммитам не осматриваем: его именем на GitHub подписываются все подряд. Смокинг настоящий.' }
      : { kind: 'gh', name: 'torvalds', pose: 'judge', coat: 'tux', breed: 'The one', ok: true, rows: [['Wrote', 'Linux'], ['And then', 'Git'], ['Passes his review', 'not everyone'], ['Examination', 'called off']], marks: 'lives in almost every server', note: 'Not judged by commits: half of GitHub signs them with his name. The tuxedo is real.' };
  }
  function ghPass(nick, items) {
    var n = items.length, night = 0, fix = 0, wk = 0, hrs = {}, short = null, len = 0;
    items.forEach(function (i) {
      // дата приходит с часовым поясом автора, поэтому берём часы прямо из строки
      var d = i.commit.author.date, h = +d.slice(11, 13), day = new Date(d.slice(0, 10) + 'T12:00:00Z').getUTCDay(), m = i.commit.message.split('\n')[0].trim();
      if (h >= 23 || h < 6) night++; if (day === 0 || day === 6) wk++; if (/\b(hot)?fix|\bbug|фикс|исправ|почин/i.test(m)) fix++;
      hrs[h] = (hrs[h] || 0) + 1; len += m.length; if (m && (short === null || m.length < short.length)) short = m;
    });
    var pc = function (x) { return Math.round(x / n * 100); }, peak = Object.keys(hrs).sort(function (a, b) { return hrs[b] - hrs[a]; })[0], r = ru(), q;
    if (pc(night) >= 35) q = ['laptop', r ? 'Ночной тыгыдык' : 'Midnight zoomer', r ? 'Активен после 23:00. Днём моргает на созвонах и делает вид, что слушает.' : 'Active after 11 PM. Blinks through daytime calls and pretends to listen.'];
    else if (pc(fix) >= 35) q = ['cone', r ? 'Латаный' : 'Patched-up', r ? 'Чинит то, что вчера починил. Воротник не снимать до зелёных тестов.' : 'Fixes what was fixed yesterday. Keep the cone on until the tests go green.'];
    else if (pc(wk) >= 38) q = ['cable', r ? 'Без выходных' : 'No days off', r ? 'Суббота, а он в репозитории. Выпустить погулять.' : 'It’s Saturday and it’s in the repo. Take it outside.'];
    else if (len / n < 16) q = ['butt', r ? 'Немногословный' : 'Of few words', r ? 'Сообщения коммитов короче, чем «мяу». Подробности унесёт с собой.' : 'Commit messages shorter than a meow. Details will never be known.'];
    else q = ['loaf', r ? 'Воспитанный дневной' : 'Well-mannered, diurnal', r ? 'Пишет внятные коммиты в рабочее время. Вид почти вымер, беречь.' : 'Writes clear commits during work hours. Nearly extinct. Protect.'];
    return { kind: 'gh', name: nick, pose: q[0], coat: D.plain[hash(nick.toLowerCase()) % D.plain.length], breed: q[1], note: q[2], ok: pc(fix) < 50,
      rows: [[t('pNight'), pc(night) + '%'], [t('pFix'), pc(fix) + '%'], [t('pWeekend'), pc(wk) + '%'], [t('pPeak'), ('0' + peak).slice(-2) + ':00']],
      marks: short ? (r ? 'самый короткий коммит: «' : 'shortest commit: “') + short.slice(0, 60) + (r ? '»' : '”') : '' };
  }

  /* ---------- зал ---------- */
  var MSG = { off: 'hallOff', net: 'hallErr', slow: 'slow', already: 'already', nofish: 'noFish' };
  function hallFail(e) { D.toast(t(MSG[e] || 'hallErr'), 3600); }
  function join() {
    var o = { a: 'join', score: mem.exam.length, coat: coat(), v: codes() };
    return D.api('hall', o).then(function (d) { var first = !mem.hall; mem.hall = { score: o.score, coat: o.coat }; onDuty(d, first); });
  }
  /* сервер отдаёт реакции по дням, разницу с прошлым визитом считаем здесь */
  function onDuty(d, first) {
    var old = mem.got || {}, p = 0, f = 0, was = mem.days || 0, msg = [];
    Object.keys(d.got).forEach(function (k) { var o = old[k] || [0, 0]; p += Math.max(0, d.got[k][0] - o[0]); f += Math.max(0, d.got[k][1] - o[1]); });
    mem.got = d.got; mem.days = d.days; D.save();
    if (first) return D.toast(t('hallIn'), 5000);
    if (p || f) msg.push(t('away', { p: p, f: f }));
    if (d.days !== was) msg.push(C.UI[D.lang()].gift[d.days] || t('duty', { n: d.days }));
    if (msg.length) D.toast(msg.join('. '), 5000);
  }
  D.checkDuty = function () {
    if (!mem.hall || !D.online) return;
    D.api('hall', { a: 'duty', v: codes() }).then(function (d) { onDuty(d); }).catch(function (e) { if (e === 'gone' || e === 'owner') { delete mem.hall; D.save(); } });
  };
  var FISH = '<svg class="fish" viewBox="0 0 30 16" aria-hidden="true"><path d="M1 2l7 6-7 6zM6 8q8 -9 16 -6q6 2 7 6q-1 4 -7 6q-8 3 -16 -6z" fill="currentColor"/><circle cx="23" cy="6.5" r="1.6" fill="#0000a8"/></svg>';
  function fishLeft() { return mem.fish && mem.fish.d === utc() ? mem.fish.n : 3; }
  function catPic(c) { return '<svg viewBox="40 -34 400 300" aria-hidden="true"><path d="M0 230H480V300H0z" fill="#ddd3b6"/><path d="M0 230H480" stroke="#211b28" stroke-width="5"/>' + Cat.draw(rank(c.score)[5], Cat.COATS[c.coat] ? c.coat : 'ginger', '', accFor(c.days)) + '</svg>'; }
  function vis(c) { return (c.v || []).map(function (x) { return { id: x.slice(0, -1), l: +x.slice(-1) }; }).filter(function (x) { return C.STACKS[x.id] && t('levels')[x.l]; }); }
  function card(c) {
    var done = mem.pet && mem.pet.d === utc() && mem.pet.ids.indexOf(c.id) >= 0, n = catName(c.id), v = vis(c);
    return '<li class="pcard" data-id="' + esc(c.id) + '">' + catPic(c) + '<b>' + n + '</b><span class="rk">' + esc(rname(rank(c.score))) + ', ' + +c.score + '/50</span>' + (v.length ? '<span class="vs">' + esc(visaText(v, 2)) + '</span>' : '') +
      '<div class="acts"><button type="button" data-pet' + (done ? ' disabled' : '') + ' aria-label="' + t('pet') + ': ' + n + '">♥ <i>' + +c.p + '</i></button><button type="button" data-fish aria-label="' + t('fish') + ': ' + n + '">' + FISH + '<i>' + +c.f + '</i></button></div></li>';
  }
  function showHall() {
    D.setMode('hall', { focus: 1, nav: 'hall', hash: 'hall', path: 'C:\\DEVCATS\\HALL' });
    var h = mem.hall; D.setCat(h ? rank(h.score)[5] : 'stare', h ? h.coat : D.defaultCoat('hall'), '', h ? accFor(mem.days) : ''); D.status('', '');
    view.innerHTML = '<div class="center"><p>' + t('hallLoad') + '</p></div>';
    D.api('hall').then(function (d) {
      if (D.mode() !== 'hall') return;
      var id = D.me().id, not = function (c) { return c.id !== id; }, top = d.top.filter(not), fresh = d.fresh.filter(function (c) { return not(c) && !top.some(function (x) { return x.id === c.id; }); }), mine = '';
      D.status(t('hallCount', { n: Math.max(d.total, mem.hall ? 1 : 0) }), mem.hall ? t('hallFish', { n: fishLeft() }) : '');
      if (mem.hall) {
        var w = { p: 0, f: 0 }, next = GIFTS.slice().reverse().find(function (g) { return g[0] > (mem.days || 0); });
        Object.keys(mem.got || {}).forEach(function (k) { w.p += mem.got[k][0]; w.f += mem.got[k][1]; });
        mine = '<div class="mine">' + catPic({ score: mem.hall.score, coat: mem.hall.coat, days: mem.days || 1 }) + '<div><p><b>' + catName(id) + '</b>, № ' + passNo(id) + '</p><p><span class="cnt">♥ ' + w.p + '</span><span class="cnt">' + FISH + w.f + '</span></p><p>' + t('duty', { n: mem.days || 1 }) + (next ? '. ' + t('giftNext', { g: C.UI[D.lang()].gifts[next[0]], n: next[0] }) : '') + '</p><button type="button" class="dos plain" data-leave>' + t('hallLeave') + '</button></div></div>';
      } else mine = '<div class="mine out"><div><p><b>' + t('hallOut') + '</b></p><p>' + t(mem.exam.length ? 'hallReady' : 'hallGate') + '</p></div><button type="button" class="dos" data-in>' + t(mem.exam.length ? 'passHall' : 'hallGo') + '</button></div>';
      function sec(name, l) { return l.length ? '<h2>' + name + '</h2><ul class="hall">' + l.map(card).join('') + '</ul>' : ''; }
      view.innerHTML = '<div class="scroll" tabindex="-1">' + mine + (top.length + fresh.length ? '' : '<p>' + t(mem.hall ? 'hallAlone' : 'hallEmpty') + '</p>') + sec(t('hallTop'), top) + sec(t('hallNew'), fresh) + '</div>';
      view.firstChild.addEventListener('click', act);
      var lv = view.querySelector('[data-leave]'), go = view.querySelector('[data-in]');
      if (lv) sure(lv, ['Точно? Кличка и дни пропадут', 'Sure? The name and the days will be gone'], function () {
        D.api('hall', { a: 'leave' }).then(function () { ['hall', 'me', 'got', 'days'].forEach(function (k) { delete mem[k]; }); D.save(); D.toast(t('hallLeft'), 3200); showHall(); }).catch(hallFail);
      });
      if (go) go.addEventListener('click', function () { D.sound.click(); if (!mem.exam.length) return D.go('exam'); go.disabled = true; join().then(showHall, function (e) { go.disabled = false; hallFail(e); }); });
    }).catch(function (e) { if (D.mode() === 'hall') { view.innerHTML = '<div class="center"><p>' + t(MSG[e] || 'hallErr') + '</p>' + (e === 'off' ? '' : '<button type="button" class="dos">' + t('retry') + '</button>') + '</div>'; var b = view.querySelector('.dos'); if (b) b.addEventListener('click', showHall); } });
  }
  function act(e) {
    var b = e.target.closest('.acts button'); if (!b) return;
    if (!mem.hall) return D.toast(t('hallNeed'), 3600);
    var li = b.closest('.pcard'), to = li.dataset.id, fish = b.hasAttribute('data-fish');
    if (fish && !fishLeft()) return D.toast(t('noFish'), 3200);
    b.disabled = true;
    D.api('hall', { a: fish ? 'fish' : 'pet', to: to }).then(function (d) {
      var n = b.querySelector('i'), q = li.getBoundingClientRect(); n.textContent = +n.textContent + 1;
      li.classList.add('purr'); setTimeout(function () { li.classList.remove('purr'); }, 1500); D.sound.chirp();
      D.say(fish ? ru() ? ['ням', 'хрум'] : ['nom', 'crunch'] : ru() ? ['мур', 'мрр'] : ['purr', 'prr'], { clientX: q.left + q.width / 2, clientY: q.top + 40 });
      if (fish) { mem.fish = { d: utc(), n: d.left }; b.disabled = false; $('statR').textContent = t('hallFish', { n: d.left }); } else petted(to);
      D.save();
    }).catch(function (x) {
      if (x === 'already') { petted(to); D.save(); return D.toast(t('already')); }
      if (x === 'nofish') { mem.fish = { d: utc(), n: 0 }; D.save(); }
      b.disabled = false; hallFail(x);
    });
  }
  function petted(id) { if (!mem.pet || mem.pet.d !== utc()) mem.pet = { d: utc(), ids: [] }; mem.pet.ids.push(id); }

  D.define('pass', { show: showPass }); D.define('exam', { show: showExam }); D.define('github', { show: showGh }); D.define('hall', { show: showHall });
})();
