/* Ёлка должна упасть. Держишь — кот лезет, отпустил — прикидывается игрушкой */
(function () {
  'use strict';
  var D = window.DevCats, INK = Cat.INK, SKIN = '#f3c9a0', HAIR = '#6b4430';
  var BALLS = ['#e4502f', '#ffd12e', '#3f82e6', '#ff5f8f', '#f7f2e8', '#8a5cd6'];
  /* чем человек укрепил ёлку: растёт с каждым падением */
  var FIX = [null, ['Привязал к батарее', 'Tied it to the radiator'], ['Обмотал низ фольгой', 'Wrapped the base in foil'], ['Прикрутил саморезом', 'Screwed it to the floor'], ['Поставил забор', 'Put up a fence'], ['Поставил всё сразу', 'Did all of the above'], ['Купил ещё одну. Упрямый', 'Bought another one. Stubborn']];
  var CALM = [['Показалось', 'Must be nothing'], ['Сквозняк', 'Just a draught'], ['Красивый шарик', 'Nice ornament'], ['Это я вешал?', 'Did I hang that?'], ['Старая ёлка, скрипит', 'Creaky old tree'], ['Кис-кис? Нет, тихо', 'Kitty? No, all quiet'], ['Странный шарик. Моргнул', 'Odd ornament. It blinked']];
  var MAD = [['А ну слезь!', 'Get down!'], ['Опять ты!', 'You again!'], ['Всё. На кухню', 'That’s it. Kitchen']];

  function p(d, f, w) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function l(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function c(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 4) + '"/>'; }

  /* ёлка: ноль внизу ствола, высота 400 */
  var TIER = [[-40, 118, -150], [-118, 98, -228], [-196, 78, -300], [-270, 56, -366]];
  function tree() {
    var s = p('M-13 0V-60H13V0z', '#8a5a34');
    TIER.forEach(function (t, i) {
      var y = t[0], w = t[1], n = 4, d = 'M0 ' + t[2] + 'L' + -w + ' ' + y, k;
      for (k = 0; k < n; k++) d += 'q' + w / n + ' ' + (i % 2 ? 17 : 21) + ' ' + 2 * w / n + ' 0';
      s += p(d + 'z', i % 2 ? '#2f8a58' : '#287a4d') + l('M' + -w * .5 + ' ' + (y - 14) + 'q' + w * .5 + ' 22 ' + w + ' 0', '#1d5c39', 4);
    });
    return s;
  }
  function star(f) { return p('M0 -30L8 -10L29 -9L12 4L18 25L0 13L-18 25L-12 4L-29 -9L-8 -10z', f || '#ffd12e'); }
  function ball(col) { return l('M0 -20v8', INK, 3) + c(0, 0, 13, col) + '<path d="M-5 -14h10v5h-10z" fill="#c9a24a" stroke="' + INK + '" stroke-width="3"/><path d="M-7 -3q2 -5 7 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'; }
  /* кот лезет: лапы двигаются отдельно, замер — становится шариком с петелькой */
  function climber(coat) {
    var q = Cat.COATS[coat], b = q.base, paw = q.kind === 'tux' || q.kind === 'tabby' ? q.belly : q.kind === 'point' ? q.dark : b;
    function foot(k) { return '<g class="tr-' + k + '"><ellipse rx="11" ry="9" fill="' + paw + '" stroke="' + INK + '" stroke-width="4"/></g>'; }
    return '<g class="tr-tail">' + l('M0 40C34 56 46 30 34 10', INK, 17) + l('M0 40C34 56 46 30 34 10', q.kind === 'point' ? q.dark : b, 9) + '</g>' + foot('c') + foot('d') +
      '<path d="M-24 8Q-30 52 0 54Q30 52 24 8Q0 -8 -24 8z" fill="' + b + '" stroke="' + INK + '" stroke-width="4.5"/><ellipse cx="0" cy="32" rx="13" ry="16" fill="' + q.belly + '"/>' + foot('a') + foot('b') +
      '<g class="tr-go" transform="translate(0 -14) scale(.5)">' + Cat.face(coat, 'half') + '</g><g class="tr-toy" transform="translate(0 -14) scale(.5)">' + Cat.face(coat, 'wide') + '<path d="M-17 -56h34v18h-34z" fill="#c9a24a" stroke="' + INK + '" stroke-width="8"/><path d="M0 -58q-16 -26 0 -34q16 8 0 34" fill="none" stroke="' + INK + '" stroke-width="7"/></g>';
  }
  /* человек со спины за компьютером; голова оборачивается */
  function man() {
    return p('M-88 -96H88V-84H-88z', '#c47f45') + p('M-70 -84V0H-58V-84zM58 -84V0H70V-84z', '#a8662f') +
      p('M-10 -110H10V-96H-10z', '#8d8770') + p('M-66 -206h132v98h-132z', '#ddd3b6') + '<path d="M-57 -197H57V-119H-57z" fill="#0000a8"/>' +
      '<text x="-50" y="-181" font-family="VGA,monospace" font-size="16" fill="#54fcfc" class="tr-pt"></text><path d="M-50 -174H50V-160H-50z" fill="none" stroke="#54fcfc" stroke-width="2.5"/><rect class="tr-pb" x="-47" y="-171" width="94" height="8" fill="#fcfc54"/><g class="tr-code" stroke-width="4" stroke-linecap="round"><path d="M-50 -150h34M-8 -150h22M-42 -139h28M-6 -139h40M-50 -128h20" stroke="#8fa8ff"/></g>' +
      '<g class="tr-arms">' + l('M-34 -52Q-62 -62 -40 -94', INK, 25) + l('M-34 -52Q-62 -62 -40 -94', '#5c6bc0', 16) + l('M34 -52Q62 -62 40 -94', INK, 25) + l('M34 -52Q62 -62 40 -94', '#5c6bc0', 16) + '</g>' +
      '<g class="tr-tea">' + l('M34 -50Q70 -60 44 -96', INK, 25) + l('M34 -50Q70 -60 44 -96', '#5c6bc0', 16) + p('M22 -118h24v24h-24zM46 -112q12 0 0 13', '#fffdf4') + '</g>' +
      '<g class="tr-head"><g class="tr-back">' + p('M-29 -86Q-34 -130 0 -132Q34 -130 29 -86Q14 -70 0 -70Q-14 -70 -29 -86z', HAIR) + l('M-4 -132q2 -12 12 -12M4 -132q8 -6 16 -4', INK, 5) + c(-31, -98, 7, SKIN) + c(31, -98, 7, SKIN) + l('M-33 -100Q-34 -142 0 -142Q34 -142 33 -100', INK, 11) + l('M-33 -100Q-34 -142 0 -142Q34 -142 33 -100', '#4c5563', 4) + p('M-42 -112h12v24h-12zM30 -112h12v24h-12z', '#e4502f') + '</g>' +
      '<g class="tr-front">' + p('M-29 -96Q-30 -130 0 -130Q30 -130 29 -96Q28 -66 0 -64Q-28 -66 -29 -96z', SKIN) + p('M-30 -100Q-36 -136 0 -136Q36 -136 30 -100Q20 -118 -8 -117Q-24 -116 -30 -100z', HAIR) + '<g fill="#fff" stroke="' + INK + '" stroke-width="3.5"><circle cx="-13" cy="-96" r="10"/><circle cx="13" cy="-96" r="10"/><path d="M-3 -97h6" fill="none"/></g><g class="tr-pup" fill="' + INK + '"><circle cx="-13" cy="-96" r="4"/><circle cx="13" cy="-96" r="4"/></g>' +
        '<g class="tr-ok">' + l('M-6 -78h12', INK, 4) + '</g><g class="tr-mad">' + l('M-24 -112l16 6M24 -112l-16 6', INK, 5) + '<ellipse cx="0" cy="-77" rx="8" ry="7" fill="#7a2433" stroke="' + INK + '" stroke-width="3.5"/></g></g></g>' +
      p('M-42 -58Q-44 -66 -34 -66H34Q44 -66 42 -58L38 -6H-38z', '#39424f') + l('M-22 -52V-16M0 -52V-16M22 -52V-16', '#56616f', 5) + p('M-6 -6H6V6H-6zM-30 6H30V14H-30z', '#39424f');
  }

  Play.add({
    id: 'tree', name: ['Ёлка должна упасть', 'The Tree Must Fall'],
    about: ['Лезь, пока человек смотрит в монитор.', 'Climb while the human watches the monitor.'],
    rules: [['Держи палец или пробел: кот лезет. Отпусти: замрёт.', 'Hold a finger or Space to climb. Let go to freeze.'], ['Обернулся, а ты шевелишься? Снимет с ёлки. На третий раз запрёт.', 'If he turns and you’re moving, you’re off. Third time, you’re locked up.'], ['Доберись до звезды, пока не кончился деплой.', 'Reach the star before his deploy is done.']],
    pose: 'hang',
    ranks: [[0, ['Котёнок в мишуре', 'Tangled kitten']], [900, ['Хулиган', 'Hooligan']], [2600, ['Стихийное бедствие', 'Act of God']], [4600, ['Причина купить искусственную', 'Why they went artificial']], [7000, ['Причина не ставить вообще', 'Why there’s no tree this year']], [10000, ['Легенда подъезда', 'Legend of the stairwell']]],
    format: function (n) { return [n.toLocaleString('ru') + ' ₽ ущерба', '$' + Math.round(n / 50).toLocaleString('en') + ' damage']; },
    cover: function () {
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0H240V150H0z" fill="#dbe7e4"/><path d="M0 78H240V150H0z" fill="#5a9a8c"/><path d="M0 118H240V150H0z" fill="#c47f45"/><path d="M0 118H240" stroke="' + INK + '" stroke-width="3"/><g transform="translate(58 126) rotate(38) scale(.31)">' + tree() + '<g transform="translate(-60 -60)">' + ball(BALLS[0]) + '</g><g transform="translate(64 -134)">' + ball(BALLS[1]) + '</g><g transform="translate(-40 -214)">' + ball(BALLS[2]) + '</g></g>' +
        '<g transform="translate(120 62) rotate(24) scale(.52)">' + climber('ginger').replace(/<g class="tr-toy"[\s\S]*$/, '') + '</g><g transform="translate(158 50) rotate(26) scale(.56)">' + star() + '</g><g transform="translate(188 106) scale(.8)">' + ball(BALLS[3]) + '</g><g transform="translate(214 110) scale(.65)">' + ball(BALLS[4]) + '</g></svg>';
    },

    start: function (api) {
      var box = api.box, still = api.reduced, coats = ['ginger', 'tabby', 'black', 'tux', 'siam', 'british'], coat = coats[api.rnd(coats.length)];
      var lvl = 0, y = 0, v = 0, lives = 3, sum = 0, fell = 0, broke = 0, prog = 0, held = false, phase = 'climb', wait = 0, foot = 0, tilt = 0, tv = 0, balls = [], seen = 0, hint = true;
      var who = 'type', left = 2.2, turn = 0, grace = 0, tick = 0, W = 0, H = 0, TX, TH, TS, MS, MX, FL;
      box.innerHTML = '<svg class="tr-svg"><g class="tr-wall"></g><g class="tr-cone"><path/></g><g class="tr-m">' + man() + '</g><g class="tr-fx"></g><g class="tr-t"><g class="tr-body"></g><g class="tr-balls"></g><g class="tr-star">' + star() + '</g></g><g class="tr-cat">' + climber(coat) + '</g><g class="tr-fly"></g></svg><p class="tr-say" role="status"></p><p class="tr-hint">' + api.L(['Держи', 'Hold']) + '</p>';
      var $ = function (s) { return box.querySelector(s); }, svg = $('.tr-svg'), T = $('.tr-t'), K = $('.tr-cat'), M = $('.tr-m'), say = $('.tr-say'), hintEl = $('.tr-hint'), feet = 'abcd'.split('').map(function (k) { return $('.tr-' + k); });
      $('.tr-body').innerHTML = tree();

      function money(n) { return api.L([n.toLocaleString('ru') + ' ₽', '$' + Math.round(n / 50)]); }
      function hud() { api.hud(api.L(['Ущерб ', 'Damage ']) + money(sum), '♥♥♥'.slice(0, lives) + '···'.slice(0, 3 - lives)); }
      function word(q, ms) { say.textContent = api.L(q); say.classList.add('on'); var n = ++seen; api.after(ms || 1300, function () { if (n === seen) say.classList.remove('on'); }); }

      function layout() {
        W = api.w(); H = api.h(); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
        FL = H - Math.max(12, H * .05); TX = W * (W > H * 1.3 ? .36 : .34); TH = Math.min(FL - 30, 460) * (H < 340 ? 1 : Math.min(1, .74 + lvl * .06)); TS = TH / 420;
        MS = Math.min(1.5, FL / 236, W * .42 / 176); MX = Math.min(W - 92 * MS, TX + Math.max(TX, 330 * MS)); if (MX < TX + 118 * TS * .5 + 60 * MS) MX = W - 86 * MS;
        $('.tr-wall').innerHTML = '<path d="M0 0H' + W + 'V' + H + 'H0z" fill="#dbe7e4"/><path d="M0 ' + FL * .62 + 'H' + W + 'V' + H + 'H0z" fill="#5a9a8c"/><path d="M0 ' + (FL - 6) + 'H' + W + 'V' + H + 'H0z" fill="#c47f45"/><path d="M0 ' + (FL - 6) + 'H' + W + '" stroke="' + INK + '" stroke-width="3"/>';
        $('.tr-wall').innerHTML += wall();
        M.setAttribute('transform', 'translate(' + MX + ' ' + FL + ') scale(' + MS + ')');
        var hx = MX - 14 * MS, hy = FL - 96 * MS; $('.tr-cone path').setAttribute('d', 'M' + hx + ' ' + hy + 'L' + (TX - 120 * TS) + ' ' + (FL - TH - 20) + 'V' + FL + 'z');
        say.style.left = Math.min(MX, W - 78) + 'px'; say.style.top = Math.max(6, FL - 252 * MS) + 'px'; hintEl.style.left = TX + 'px';
        fixes(); place();
      }
      /* окно и часы: стрелка идёт к двенадцати вместе с деплоем */
      function wall() {
        var top = FL - TH - 24, s = '', ww, x, k = Math.min(1, H / 300), cx = MX, cy;
        if (W > H * 1.3) { ww = Math.min(W * .16, H * .5); x = (TX + MX) / 2 - ww / 2 + 20; s = pane(x, H * .1, ww, H * .46); cx = Math.max(34, TX - 118 * TS - 46); cy = H * .24; }
        else { ww = W * .34; s = top > 40 ? pane(14, 26, ww, Math.max(50, Math.min(top - 14, FL * .34))) : ''; cy = Math.max(44, (FL - 212 * MS) * .42); }
        return s + '<g transform="translate(' + cx + ' ' + cy + ') scale(' + Math.min(1.15, k * 1.05) + ')">' + c(0, 0, 27, '#fffdf4', 4) + l('M0 -21v4M0 21v-4M-21 0h4M21 0h-4', INK, 3) + '<g class="tr-hr">' + l('M0 2V-11', INK, 5) + '</g><g class="tr-mn">' + l('M0 3V-18', '#e4502f', 3.5) + '</g></g>';
      }
      function pane(x, yy, w, h) {
        var s = p('M' + x + ' ' + yy + 'h' + w + 'v' + h + 'h' + -w + 'z', '#2d3a72', 5), i;
        s += '<circle cx="' + (x + w * .72) + '" cy="' + (yy + h * .26) + '" r="' + Math.min(w, h) * .1 + '" fill="#fff3c4"/><path d="M' + (x + 2) + ' ' + (yy + h - 2) + 'v' + -h * .3 + 'h' + w * .2 + 'v' + -h * .14 + 'h' + w * .22 + 'v' + h * .2 + 'h' + w * .24 + 'v' + -h * .1 + 'h' + (w * .34 - 4) + 'v' + h * .34 + 'z" fill="#1c2550"/>';
        for (i = 0; i < 9; i++) s += '<circle cx="' + (x + 6 + D.hash('sx' + i) % 97 / 97 * (w - 12)) + '" cy="' + (yy + 6 + D.hash('sy' + i) % 89 / 89 * (h - 12)) + '" r="1.8" fill="#fff"/>';
        return s + l('M' + (x + w / 2) + ' ' + yy + 'v' + h + 'M' + x + ' ' + (yy + h * .42) + 'h' + w, INK, 8) + l('M' + (x + w / 2) + ' ' + yy + 'v' + h + 'M' + x + ' ' + (yy + h * .42) + 'h' + w, '#fffdf4', 3) + p('M' + (x - 7) + ' ' + (yy + h) + 'h' + (w + 14) + 'v7h' + -(w + 14) + 'z', '#fffdf4', 4);
      }
      function fixes() {
        var n = lvl > 5 ? 5 : lvl, all = n === 5, s = '', w = 118 * TS;
        if (n === 1 || all) s += l('M' + TX + ' ' + (FL - 170 * TS) + 'L6 ' + (FL - 60 * TS), INK, 6) + l('M' + TX + ' ' + (FL - 170 * TS) + 'L6 ' + (FL - 60 * TS), '#e9e0d4', 2.5);
        if (n === 2 || all) s += p('M' + (TX - 22 * TS) + ' ' + FL + 'l' + 5 * TS + ' ' + -44 * TS + 'l' + 8 * TS + ' ' + 5 * TS + 'l' + 9 * TS + ' ' + -7 * TS + 'l' + 9 * TS + ' ' + 6 * TS + 'l' + 8 * TS + ' ' + -5 * TS + 'l' + 5 * TS + ' ' + 45 * TS + 'z', '#d5dde0', 3);
        if (n === 3 || all) s += p('M' + (TX - 34 * TS) + ' ' + (FL - 8) + 'h' + 68 * TS + 'v8h' + -68 * TS + 'z', '#8d8770', 3) + c(TX - 24 * TS, FL - 4, 2.5, '#fff', 2) + c(TX + 24 * TS, FL - 4, 2.5, '#fff', 2);
        $('.tr-fx').innerHTML = s;
        var f = $('.tr-fence'); if (f) f.remove();
        if (n === 4 || all) { var g = '', x; for (x = -w; x <= w; x += w / 4) g += p('M' + (TX + x - 5) + ' ' + FL + 'v' + -58 * TS + 'l5 -7l5 7v' + 58 * TS + 'z', '#fffdf4', 3); var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('class', 'tr-fence'); e.innerHTML = l('M' + (TX - w - 6) + ' ' + (FL - 36 * TS) + 'H' + (TX + w + 6), INK, 9) + l('M' + (TX - w - 6) + ' ' + (FL - 36 * TS) + 'H' + (TX + w + 6), '#fffdf4', 4) + g; svg.insertBefore(e, K); }
      }
      function catY() { return -34 - y * 336; }
      function place() {
        var r = tilt; T.setAttribute('transform', 'translate(' + TX + ' ' + FL + ') rotate(' + r.toFixed(2) + ') scale(' + TS + ')');
        K.setAttribute('transform', 'translate(' + TX + ' ' + FL + ') rotate(' + r.toFixed(2) + ') scale(' + TS + ') translate(' + (Math.sin(foot * .5) * 5).toFixed(1) + ' ' + catY().toFixed(1) + ') scale(1.24)');
        [[-21, 2, 0], [21, 2, 1], [-15, 46, 1], [15, 46, 0]].forEach(function (q, i) { feet[i].setAttribute('transform', 'translate(' + q[0] + ' ' + (q[1] + Math.sin(foot + q[2] * Math.PI) * 7).toFixed(1) + ')'); });
      }
      function dress() { // новые шарики: с каждой ёлкой чуть больше
        var n = 6 + Math.min(4, lvl), i, s = ''; balls = []; y = 0; v = 0; tilt = 0; tv = 0;
        for (i = 0; i < n; i++) { var h = 50 + i * (300 / n) + api.rnd(14), side = i % 2 ? 1 : -1, w = Math.max(20, (118 - h * .27) * (.5 + api.rnd() * .34)); balls.push({ h: h, x: side * w, col: BALLS[(i + lvl) % BALLS.length] }); }
        balls.forEach(function (b, k) { s += '<g data-k="' + k + '" transform="translate(' + b.x + ' ' + -b.h + ')">' + ball(b.col) + '</g>'; });
        $('.tr-balls').innerHTML = s; $('.tr-star').setAttribute('transform', 'translate(0 -388)'); $('.tr-star').style.visibility = ''; phase = 'climb'; mode();
      }

      /* осколки и шарики летят по-настоящему */
      var fly = [], F = $('.tr-fly');
      function toss(html, x, yy, vx, vy, s) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = html; F.appendChild(e); fly.push({ e: e, x: x, y: yy, vx: vx, vy: vy, r: 0, w: vx * 2.4, s: s, n: 0, t: 0 }); if (fly.length > 34) { fly.shift().e.remove(); } }
      function point(x, h) { var a = tilt * Math.PI / 180, q = x * TS, z = -h * TS; return [TX + q * Math.cos(a) - z * Math.sin(a), FL + q * Math.sin(a) + z * Math.cos(a)]; }
      function drop(k, push) { var b = balls[k]; if (!b || b.off) return; b.off = 1; var e = $('.tr-balls [data-k="' + k + '"]'); if (e) e.remove(); var q = point(b.x, b.h); toss(ball(b.col), q[0], q[1], (b.x > 0 ? 1 : -1) * (40 + Math.random() * 60) + (push || 0), -90 - Math.random() * 60, TS); broke++; sum += 50; D.sound.noise(.07, 3600, .4); D.sound.tone(1400 + Math.random() * 500, .07, { type: 'triangle', vol: .05, at: .02 }); }
      function plus(s, x, yy) { if (still) return; var e = document.createElement('b'); e.className = 'tr-plus'; e.textContent = s; e.style.left = x + 'px'; e.style.top = yy + 'px'; box.appendChild(e); api.after(900, function () { e.remove(); }); }

      function mode() { K.classList.toggle('toy', !(held && phase === 'climb')); M.dataset.s = who; hintEl.classList.toggle('on', hint && phase === 'climb'); }
      function press(on) {
        if (on === held) return; held = on; if (on) { hint = false; v = 0; if (phase === 'climb') D.sound.noise(.03, 1500, .2); } mode();
      }
      function next() { // что человек сделает дальше
        var r = api.rnd(), k = Math.min(1, lvl / 7);
        if (who === 'type') { if (r < .6 + k * .12) { who = 'warn'; left = .7 - k * .36; D.sound.tone(150, .2, { type: 'sawtooth', to: 230, vol: .05 }); } else { who = 'tea'; left = .9 + api.rnd() * .7; } }
        else if (who === 'warn') { who = 'look'; left = .8 + api.rnd() * (1.1 + k * .6); grace = .13; }
        else { if (who === 'look' && y > .04 && api.rnd() < .45) word(CALM[api.rnd(CALM.length)], 1200); who = 'type'; left = 1 - k * .25 + api.rnd() * (2.3 - k); }
        mode();
      }
      function caught() {
        lives--; phase = 'caught'; wait = 1.5; api.sfx.bad(); api.buzz([50, 40, 50]); word(MAD[Math.min(2, 2 - lives)], 1500); M.classList.add('mad'); hud(); api.cat('panic', coat); mode();
      }
      function topple() {
        phase = 'swing'; wait = 1.15; $('.tr-star').style.visibility = 'hidden'; sum += 300; hud(); var q = point(0, 388); toss(star(), q[0], q[1], -70, -170, TS); D.sound.tone(880, .09); D.sound.tone(1320, .14, { at: .09 }); api.cat('fat', coat); mode();
      }
      function crash() {
        phase = 'down'; wait = 1.7; fell++; sum += 900; prog = Math.max(0, prog - Math.max(.04, .2 - lvl * .03)); balls.forEach(function (b, k) { drop(k, -160); }); hud();
        D.sound.noise(.5, 260, .9); D.sound.noise(.3, 2400, .5); api.buzz([90, 50, 40]); if (!still) { box.classList.remove('quake'); void box.offsetWidth; box.classList.add('quake'); }
        who = 'look'; M.classList.add('mad'); word(fell === 1 ? ['Да что ж такое!', 'Oh, come on!'] : fell === 2 ? ['Деплой! Розетка!', 'The deploy! The socket!'] : ['…', '…'], 1600); plus('+' + money(900), TX, FL * .5);
      }
      function done(win) {
        var n = fell, t = ['ёлку', 'ёлки', 'ёлок'];
        function ru(k, a) { var z = k % 10, x = k % 100; return z === 1 && x !== 11 ? a[0] : z > 1 && z < 5 && (x < 12 || x > 14) ? a[1] : a[2]; }
        var A = n ? 'Уронил ' + n + ' ' + ru(n, t) : 'Ёлка устояла', E = n ? 'You brought down ' + n + (n === 1 ? ' tree' : ' trees') : 'The tree is still up';
        api.end({
          score: sum, title: [A, E], pose: n > 2 ? 'fat' : win ? 'butt' : 'cone', coat: coat,
          text: win ? ['Деплой прошёл, человек обернулся и всё увидел. Виноватым назначили пылесос.', 'The deploy went through, he turned round and saw it all. The vacuum cleaner took the blame.'] : ['Третий раз не простил. Праздник встречаешь на кухне, рядом с холодильником.', 'Third strike. You’re seeing the New Year in from the kitchen, next to the fridge.'],
          rows: [[['Ёлок на полу', 'Trees down'], n], [['Разбито шариков', 'Baubles broken'], broke], [['Поймали', 'Caught'], [3 - lives + ' ' + ru(3 - lives, ['раз', 'раза', 'раз']), 3 - lives + (lives === 2 ? ' time' : ' times')]]],
          share: [(n ? 'Уронил ' + n + ' ' + ru(n, t) + ' и разбил ' + broke + ' ' + ru(broke, ['шарик', 'шарика', 'шариков']) : 'Разбил ' + broke + ' ' + ru(broke, ['шарик', 'шарика', 'шариков'])) + '. Ущерб ' + sum.toLocaleString('ru') + ' ₽, ни о чём не жалею', (n ? 'Brought down ' + n + (n === 1 ? ' tree' : ' trees') + ' and broke ' : 'Broke ') + broke + (broke === 1 ? ' bauble' : ' baubles') + '. $' + Math.round(sum / 50) + ' of damage, no regrets']
        });
      }

      api.onSize(layout); dress(); layout(); hud();
      api.loop(function (dt) {
        if (phase === 'climb') {
          if (!hint) prog += dt / 40;
          if (held) {
            v = Math.min(1, v + dt * 1.5); y += dt * (.06 + .13 * v) * (1 - Math.min(.25, lvl * .035)); foot += dt * (9 + 9 * v); tv += (Math.random() - .5) * 9 * dt * 60 * .3;
            balls.forEach(function (b, k) { if (!b.off && b.h < -catY() + 6) { drop(k); hud(); if (who === 'type') left -= .22; } });
            if (y >= 1) topple();
          }
          tilt += tv * dt; tv += (-tilt * 60 - tv * 5) * dt;
          if (!hint && phase === 'climb') {
            left -= dt; if (left <= 0) next();
            if (who === 'look' && held) { grace -= dt; if (grace <= 0) caught(); } else if (who === 'look') grace = Math.max(grace, .06);
            if (who === 'type' && (tick -= dt) < 0) { tick = .07 + Math.random() * .13; D.sound.noise(.018, 2300 + Math.random() * 900, .12); }
          }
          if (prog >= 1 && phase === 'climb') { phase = 'end'; wait = 1.3; who = 'look'; M.classList.add('mad'); word(['Прод обновил. А это что?!', 'Deployed. Wait, what?!'], 1400); mode(); }
        } else {
          wait -= dt;
          if (phase === 'caught') { y = Math.max(0, y - dt * 1.4); if (wait <= 0) { if (!lives) return done(false); M.classList.remove('mad'); phase = 'climb'; who = 'type'; left = 1.6; api.cat('hang', coat); mode(); } }
          else if (phase === 'swing') { tilt = Math.sin((1.15 - wait) * 9) * (1.15 - wait) * 11; foot += dt * 14; if (wait <= 0) { phase = 'drop'; tv = -40; } }
          else if (phase === 'drop') { tv -= 420 * dt; tilt += tv * dt; if (tilt <= -84) { tilt = -84; crash(); } }
          else if (phase === 'down') { tilt = -84 + Math.max(0, Math.sin((1.7 - wait) * 12)) * wait * 3; if (wait <= 0) { lvl++; M.classList.remove('mad'); who = 'type'; left = 1.9; dress(); layout(); word(FIX[Math.min(lvl, FIX.length - 1)], 1900); api.cat('hang', coat); } }
          else if (phase === 'end' && wait <= 0) return done(true);
        }
        fly = fly.filter(function (f) {
          f.t += dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.w * dt; var g = FL - 13 * f.s;
          if (f.y > g) { f.y = g; if (f.vy > 60) { f.vy *= -.42; D.sound.noise(.03, 2600, .12); } else f.vy = 0; f.vx *= .8; f.w = f.vx / (13 * f.s) * 57; }
          if (f.x < 10 || f.x > W - 10) { f.vx *= -.6; f.x = Math.max(10, Math.min(W - 10, f.x)); }
          f.e.setAttribute('transform', 'translate(' + f.x.toFixed(1) + ' ' + f.y.toFixed(1) + ') rotate(' + f.r.toFixed(0) + ') scale(' + f.s + ')'); if (f.t > 4) { f.e.style.opacity = Math.max(0, 5 - f.t); } if (f.t > 5) { f.e.remove(); return false; } return true;
        });
        // поворот головы и полоса деплоя
        turn += ((who === 'look' ? 1 : who === 'warn' ? .34 : 0) - turn) * Math.min(1, dt * 16);
        var z = turn < .5 ? 1 - turn * 2 : turn * 2 - 1; M.querySelector('.tr-head').setAttribute('transform', 'translate(' + (-turn * 5).toFixed(1) + ' 0) scale(' + Math.max(.08, z).toFixed(3) + ' 1)'); M.classList.toggle('front', turn >= .5);
        $('.tr-pb').setAttribute('width', (94 * Math.min(1, prog)).toFixed(1)); $('.tr-hr').setAttribute('transform', 'rotate(' + (-6 + 6 * Math.min(1, prog)).toFixed(1) + ')'); $('.tr-mn').setAttribute('transform', 'rotate(' + (-72 + 72 * Math.min(1, prog)).toFixed(1) + ')'); $('.tr-pt').textContent = 'DEPLOY ' + Math.min(100, Math.floor(prog * 100)) + '%';
        place();
      });

      box.addEventListener('pointerdown', function (e) { e.preventDefault(); if (box.setPointerCapture) try { box.setPointerCapture(e.pointerId); } catch (x) {} press(true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { box.addEventListener(n, function () { press(false); }); });
      box.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      function keyup(e) { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') press(false); }
      document.addEventListener('keyup', keyup);
      return {
        stop: function () { document.removeEventListener('keyup', keyup); }, pause: function () { press(false); },
        key: function (e) { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { press(true); return true; } return false; },
        lang: function () { hud(); hintEl.textContent = api.L(['Держи', 'Hold']); }
      };
    }
  });
})();
