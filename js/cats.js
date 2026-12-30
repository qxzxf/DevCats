/* Все коты: темы и поиск. Тема остаётся включённой, пока её не снимут */
(function () {
  'use strict';
  var D = window.DevCats, C = window.Content, mem = D.mem, t = D.t, L = D.L, esc = D.esc, view = D.view, T = C.TOPICS;
  function count(k) { return T[k].ids.filter(function (id) { return mem.seen.indexOf(id) >= 0; }).length; }
  function norm(s) { return s.toLowerCase().replace(/ё/g, 'е').replace(/[«»“”"'‘’.,!?:;()—-]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  /* ищем в обоих языках и по словам-подсказкам; короткий хвост слова отбрасываем: «ревью», «ревьюер», «ревьюит» */
  function find(q) {
    var words = norm(q).split(' ').filter(Boolean).map(function (w) { return w.length > 5 ? w.slice(0, w.length - 2) : w; });
    if (!words.length) return [];
    return C.PHRASES.filter(function (p) { var hay = ' ' + norm(p.ru + ' ' + p.en + ' ' + p.id + ' ' + (C.FINDS[p.id] || '')); return words.every(function (w) { return hay.indexOf(w) >= 0; }); });
  }
  function show() {
    D.setMode('cats', { focus: 1, nav: 'cat', hash: 'cats', path: 'C:\\DEVCATS\\*.CAT' }); D.setCat('hunt', D.defaultCoat('cats'));
    D.status(t('seen', { n: mem.seen.length, m: C.PHRASES.length }), '');
    view.innerHTML = '<div class="scroll ct" tabindex="-1"><form class="ct-find" role="search"><input type="search" enterkeyhint="search" aria-label="' + t('ctFind') + '" placeholder="' + t('ctPlace') + '" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40"></form><div class="ct-out"></div></div>';
    var inp = view.querySelector('input'), out = view.querySelector('.ct-out'), tm;
    function topics() {
      out.innerHTML = '<p>' + t('ctHint') + '</p><ul class="ct-topics"><li><button type="button" data-t=""' + (mem.topic ? '' : ' aria-pressed="true"') + '><b>' + t('ctAll') + '</b><span>' + mem.seen.length + '/' + C.PHRASES.length + '</span></button></li>' + Object.keys(T).map(function (k) {
        return '<li><button type="button" data-t="' + k + '"' + (mem.topic === k ? ' aria-pressed="true"' : '') + '><b>' + esc(L(T[k].name)) + '</b><span>' + count(k) + '/' + T[k].ids.length + '</span><i style="width:' + Math.round(count(k) / T[k].ids.length * 100) + '%"></i></button></li>';
      }).join('') + '</ul>';
    }
    function search() {
      var q = inp.value, l = find(q); if (!q.trim()) return topics();
      out.innerHTML = l.length ? '<ul class="ct-list">' + l.slice(0, 40).map(function (p) { return '<li><button type="button" data-p="' + p.id + '">' + esc(D.text(p)) + '</button></li>'; }).join('') + '</ul>' : '<p>' + t('ctNone') + '</p>';
    }
    inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(search, 90); });
    view.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); search(); var b = out.querySelector('[data-p]'); if (b) b.focus(); });
    out.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; D.sound.click();
      if (b.dataset.p) return D.showCat(b.dataset.p);
      mem.topic = b.dataset.t; D.save(); D.next();
    });
    D.keys(function (e) {
      var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return false;
      var l = [inp].concat([].slice.call(out.querySelectorAll('button'))), i = l.indexOf(document.activeElement); l[(i + d + l.length) % l.length].focus(); return true;
    });
    topics(); if (matchMedia('(hover:hover)').matches) inp.focus();
  }
  D.define('cats', { show: show });
})();
