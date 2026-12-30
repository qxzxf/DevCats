/* Праздник: с 15 декабря по 14 января, до старого Нового года.
   Для проверки: ?ny=1 включает, ?ny=0 выключает */
(function (root) {
  'use strict';
  var q = /[?&]ny=([01])/.exec(location.search), d = new Date(), m = d.getMonth(), day = d.getDate();
  root.Season = {
    on: q ? q[1] === '1' : m === 11 && day >= 15 || m === 0 && day <= 14,
    year: m === 0 ? d.getFullYear() : d.getFullYear() + 1 // наступающий или только что наступивший
  };
})(window);
