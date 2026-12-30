/* Страницы c/*.html нужны мессенджерам ради превью, человека сразу ведём на сайт.
   data-to — куда, data-k — что можно уточнить после решётки: окрас кота, счёт экзамена, подпись к фото */
(function () {
  var d = document.currentScript.dataset, h = location.hash.slice(1), to = d.to;
  if (d.k === 'cat' && /^\w+$/.test(h)) to = to.replace(/\/.*/, '/' + h);
  if (d.k === 'exam' && /^\d{1,2}$/.test(h) || d.k === 'live' && /^[\w-]+$/.test(h)) to += '/' + h;
  location.replace(d.up + '#' + to);
})();
