/* Картинки для пересылки: открытка с котом и ветеринарный паспорт.
   Этот же код рисует превью для ссылок (tools/build-share.js). */
(function (root) {
  'use strict';
  var INK = '#211b28', BLUE = '#0000a8', AQUA = '#54fcfc', YEL = '#fcfc54';

  function fonts() {
    if (!document.fonts) return Promise.resolve();
    return Promise.all(['32px VGA', '700 32px PTN', '400 32px PTN', '32px Hand'].map(function (f) {
      return document.fonts.load(f, 'Аa№').catch(function () {});
    }));
  }
  /* шрифт сайта внутрь картинки не попадает, а запасной шире: табличка «Не открывать» вылезла бы за коробку. Меряем обоими и сжимаем надпись на разницу */
  function sized(svg) {
    var g = canvas(1, 1).getContext('2d');
    return svg.replace(/<text x="([\d.-]+)"[^>]*font-size="([\d.]+)"[^>]*>([^<]+)<\/text>/g, function (m, x, px, s) {
      function w(font) { g.font = '700 ' + px + 'px ' + font; return g.measureText(s.replace(/&#(\d+);/g, function (e, n) { return String.fromCharCode(n); })).width; }
      var k = w('PTN') / w("'PT Sans Narrow','Arial Narrow',sans-serif"); return k < .98 ? '<g transform="translate(' + x + ' 0) scale(' + k.toFixed(3) + ' 1) translate(-' + x + ' 0)">' + m + '</g>' : m;
    });
  }
  function catImage(pose, coat, prop, acc) {
    return new Promise(function (ok, no) {
      var i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = no;
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sized(Cat.svg(pose, coat, prop, acc)));
    });
  }
  function rr(g, x, y, w, h, r, fill, lw) {
    g.beginPath(); g.roundRect(x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
  }
  function wrap(g, text, max) {
    var out = [], cur = '';
    text.split(' ').forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (cur && g.measureText(t).width > max) { out.push(cur); cur = w; } else cur = t;
      while (g.measureText(cur).width > max && cur.length > 1) {
        var n = cur.length; while (g.measureText(cur.slice(0, n)).width > max) n--;
        out.push(cur.slice(0, n)); cur = cur.slice(n);
      }
    });
    if (cur) out.push(cur);
    return out;
  }
  function fitText(g, text, font, sizes, w, h, lh) {
    for (var i = 0; i < sizes.length; i++) {
      g.font = font.replace('$', sizes[i]);
      var l = wrap(g, text, w);
      if (l.length * sizes[i] * lh <= h || i === sizes.length - 1) return { lines: l, size: sizes[i] };
    }
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function blob(c) { return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error('toBlob')); }, 'image/png'); }); }

  /* 1200×630: кот на мониторе и фраза на экране */
  function scene(o) {
    return Promise.all([fonts(), catImage(o.pose, o.coat, o.prop, o.acc)]).then(function (r) {
      var W = 1200, H = 630, c = canvas(W, H), g = c.getContext('2d'), base = 292;
      g.fillStyle = '#dbe7e4'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#5a9a8c'; g.fillRect(0, 250, W, H);
      g.fillStyle = '#3d7367'; g.fillRect(0, 250, W, 8);
      rr(g, 130, base - 8, 940, 60, [18, 18, 0, 0], '#b5a981', 6);
      rr(g, 80, base + 28, 1040, 400, [26, 26, 0, 0], '#ddd3b6', 6);
      rr(g, 116, base + 58, 968, 400, [26, 26, 0, 0], BLUE, 6);
      g.strokeStyle = AQUA; g.lineWidth = 3;
      g.strokeRect(138, base + 82, 924, 400); g.strokeRect(145, base + 89, 910, 400);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      var f = fitText(g, o.text, '$px VGA', [64, 48, 32], 850, 170, 1.1), lh = f.size * 1.1, y = 480 - (f.lines.length - 1) * lh / 2;
      g.fillStyle = '#fff';
      f.lines.forEach(function (l, i) { g.fillText(l, W / 2, y + i * lh); });
      g.fillStyle = AQUA; g.font = '32px VGA'; g.fillText('devcats.netlify.app', W / 2, 602);
      var s = 1.06; // 480 единиц кота → ширина на открытке
      g.drawImage(r[1], W / 2 - 300 * s, base - 270 * s + 4, 600 * s, 420 * s);
      return c;
    });
  }

  /* Фото и подпись под ним. credit обязателен по лицензии */
  function photo(img, text, credit) {
    return fonts().then(function () {
      var W = 1080, P = 810, g = canvas(W, 10).getContext('2d'), f = fitText(g, text, '$px VGA', [64, 48], W - 110, 300, 1.12), lh = f.size * 1.12, H = P + 44 + f.lines.length * lh + 118;
      var c = canvas(W, Math.round(H)); g = c.getContext('2d');
      g.drawImage(img, 0, 0, W, P);
      g.fillStyle = BLUE; g.fillRect(0, P, W, H - P); g.fillStyle = INK; g.fillRect(0, P, W, 8);
      g.strokeStyle = AQUA; g.lineWidth = 3; g.strokeRect(16, P + 24, W - 32, H - P - 40); g.strokeRect(23, P + 31, W - 46, H - P - 54);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = YEL; g.font = f.size + 'px VGA';
      f.lines.forEach(function (l, i) { g.fillText(l, W / 2, P + 48 + lh * (i + .5)); });
      g.fillStyle = AQUA; g.font = '32px VGA'; g.fillText('devcats.netlify.app', W / 2, H - 78);
      g.fillStyle = '#9fb4f0'; g.font = '16px VGA'; g.fillText(credit, W / 2, H - 46);
      return c;
    });
  }

  function stamp(g, x, y, r, text, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = .82; g.strokeStyle = g.fillStyle = col;
    g.lineWidth = 8; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r - 14, 0, 7); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    var f = fitText(g, text, '700 $px PTN', [46, 40, 34, 30], r * 1.5, r * .95, .95);
    f.lines.forEach(function (l, i) { g.fillText(l, 0, 20 + (i - (f.lines.length - 1) / 2) * f.size * .98); });
    g.translate(0, -r * .56); g.beginPath(); g.ellipse(0, 9, 13, 10, 0, 0, 7); g.fill();
    [[-15, -5], [-5, -13], [6, -13], [16, -5]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 5.5, 0, 7); g.fill(); });
    g.restore();
  }

  /* виза: штамп за сданный тест, цвет по уровню */
  var VISA = ['#4d7a34', '#2a4fb5', '#8a3a9c', '#c22f2f'];
  function visa(g, x, y, w, mark, level, name, rot) {
    g.save(); g.translate(x + w / 2, y + 39); g.rotate(rot); g.globalAlpha = .85; g.strokeStyle = g.fillStyle = VISA[level];
    g.lineWidth = 5; g.strokeRect(-w / 2, -39, w, 78); g.lineWidth = 2; g.strokeRect(-w / 2 + 7, -32, w - 14, 64);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px PTN'; g.fillText(mark, 0, -9); g.font = '24px PTN'; g.fillText(name, 0, 19); g.restore();
  }

  /* o: {ui, name, pose, coat, breed, note, rows:[[подпись, значение]], marks, ok, no, visas:[[метка, уровень, имя уровня]]} */
  function passport(target, o) {
    return Promise.all([fonts(), catImage(o.pose, o.coat, '', o.acc)]).then(function (r) {
      var V = (o.visas || []).slice(0, 10), W = 1000, H = 1320 + (V.length ? 74 + Math.ceil(V.length / 5) * 98 : 0), g = target.getContext('2d'), i, u = o.ui;
      target.width = W; target.height = H;
      g.fillStyle = '#e3efe6'; g.fillRect(0, 0, W, H);
      // защитная сетка, как в настоящих документах
      g.lineWidth = 1.6; g.strokeStyle = '#a9cdb8';
      for (i = 0; i < H / 28; i++) {
        g.beginPath();
        for (var x = 0; x <= W; x += 10) { var yy = i * 30 + Math.sin(x / 46 + i * .55) * 16 + Math.sin(x / 19 - i * .3) * 5; x ? g.lineTo(x, yy) : g.moveTo(x, yy); }
        g.stroke();
      }
      g.fillStyle = '#7b2433'; g.fillRect(0, 0, W, 128);
      g.fillStyle = '#f3d9a0'; g.textBaseline = 'middle'; g.textAlign = 'left';
      g.font = '700 58px PTN'; g.fillText(u.pass, 50, 52); g.font = '32px PTN'; g.fillText(u.passSub, 52, 98);
      g.textAlign = 'right'; g.font = '32px VGA'; g.fillText('№ ' + o.no, W - 50, o.duty ? 48 : 64);
      if (o.duty) { g.font = '30px PTN'; g.fillText(o.duty, W - 50, 94); }

      // фотокарточка
      rr(g, 50, 172, 400, 430, 0, '#8fc3ce', 6);
      g.save(); g.beginPath(); g.rect(53, 175, 394, 424); g.clip();
      g.fillStyle = '#ddd3b6'; g.fillRect(50, 520, 400, 90); g.fillStyle = INK; g.fillRect(50, 517, 400, 5);
      var s = ['judge', 'stare', 'senior', 'cone', 'hide', 'butt', 'laptop'].indexOf(o.pose) >= 0 ? 1.32 : .86; g.drawImage(r[1], 250 - 300 * s, 521 - 270 * s, 600 * s, 420 * s);
      g.restore();

      function field(label, val, x, y, w, sizes, lines) {
        g.textAlign = 'left'; g.fillStyle = '#4b5a52'; g.font = '30px PTN'; g.fillText(label, x, y);
        g.strokeStyle = '#4b5a52'; g.lineWidth = 2;
        for (var n = 0; n < (lines || 1); n++) { g.beginPath(); g.moveTo(x, y + 78 + n * 56); g.lineTo(x + w, y + 78 + n * 56); g.stroke(); }
        g.fillStyle = '#1d3aa0';
        var f = fitText(g, val, '$px Hand', sizes || [50, 42, 34, 28], w, 56 * (lines || 1), 1);
        f.lines.slice(0, lines || 1).forEach(function (l, k) { g.fillText(l, x + 4, y + 52 + k * 56); });
      }
      field(u.pName, o.name || u.noname, 490, 190, 460);
      field(u.pBreed, o.breed, 490, 316, 460, [50, 42, 34], 1);
      // счёт или таблица
      if (o.score != null) {
        g.fillStyle = '#4b5a52'; g.font = '30px PTN'; g.fillText(u.pScore, 490, 442);
        g.fillStyle = '#7b2433'; g.font = '700 150px PTN'; g.fillText(o.score, 484, 536);
        var sw = g.measureText(o.score).width; g.fillStyle = INK; g.font = '700 46px PTN'; g.fillText(u.of + ' 50', 484 + sw + 16, 570);
      } else {
        o.rows.forEach(function (q, k) {
          var y = 440 + k * 46; g.textAlign = 'left'; g.fillStyle = '#4b5a52'; g.font = '30px PTN'; g.fillText(q[0], 490, y);
          g.textAlign = 'right'; g.fillStyle = '#7b2433'; g.font = '700 38px PTN'; g.fillText(q[1], 950, y);
        });
      }
      field(u.pMarks, o.marks || u.marksNone, 50, 650, 900, [40, 34, 30], 3);
      field(u.pConcl, o.note, 50, 868, 900, [40, 36, 32], 3);
      field(u.pVac, o.ok ? u.vac : u.vacNo, 50, 1086, 520, [40, 34, 30]);
      stamp(g, 810, 1112, 118, o.ok ? u.stamp : u.stampNo, o.ok ? '#2a4fb5' : '#c22f2f', -.2);
      if (V.length) {
        g.textAlign = 'left'; g.fillStyle = '#4b5a52'; g.font = '30px PTN'; g.fillText(u.pVisas, 50, 1262);
        V.forEach(function (v, k) { visa(g, 50 + k % 5 * 182, 1290 + Math.floor(k / 5) * 98, 170, v[0], v[1], v[2], ((k * 7 + 3) % 5 - 2) * .022); });
      }
      g.fillStyle = '#7b2433'; g.fillRect(0, H - 74, W, 74);
      g.fillStyle = '#f3d9a0'; g.textAlign = 'center'; g.font = '32px VGA'; g.fillText('devcats.netlify.app', W / 2, H - 36);
      return target;
    });
  }

  root.Card = { scene: scene, photo: photo, passport: passport, blob: blob };
})(window);
