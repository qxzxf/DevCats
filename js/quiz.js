/* Тесты по стекам. Вопросы лежат в js/quiz/<id>.js и подгружаются, когда стек выбран */
(function () {
  'use strict';
  var D = window.DevCats, mem = D.mem, t = D.t, L = D.L, esc = D.esc, view = D.view, ALL = window.Content.STACKS, S = {}, B = {};
  Object.keys(ALL).forEach(function (id) { if (!ALL[id].off) S[id] = ALL[id]; });
  var ASK = 5, PASS = 4;
  var GROUPS = [['qWeb', 'js ts react vue css node php'], ['qLang', 'py java kotlin cs go rust cpp swift 1c'], ['qData', 'sql algo ds'], ['qOps', 'git linux docker net qa']];
  var FACE = [['ginger', 'wide', 'bow'], ['tabby', 'closed', ''], ['british', 'half', 'phones'], ['tux', 'half', 'glasses']];

  window.Quiz = { add: function (s) { B[s.id] = s; }, disk: disk, faces: FACE };
  function rec(id) { var r = mem.quiz[id]; if (!r || !Array.isArray(r.b)) r = mem.quiz[id] = { b: [], s: [] }; return r; }
  function best(id, lv) { var r = mem.quiz[id]; return r && r.b && r.b[lv] != null ? r.b[lv] : -1; }
  function top(id) { for (var i = 3; i >= 0; i--) if (best(id, i) >= PASS) return i; return -1; }
  function passed() { return Object.keys(S).reduce(function (n, id) { return n + [0, 1, 2, 3].filter(function (l) { return best(id, l) >= PASS; }).length; }, 0); }
  function lvl(i) { return t('levels')[i]; }
  function face(i) { return '<svg viewBox="-86 -92 172 172" aria-hidden="true">' + Cat.face(FACE[i][0], FACE[i][1], FACE[i][2]) + '</svg>'; }

  /* дискета 3,5: цвет стека, на наклейке метка */
  function disk(id) {
    var s = S[id], m = L(s.mark), w = Math.min(34, 118 / Math.max(2.4, m.length * .62));
    return '<svg viewBox="0 0 120 116" aria-hidden="true"><path d="M8 6h92l12 12v92H8z" fill="' + s.color + '" stroke="#211b28" stroke-width="5" stroke-linejoin="round"/><path d="M34 6h52v32H34z" fill="#cfd6da" stroke="#211b28" stroke-width="4"/><path d="M66 11h11v21H66z" fill="#211b28"/><path d="M20 52h80v58H20z" fill="#fffdf4" stroke="#211b28" stroke-width="4"/><path d="M22 60h76" stroke="' + s.color + '" stroke-width="7"/><text x="60" y="' + (84 + w * .34) + '" font-family="PTN,sans-serif" font-weight="700" font-size="' + w.toFixed(1) + '" text-anchor="middle" fill="#211b28">' + esc(m) + '</text></svg>';
  }
  function showList() {
    var n = passed();
    D.setMode('tests', { focus: 1, nav: 'tests', hash: 'tests', path: 'A:\\TESTS' }); D.setCat('senior', 'tux');
    D.status(n ? t('qPassed', { n: n, m: Object.keys(S).length * 4 }) : t('qFirst'), '');
    view.innerHTML = '<div class="scroll qz-list" tabindex="-1"><h2>' + t('qTitle') + '</h2><p>' + t('qHint') + '</p>' + GROUPS.map(function (g) {
      return '<h3>' + t(g[0]) + '</h3><ul>' + g[1].split(' ').filter(function (id) { return S[id]; }).map(function (id) {
        var k = top(id);
        return '<li><button type="button" data-t="' + id + '">' + disk(id) + '<b>' + esc(L(S[id].name)) + '</b><span>' + (k >= 0 ? lvl(k) : '') + '</span></button></li>';
      }).join('') + '</ul>';
    }).join('') + '</div>';
    view.firstChild.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { D.sound.click(); D.go('test', b.dataset.t); } });
  }

  function open(arg) {
    var id = String(arg || '').split('/')[0];
    if (!S[id]) return showList();
    return D.load(['js/quiz/' + id + '.js']).then(function () { levels(id); });
  }
  function levels(id) {
    D.setMode('test', { focus: 1, nav: 'tests', up: 'tests', hash: 'test/' + id, path: 'A:\\' + L(S[id].mark) }); D.setCat('stare', D.defaultCoat(id)); D.status(t('qRule'), '');
    var go = top(id) + 1; if (go > 3) go = 3;
    view.innerHTML = '<div class="scroll qz-lv"><div class="qz-disk">' + disk(id) + '</div><div><h2>' + esc(L(S[id].name)) + '</h2><p>' + t('qPick') + '</p><ul>' + [0, 1, 2, 3].map(function (i) {
      var b = best(id, i);
      return '<li><button type="button" data-l="' + i + '"' + (i === go ? ' class="go"' : '') + '>' + face(i) + '<span><b>' + lvl(i) + '</b> ' + t('levelFor')[i] + '</span><em' + (b >= PASS ? ' class="ok"' : '') + '>' + (b < 0 ? t('qNever') : b >= PASS ? t('qOk', { n: b }) : t('qBad', { n: b })) + '</em></button></li>';
    }).join('') + '</ul></div></div>';
    view.querySelector('ul').addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) { D.sound.click(); play(id, +b.dataset.l); } });
    D.keys(function (e) { var n = +e.key; if (e.target.closest && e.target.closest('.fbar')) return false; if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) { play(id, go); return true; } return false; });
  }

  /* пять вопросов уровня: сперва те, что ещё не попадались */
  function pick(id, lv) {
    var all = B[id].levels[lv].map(function (q, i) { return i; }), r = rec(id), seen = r.s[lv] || [], fresh = D.shuffle(all.filter(function (i) { return seen.indexOf(i) < 0; })), old = D.shuffle(seen.filter(function (i) { return all.indexOf(i) >= 0; }));
    var out = fresh.concat(old).slice(0, ASK); r.s[lv] = fresh.length <= ASK ? out.slice() : seen.concat(out); D.save();
    // «найди строку» не ставим подряд и не начинаем с неё
    out.sort(function (a, b) { return (B[id].levels[lv][a].line ? 1 : 0) - (B[id].levels[lv][b].line ? 1 : 0); });
    var line = out.filter(function (i) { return B[id].levels[lv][i].line; }), pickq = out.filter(function (i) { return !B[id].levels[lv][i].line; }), mix = [];
    while (pickq.length || line.length) { if (pickq.length) mix.push(pickq.shift()); if (line.length) mix.push(line.shift()); }
    return mix.map(function (i) { return { q: B[id].levels[lv][i], order: D.shuffle([0, 1, 2, 3]), got: null }; });
  }
  function play(id, lv) {
    var qs = pick(id, lv), at = 0, over = false;
    D.setMode('quiz', { focus: 1, play: 1, nav: 'tests', up: 'test/' + id, hash: 'test/' + id, path: L(S[id].name) + ', ' + lvl(lv).toLowerCase() });
    function bars() { D.bar([['Esc', t('quit'), function () { D.go('test', id); }]]); }
    bars(); D.setCat('stare', D.defaultCoat(id));
    D.stay(function (why) { if (over) return false; if (why === 'lang') { bars(); D.path(L(S[id].name) + ', ' + lvl(lv).toLowerCase()); draw(true); } return true; });
    function right() { return qs.filter(function (q) { return q.got === 0; }).length; }
    function draw(keep) {
      var it = qs[at], q = it.q, code = q.code ? q.code.split('\n') : null, wide = code ? ' style="--n:' + Math.max.apply(null, code.map(function (l) { return l.length; })) + '"' : '';
      D.status(t('qOf', { n: at + 1, m: ASK }), t('qRight', { n: right() }));
      view.innerHTML = '<div class="qz' + (code && !q.line ? ' both' : '') + '"><div class="qz-bar" aria-hidden="true">' + qs.map(function (x, i) { return '<i class="' + (x.got === 0 ? 'ok' : x.got != null ? 'no' : i === at ? 'now' : '') + '"></i>'; }).join('') + '</div><div class="qz-body"><h2>' + esc(L(q.q)) + '</h2>' +
        (code ? q.line ? '<ol class="qz-code pick"' + wide + '>' + code.map(function (l, i) { return '<li><button type="button" data-n="' + (i + 1) + '"' + (l.trim() ? '' : ' disabled') + '>' + (esc(l) || ' ') + '</button></li>'; }).join('') + '</ol>' : '<pre class="qz-code"' + wide + '>' + esc(q.code) + '</pre>' : '') +
        (q.line ? '' : '<div class="qz-a">' + it.order.map(function (o, i) { return '<button type="button" data-o="' + o + '"><b>' + (i + 1) + '</b><span>' + esc(L(q.a[o])) + '</span></button>'; }).join('') + '</div>') +
        '</div><div class="qz-foot" hidden><p id="qw"></p><button type="button" class="dos"></button></div></div>';
      view.querySelector('.qz-body').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled || it.got != null) return;
        answer(b.dataset.n ? +b.dataset.n === q.line ? 0 : -b.dataset.n : +b.dataset.o);
      });
      view.querySelector('.qz-foot .dos').addEventListener('click', next);
      if (keep && it.got != null) mark();
    }
    /* got: 0 верно, 1–3 номер неверного варианта, -n неверная строка */
    function answer(g) {
      qs[at].got = g; if (g === 0) { D.sound.tone(660, .07); D.sound.tone(880, .1, { at: .07 }); } else { D.sound.tone(190, .16, { type: 'sawtooth', to: 120, vol: .07 }); D.buzz(50); }
      D.setCat(g === 0 ? 'loaf' : 'judge', D.defaultCoat(id)); D.status(t('qOf', { n: at + 1, m: ASK }), t('qRight', { n: right() })); mark();
      var f = view.querySelector('.qz-foot .dos'); f.setAttribute('aria-describedby', 'qw'); f.focus({ preventScroll: true });
    }
    function mark() {
      var it = qs[at], g = it.got, q = it.q, foot = view.querySelector('.qz-foot'), ok = null;
      [].forEach.call(view.querySelectorAll('.qz-body button'), function (b) {
        var good = q.line ? +b.dataset.n === q.line : b.dataset.o === '0', mine = q.line ? -b.dataset.n === g : +b.dataset.o === g;
        b.disabled = true; b.classList.toggle('ok', good); b.classList.toggle('no', mine && g !== 0); if (good) ok = b;
      });
      view.querySelectorAll('.qz-bar i')[at].className = g === 0 ? 'ok' : 'no';
      foot.hidden = false; foot.querySelector('p').innerHTML = '<b class="' + (g === 0 ? 'ok' : 'no') + '">' + t(g === 0 ? 'qYes' : 'qNo') + '</b> ' + esc(L(q.why));
      foot.querySelector('.dos').textContent = t(at < ASK - 1 ? 'qNext' : 'qDone');
      if (ok) ok.scrollIntoView({ block: 'nearest' });
    }
    function next() { if (qs[at].got == null) return; D.sound.click(); if (++at < ASK) { D.setCat('stare', D.defaultCoat(id)); draw(); } else { over = true; result(id, lv, qs, right(), true); } }
    D.keys(function (e) {
      if (e.key === 'Escape') { D.go('test', id); return true; }
      var it = qs[at]; if (e.repeat) return false;
      if (it.got != null) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { next(); return true; } return false; }
      var n = +e.key, list = [].filter.call(view.querySelectorAll('.qz-body button'), function (b) { return !b.disabled; });
      if (n > 0 && n < 10) { var b = it.q.line ? view.querySelector('[data-n="' + n + '"]') : list[n - 1]; if (b && !b.disabled) b.click(); return true; }
      var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (d) { var i = list.indexOf(document.activeElement); list[i < 0 ? d > 0 ? 0 : list.length - 1 : (i + d + list.length) % list.length].focus(); return true; }
      return false;
    });
    draw();
  }

  function result(id, lv, qs, n, first) {
    var r = rec(id), ok = n >= PASS, nm = L(S[id].name), was = best(id, lv), miss = qs.filter(function (q) { return q.got !== 0; });
    if (first && n > was) { r.b[lv] = n; for (var i = 0; i < lv; i++) if (r.b[i] === undefined) r.b[i] = null; }
    if (first) { D.save(); if (ok) [523, 659, 784, 1047].forEach(function (f, i) { D.sound.tone(f, .11, { at: i * .1 }); }); }
    D.setMode('test', { focus: 1, nav: 'tests', up: 'test/' + id, hash: 'test/' + id, path: nm + ', ' + lvl(lv).toLowerCase() });
    D.setCat(ok ? n === ASK ? 'belly' : 'loaf' : 'liquid', D.defaultCoat(id)); D.status(t('qPassed', { n: passed(), m: Object.keys(S).length * 4 }), '');
    D.stay(function (why) { if (why === 'lang') result(id, lv, qs, n); return true; });
    view.innerHTML = '<div class="scroll gres two"><div>' + (ok ? '<div class="qz-stamp"><b>' + esc(L(S[id].mark)) + '</b> ' + lvl(lv) + '</div>' : '') + '<h2 id="gh">' + (ok ? n === ASK ? t('qAce') : t('qWin') : t('qLose')) + '</h2><p id="gk">' + (ok ? lv < 3 ? t('qWinText', { l: lvl(lv + 1) }) : t('qTopText') : t('qLoseText', { n: PASS })) + '</p><dl class="grows"><div><dt>' + t('result') + '</dt><dd>' + n + ' ' + t('of') + ' ' + ASK + '</dd></div></dl><p class="gothers" hidden></p></div><div>' +
      (miss.length ? '<h3>' + t('qMiss') + '</h3><ul class="qz-miss">' + miss.map(function (m) { return '<li><p>' + esc(L(m.q.q)) + '</p><p class="ok">' + (m.q.line ? t('qLine', { n: m.q.line }) + ': <code>' + esc(m.q.code.split('\n')[m.q.line - 1].trim()) + '</code>' : esc(L(m.q.a[0]))) + '</p><p>' + esc(L(m.q.why)) + '</p></li>'; }).join('') + '</ul>' : '') + '</div></div>' +
      '<div class="gfoot">' + (ok && lv < 3 ? '<button type="button" class="dos" data-a="up">' + t('dayGo', { s: lvl(lv + 1) }) + '</button>' : '') + '<button type="button" class="dos" data-a="again">' + t('again') + '</button><button type="button" class="dos" data-a="share">' + t('share') + '</button><button type="button" class="dos plain" data-a="list">' + t('qOther') + '</button></div>';
    view.querySelector('.gfoot').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; D.sound.click(); var a = b.dataset.a;
      if (a === 'up') play(id, lv + 1); else if (a === 'again') play(id, lv); else if (a === 'list') D.go('tests'); else share();
    });
    function share() {
      var s = t(ok ? 'qShare' : 'qShareNo', { s: nm, l: lvl(lv), n: n }), url = D.base() + 'c/' + (D.lang() === 'en' ? 'en/' : '') + 'test-' + id + '.html';
      if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text: s, url: url }).catch(function (e) { if (e && e.name !== 'AbortError') D.copy(s + '\n' + url, t('resCopied')); }); else D.copy(s + '\n' + url, t('resCopied'));
    }
    var go = view.querySelector('.dos'); go.setAttribute('aria-describedby', 'gh gk'); go.focus({ preventScroll: true });
    if (first && D.online) {
      var p = view.querySelector('.gothers');
      D.api('play', { game: 'q-' + id + '-' + lv, score: n }).then(function (s) { if (p.isConnected && s.n > 1 && s.hist) { var w = 0; for (var i = PASS; i <= ASK; i++) w += s.hist[i] || 0; p.hidden = false; p.textContent = t('qOthers', { p: Math.round(w / s.n * 100), n: s.n }); } }).catch(function () {});
    }
  }

  D.define('tests', { show: showList }); D.define('test', { show: open });
})();
