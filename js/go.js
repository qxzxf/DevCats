/* Страницы c/*.html нужны мессенджерам ради превью, человека сразу ведём на сайт */
(function () {
  var d = document.currentScript.dataset, h = location.hash.slice(1);
  location.replace(d.up + '#' + (d.id === 'exam' ? 'exam/' + (/^\d{1,2}$/.test(h) ? h : '') : d.id + '/' + (/^\w+$/.test(h) ? h : d.coat)));
})();
