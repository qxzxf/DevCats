/* Карьерная лестница. Два одинаковых кота сливаются в кота на грейд выше; легаси мешает */
(function () {
  'use strict';
  var D = window.DevCats, INK = Cat.INK, N = 4, TOP = 11, OLD = -1;
  /* имя, «дорос до…», что случилось, окрас, глаза, вещь, цвет плитки, поза большого кота */
  var G = [null,
    [['Стажёр', 'Intern'], ['Дальше стажёра не пошло', 'Never got past intern'], null, 'ginger', 'wide', '', '#cfe3dd', 'kittens'],
    [['Джун', 'Junior'], ['Дорос до джуна', 'Made it to junior'], ['Джун. Спрашивает, где документация', 'Junior. Asks where the docs are'], 'tabby', 'open', 'bell', '#f2d06b', 'stare'],
    [['Мидл', 'Mid'], ['Дорос до мидла', 'Made it to mid'], ['Мидл. Знает, что документации нет', 'Mid. Knows there are no docs'], 'british', 'half', 'phones', '#f0a24a', 'laptop'],
    [['Сеньор', 'Senior'], ['Дорос до сеньора', 'Made it to senior'], ['Сеньор. Он и есть документация', 'Senior. He is the docs'], 'tux', 'half', 'glasses', '#e4705a', 'senior'],
    [['Тимлид', 'Team lead'], ['Дорос до тимлида', 'Made it to team lead'], ['Тимлид. Код видел в прошлом году', 'Team lead. Last saw code a year ago'], 'siam', 'squint', 'scarf', '#d98aa6', 'judge'],
    [['Архитектор', 'Architect'], ['Дорос до архитектора', 'Made it to architect'], ['Архитектор. Рисует квадратики', 'Architect. Draws boxes'], 'white', 'closed', 'glasses', '#a98be0', 'box'],
    [['Техдир', 'CTO'], ['Дорос до техдира', 'Made it to CTO'], ['Техдир. Согласовывает квадратики', 'CTO. Approves the boxes'], 'black', 'angry', 'bow', '#6fa3e8', 'fat'],
    [['Фаундер', 'Founder'], ['Дорос до фаундера', 'Made it to founder'], ['Фаундер. Ищет стажёров', 'Founder. Looking for interns'], 'calico', 'happy', 'crown', '#59c295', 'long'],
    [['Выгорел', 'Burned out'], ['Дорос до выгорания', 'Made it to burnout'], ['Выгорел. Смотрит в стену', 'Burned out. Stares at the wall'], 'sphynx', 'dizzy', '', '#b0a99a', 'liquid'],
    [['Пасёт коз', 'Goat farmer'], ['Уехал пасти коз', 'Left tech to raise goats'], ['Пасёт коз. Козы ревью не просят', 'Raises goats. Goats never ask for a review'], 'tabby', 'closed', 'scarf', '#8fc866', 'sleep'],
    [['Просто кот', 'Just a cat'], ['Стал просто котом', 'Became just a cat'], ['Просто кот. Спит шестнадцать часов', 'Just a cat. Sleeps sixteen hours a day'], 'ginger', 'happy', 'crown', '#ffd12e', 'belly']
  ];
  var LEG = [['Легаси', 'Legacy'], ['Легаси. Слей кого-нибудь рядом, и оно исчезнет', 'Legacy. Merge anyone next to it and it’s gone']];

  function face(g) { return '<svg viewBox="-80 -88 160 146" aria-hidden="true">' + Cat.face(G[g][3], G[g][4], G[g][5]) + '</svg>'; }
  function relic() {
    var s = '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
    return '<svg viewBox="-80 -88 160 146" aria-hidden="true"><path fill="#a59f86" d="M-46 -66H46V14H-46z' + s + '/><path fill="#1d3b2a" d="M-34 -54H34V0H-34z' + s + '/><path fill="#8d8770" d="M-58 14H58V46H-58z' + s + '/><path fill="none" d="M20 30h24M-44 30h8' + s + '/><path fill="none" d="M-24 -40h26M-24 -28h38M-24 -16h16" stroke="#54fc54" stroke-width="5"/>' +
      '<path fill="none" d="M46 -66L10 -30M46 -66L22 -66M46 -66V-34M34 -66Q32 -54 46 -52M26 -46Q34 -40 46 -42" stroke="#f7f2e8" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function name(g) { return D.L(g === OLD ? LEG[0] : G[g][0]); }

  Play.add({
    id: 'merge', name: ['Карьерная лестница', 'Career Ladder'],
    about: ['Слей двух джунов и получи одного мидла.', 'Merge two juniors, get one mid.'],
    rules: [['{Смахни|Жми стрелки}: все коты едут в одну сторону.', '{Swipe|Use the arrows}: every cat slides one way.'], ['Два одинаковых столкнулись, вышел один, но грейдом выше.', 'Two of a kind collide and become one, a grade up.'], ['Легаси не сливается. Слей котов рядом с ним, и оно исчезнет.', 'Legacy never merges. Merge cats next to it to clear it.']],
    pose: 'kittens',
    format: function (n) { return [n.toLocaleString('ru') + ' ' + D.plural(n, ['очко', 'очка', 'очков']), n.toLocaleString('en') + (n === 1 ? ' point' : ' points')]; },
    cover: function () {
      function tile(x, y, g, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M-27 -29h54q5 0 5 5v48q0 5 -5 5h-54q-5 0 -5 -5v-48q0 -5 5 -5z" fill="' + G[g][6] + '" stroke="' + INK + '" stroke-width="4"/><g transform="translate(0 4) scale(.34)">' + Cat.face(G[g][3], G[g][4], G[g][5]) + '</g></g>'; }
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0H240V150H0z" fill="#5a9a8c"/><path d="M12 150V112H74V84H138V56H240V150z" fill="#c47f45" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M12 112H74M74 84H138M138 56H240" stroke="#e9b06a" stroke-width="4" transform="translate(3 5)"/>' +
        tile(38, 82, 2) + tile(105, 54, 3) + '<path d="M58 60q10 -16 22 -14l-6 -7m6 7l-9 5M124 32q10 -14 22 -12l-6 -7m6 7l-9 5" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(192 32)">' + '<path d="M-37 -34h74v58h-74z" fill="#ffd12e" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><g transform="translate(0 2) scale(.42)">' + Cat.face(G[8][3], G[8][4], G[8][5]) + '</g></g></svg>';
    },

    start: function (api) {
      var box = api.box, mem = D.mem.play.merge = D.mem.play.merge || {}, B, score, moves, cleared, best, undo, hist, busy = false, over = false, seq = 0;
      box.innerHTML = '<div class="mg-side"><ol class="mg-lad"></ol><p class="mg-say" role="status"></p></div><div class="mg-b" role="img"><div class="mg-bg">' + new Array(17).join('<i></i>') + '</div><div class="mg-t"></div><p class="mg-hint"></p></div>';
      var $ = function (s) { return box.querySelector(s); }, bd = $('.mg-b'), T = $('.mg-t'), say = $('.mg-say'), lad = $('.mg-lad'), hint = $('.mg-hint');

      function cell(i) { return [i % N, Math.floor(i / N)]; }
      function make(i, g, how) {
        var e = document.createElement('div'); e.className = 'mg-c' + (how ? ' ' + how : '');
        e.innerHTML = '<div style="background:' + (g === OLD ? '#6d6a5c' : G[g][6]) + '"' + (g === OLD ? ' class="old"' : '') + '>' + (g === OLD ? relic() : face(g)) + '<b>' + api.esc(name(g)) + '</b></div>';
        T.appendChild(e); var t = { g: g, e: e, k: ++seq }; put(t, i); return t;
      }
      function put(t, i) { var c = cell(i); t.e.style.transform = 'translate(' + c[0] * 100 + '%,' + c[1] * 100 + '%)'; }
      function free() { var r = []; B.forEach(function (t, i) { if (!t) r.push(i); }); return r; }
      function spawn(g) { var f = free(); if (!f.length) return; var i = f[api.rnd(f.length)]; B[i] = make(i, g || (api.rnd() < .9 ? 1 : 2), 'new'); }
      function dump() { return { b: B.map(function (t) { return t ? t.g : 0; }), s: score, m: moves, c: cleared, t: best }; }
      function keep() { mem.run = over ? null : { st: dump(), u: undo, h: hist.slice(-3) }; D.save(); }
      function draw(st) { T.innerHTML = ''; B = st.b.map(function (g, i) { return g ? make(i, g) : null; }); score = st.s; moves = st.m; cleared = st.c; best = st.t; hud(); ladder(); }
      function fresh() { T.innerHTML = ''; B = new Array(N * N).fill(null); score = moves = cleared = 0; best = 1; undo = 3; hist = []; spawn(1); spawn(1); hud(); ladder(); }

      function hud() {
        api.hud(api.L(['Счёт ', 'Score ']) + score.toLocaleString(D.lang()), api.L(['Ходов ', 'Moves ']) + moves);
        api.bar([['Z', 'revert ×' + undo, back]]);
        bd.setAttribute('aria-label', api.L(['Поле четыре на четыре. Лучший кот: ', 'Four by four board. Best cat: ']) + name(best));
      }
      function ladder() {
        var from = Math.max(1, Math.min(best - 2, TOP - 4)), h = '';
        for (var g = 1; g <= TOP; g++) h += '<li class="' + (g > best ? 'lock' : g === best ? 'now' : '') + (g < from || g > from + 4 ? ' far' : '') + '"><span style="background:' + (g > best + 1 ? '' : G[g][6]) + '">' + (g > best + 1 ? '?' : face(g)) + '</span><b>' + (g > best + 1 ? '…' : api.esc(name(g))) + '</b></li>';
        lad.innerHTML = h; var n = lad.querySelector('.now'); if (n) lad.scrollTop = n.offsetTop - lad.clientHeight / 2 + 20;
      }
      function tell(q) { say.textContent = api.L(q); say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); }

      function stuck() {
        if (free().length) return false;
        for (var i = 0; i < 16; i++) { var c = cell(i), g = B[i].g; if (g === OLD) continue; if (c[0] < 3 && B[i + 1].g === g || c[1] < 3 && B[i + N].g === g) return false; }
        return true;
      }
      function move(dir) {
        if (over || busy) return; hint.classList.remove('on');
        var dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0, was = dump(), out = new Array(16).fill(null), moved = false, gain = 0, up = 0, joins = [], gone = [];
        for (var line = 0; line < N; line++) {
          var at = 0, last = null;
          for (var k = 0; k < N; k++) {
            var i = dx ? line * N + (dx < 0 ? k : N - 1 - k) : (dy < 0 ? k : N - 1 - k) * N + line, t = B[i]; if (!t) continue;
            var to = function (a) { return dx ? line * N + (dx < 0 ? a : N - 1 - a) : (dy < 0 ? a : N - 1 - a) * N + line; };
            if (last && last.g === t.g && t.g !== OLD && !last.done) { // слияние
              var j = to(at - 1); put(t, j); gone.push(t, last); joins.push({ i: j, g: t.g + 1 }); last.done = true; gain += Math.pow(2, t.g + 1); up = Math.max(up, t.g + 1); moved = true; out[j] = { g: t.g + 1, wait: 1, done: true }; last = out[j];
            } else { var q = to(at); if (q !== i) { put(t, q); moved = true; } out[q] = t; t.done = false; last = t; at++; }
          }
        }
        if (!moved) { bd.classList.remove('no'); void bd.offsetWidth; bd.classList.add('no'); D.sound.noise(.03, 300, .3); return; }
        hist.push(was); if (hist.length > 3) hist.shift();
        B = out; score += gain; moves++; busy = true;
        // легаси рядом со слиянием разбирают
        var dust = []; joins.forEach(function (q) { var c = cell(q.i); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { var x = c[0] + d[0], y = c[1] + d[1], i = y * N + x; if (x >= 0 && y >= 0 && x < N && y < N && B[i] && B[i].g === OLD) { dust.push(B[i]); B[i] = null; cleared++; } }); });
        if (joins.length) { D.sound.tone(260 * Math.pow(1.122, up), .09, { type: 'triangle', vol: .12, at: .07 }); if (up > 4) D.sound.tone(390 * Math.pow(1.122, up), .12, { type: 'triangle', vol: .09, at: .13 }); if (up > 3) api.buzz(12); } else api.sfx.move();
        api.after(api.reduced ? 10 : 105, function () {
          busy = false; gone.forEach(function (t) { t.e.remove(); });
          joins.forEach(function (q) { B[q.i] = make(q.i, q.g, 'pop'); });
          dust.forEach(function (t) { t.e.classList.add('dust'); api.after(260, function () { t.e.remove(); }); }); if (dust.length) { D.sound.noise(.12, 900, .5); score += 40 * dust.length; }
          var legs = B.filter(function (t) { return t && t.g === OLD; }).length;
          if (moves % 22 === 0 && legs < 2 && free().length > 2) { spawn(OLD); if (!mem.leg) { mem.leg = 1; tell(LEG[1]); } } else spawn();
          if (up > best) { best = up; tell(G[up][2]); api.cat(G[up][7], G[up][3]); ladder(); if (up > 4) api.sfx.good(); }
          hud();
          if (best >= TOP) { over = true; score += 10000; api.after(1300, done); } else if (stuck()) wall();
          keep();
        });
      }
      /* ходов нет. Пока откаты целы, это ещё не конец */
      function wall() {
        bd.classList.add('dead'); if (!undo || !hist.length) { over = true; api.after(1100, done); return; }
        var w = document.createElement('div'); w.className = 'mg-wall';
        w.innerHTML = '<p>' + api.L(['Ходов нет', 'No moves left']) + '</p><button type="button" class="dos go">' + api.L(['Откатить ход, осталось ' + undo, 'Revert a move, ' + undo + ' left']) + '</button><button type="button" class="dos">' + api.L(['Закончить', 'Call it a day']) + '</button>';
        w.children[1].addEventListener('click', back); w.children[2].addEventListener('click', function () { if (over) return; over = true; w.remove(); done(); });
        api.after(api.reduced ? 0 : 500, function () { if (!bd.classList.contains('dead')) return; bd.appendChild(w); w.children[1].focus({ preventScroll: true }); });
      }
      function back() {
        if (over || busy) return; if (!undo || !hist.length) { tell(undo ? ['Откатывать нечего', 'Nothing to revert'] : ['Откаты кончились. Дальше только вперёд', 'Out of reverts. Forward only']); D.sound.tone(180, .08); return; }
        var w = bd.querySelector('.mg-wall'); if (w) w.remove(); bd.classList.remove('dead');
        undo--; draw(hist.pop()); D.sound.tone(520, .07, { to: 300 }); tell(['Откатили. В проде никто не заметил', 'Reverted. Nobody noticed']); keep();
      }
      function done() {
        var win = best >= TOP, g = best; mem.run = null;
        api.end({
          score: score, title: win ? ['Просто кот. Выше некуда', 'Just a cat. There’s nothing above that'] : G[g][1], pose: win ? 'belly' : G[g][7], coat: G[g][3],
          text: win ? ['От стажёра до кота, который спит шестнадцать часов. Карьера удалась.', 'From intern to a cat who sleeps sixteen hours a day. A career well spent.'] : ['Поле забито, одинаковых рядом нет, сливать некого. Следующим был бы ' + { 2: 'джун', 3: 'мидл', 4: 'сеньор', 5: 'тимлид', 6: 'архитектор', 7: 'техдир', 8: 'фаундер', 9: 'тот, кто выгорел', 10: 'пастух коз', 11: 'просто кот' }[g + 1] + '.', 'The board is full and nobody matches. Next up would have been: ' + G[g + 1][0][1].toLowerCase().replace('cto', 'CTO') + '.'],
          rows: [[['Лучший кот', 'Best cat'], G[g][0]], [['Ходов', 'Moves'], moves], [['Разобрано легаси', 'Legacy cleared'], cleared]],
          share: [G[g][1][0] + ' за ' + moves + ' ' + D.plural(moves, ['ход', 'хода', 'ходов']) + ', очков: ' + score.toLocaleString('ru'), G[g][1][1] + ' in ' + moves + ' moves, ' + score.toLocaleString('en') + ' points']
        });
      }

      function layout() {
        var w = api.w(), h = api.h(), wide = w > h * 1.25, s = Math.floor(wide ? Math.min(h - 12, w * .62) : Math.min(w - 8, h - 74)); box.classList.toggle('wide', wide);
        bd.style.width = bd.style.height = s + 'px'; box.style.setProperty('--c', s / 4 + 'px'); box.classList.toggle('mini', s < 230); ladder();
      }
      var r = mem.run; if (r && r.st && r.st.b && r.st.b.length === 16) { undo = r.u; hist = r.h || []; draw(r.st); } else { fresh(); hint.classList.add('on'); }
      hint.textContent = api.L(['Смахни в любую сторону', 'Swipe any way']); if (matchMedia('(hover:hover)').matches) hint.textContent = api.L(['Стрелки или h j k l', 'Arrow keys or h j k l']);
      api.onSize(layout); layout(); if (stuck()) wall();
      api.loop(function () {}); api.swipe(box, function (d) { if (!lock) { lock = true; move(d); } }, 24); var lock = false;
      box.addEventListener('pointerdown', function () { lock = false; });
      var KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', h: 'left', l: 'right', k: 'up', j: 'down', a: 'left', d: 'right', w: 'up', s: 'down', 'р': 'left', 'д': 'right', 'л': 'up', 'о': 'down', 'ф': 'left', 'в': 'right', 'ц': 'up', 'ы': 'down' };
      return {
        stop: function () { if (!over) keep(); },
        key: function (e) { var k = KEYS[e.key]; if (k) { move(k); return true; } if (/^[zя]$/i.test(e.key)) { back(); return true; } return false; },
        lang: function () { draw(dump()); }
      };
    }
  });
})();
