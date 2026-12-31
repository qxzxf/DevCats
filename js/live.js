/* Живые коты: отобранные фото одного размера, подпись подобрана к каждому руками */
(function () {
  'use strict';
  var D = window.DevCats, mem = D.mem, t = D.t, L = D.L, esc = D.esc, view = D.view, ALL = (window.Photos || []).filter(function (p) { return !p.season || Season.on; });
  var at = null, bag = [], ahead = null;
  if (!Array.isArray(mem.photos)) mem.photos = [];

  /* сначала фото, которых человек не видел; в праздник зимние попадаются раньше */
  function fill() {
    var fresh = ALL.filter(function (p) { return mem.photos.indexOf(p.id) < 0; });
    if (!fresh.length) { mem.photos = []; fresh = ALL.slice(); }
    bag = D.shuffle(fresh); if (Season.on) bag.sort(function (a, b) { return (a.season && Math.random() < .5 ? 1 : 0) - (b.season && Math.random() < .5 ? 1 : 0); });
    if (at && bag.length > 1 && bag[bag.length - 1].id === at.p.id) bag.unshift(bag.pop());
  }
  function draw() { if (!bag.length) fill(); return bag.pop(); }
  function lines(p) { return p.phrases.filter(D.byId); }
  /* подпись: сначала те, что ещё не попадались вообще, потом не повторяем соседние */
  function pick(p, not) {
    var l = lines(p).filter(function (id) { return id !== not; }), fresh = l.filter(function (id) { return mem.seen.indexOf(id) < 0; });
    l = fresh.length ? fresh : l; return l[Math.floor(Math.random() * l.length)] || lines(p)[0];
  }
  function preload() { ahead = draw(); if (ahead) { bag.push(ahead); document.createElement('div').innerHTML = D.shot(ahead.id); } }

  function show(arg) {
    var p, id;
    if (!ALL.length) return D.message(t('liveNone'), 'missing');
    if (arg && arg.f) { p = D.photo(arg.f); id = arg.id; }
    else if (arg) { var h = String(arg).split('/'); p = D.photo(h[0]); id = h[1]; }
    if (!p) p = draw();
    if (!D.byId(id)) id = pick(p);
    paint(p, id);
  }
  function paint(p, id, same) {
    var ph = D.byId(id); at = { p: p, id: id };
    if (mem.photos.indexOf(p.id) < 0) mem.photos.push(p.id); D.saw(id); D.save();
    D.setMode('live', { focus: 1, hash: 'live/' + p.id + '/' + id, push: !same, path: 'C:\\DEVCATS\\LIVE' });
    if (!same) D.setCat(['butt', 'stare', 'judge', 'loaf', 'hide'][D.hash(p.id) % 5], D.rollCoat());
    D.setLive({ id: id, f: p.id, credit: t('livePhoto') + p.author + ', ' + p.license + t('liveCrop') }); D.status(t('liveSeen', { n: mem.photos.length, m: ALL.length }), '');
    if (same && view.querySelector('.lv')) { word(ph); return; }
    view.innerHTML = '<div class="lv"><figure><div class="lv-pic">' + D.shot(p.id, L(p.alt), ' fetchpriority="high"') + '</div><figcaption><a href="' + esc(p.source) + '" target="_blank" rel="noopener">' + credit(p) + '</a></figcaption></figure>' +
      '<div class="lv-side"><div class="lv-word"><p></p></div><div class="lv-keys"><button type="button" class="dos go" data-a="next">' + t('next') + '</button><button type="button" class="dos" data-a="word">' + t('liveWord') + '</button><button type="button" class="dos k-hit" data-a="hit"><b aria-hidden="true">♥</b> <span></span></button><button type="button" class="dos" data-a="share">' + t('share') + '</button></div></div></div>';
    view.querySelector('.lv-keys').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; D.sound.click();
      if (b.dataset.a === 'next') show(); else if (b.dataset.a === 'word') paint(at.p, pick(at.p, at.id), true); else if (b.dataset.a === 'hit') D.hit(); else D.share();
    });
    var img = view.querySelector('img'); img.addEventListener('error', function () { D.toast(t('loadErr'), 4000); });
    img.addEventListener('load', preload, { once: true });
    word(ph); D.syncHit(); view.querySelector('.lv-keys .dos').focus({ preventScroll: true });
    D.keys(function (e) { if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.repeat) { D.sound.click(); paint(at.p, pick(at.p, at.id), true); return true; } return false; });
    D.stay(function (why) { if (why === 'lang') paint(at.p, at.id); return true; });
  }
  function credit(p) { return '<span>' + t('livePhoto') + esc(p.author) + '</span><b>, ' + esc(p.license) + '</b><i>' + t('liveCrop') + '</i>'; }
  /* подпись крупно, насколько влезает */
  function word(ph) { var b = view.querySelector('.lv-word'), p = b.firstChild; p.textContent = D.text(ph); fit(); }
  function fit() {
    var b = view.querySelector('.lv-word'); if (!b) return; var p = b.firstChild, s = [48, 40, 32, 24, 16], long = Math.max.apply(null, p.textContent.split(/\s/).map(function (w) { return w.length; }));
    for (var i = 0; i < s.length; i++) { p.style.fontSize = s[i] + 'px'; if (p.offsetHeight <= b.clientHeight && long * s[i] / 2 <= b.clientWidth) break; }
  }
  D.on('resize', function () { if (D.mode() === 'live') fit(); });
  D.define('live', { show: show });
})();
