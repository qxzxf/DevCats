/* Праздник: с 15 декабря по 14 января, до старого Нового года.
   Для проверки: ?ny=1 включает, ?ny=0 выключает */
(function (root) {
  'use strict';
  var q = /[?&]ny=([01])/.exec(location.search), now = new Date();
  function inside(d) { var m = d.getMonth(), day = d.getDate(); return m === 11 && day >= 15 || m === 0 && day <= 14; }
  root.Season = {
    on: q ? q[1] === '1' : inside(now),
    over: function () { return !q && !inside(new Date()); }, // вкладку не закрывали с праздников
    year: now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1 // наступающий или только что наступивший
  };
})(window);
