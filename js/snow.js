/* Снег: окно за монитором, форточка, сугроб на крышке и снежный кот.
   Меряем в кошачьих единицах (480 на ширину кота): ноль по x — левый край крышки, ноль по y — её верх, вверх минус.
   Снег это столбики высоты. Ком катится и собирает их под собой, поэтому у каждого он свой: кривой и с шерстью. */
(function () {
  'use strict';
  var D = window.DevCats, mem = D.mem, L = D.L, room = D.room, catEl = D.catEl, still = D.reduced, snd = D.sound;
  var NS = 'http://www.w3.org/2000/svg', INK = Cat.INK, SHADE = '#b7cfe6', CELL = 6, PI = Math.PI, RB = 64, RH = 52, NECK = 32;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function lim(x, a, b) { return x < a ? a : x > b ? b : x; }
  function f1(x) { return Math.round(x * 10) / 10; }
  function buzz(p) { if (!navigator.userActivation || navigator.userActivation.hasBeenActive) D.buzz(p); } // до первого касания браузер ворчит в консоль
  function now() { return performance.now() / 1000; }
  function el(tag, cls, host) { var e = document.createElement(tag); e.className = cls; if (host) host.appendChild(e); return e; }

  /* ---------- слова ---------- */
  var W = {
    open: ['Открыть форточку', 'Open the window'], shut: ['Закрыть форточку', 'Close the window'],
    cold: [['Дует', 'Drafty in here'], ['Не май месяц', 'Chilly, isn’t it'], ['О, снег', 'Oh, snow']],
    roll: ['Катай', 'Roll it'], next: ['Теперь голову', 'Now the head'], top: ['Эту сверху', 'This one on top'], eyes: ['Теперь глаза', 'Now the eyes'], nos: ['Теперь нос', 'Now the nose'],
    melts: ['Без форточки он растает к {d}. Загляни завтра', 'Without fresh air he’ll melt by {d}. Come back tomorrow'],
    hit: [['Я запомнил', 'Noted'], ['Это было лишнее', 'Uncalled for'], ['Ну всё', 'Right, that’s it']],
    usb: [['Не той стороной', 'Wrong way up'], ['Теперь обратно', 'Now flip it back']],
    who: [['Это кто?', 'Who’s that?'], ['Он тут надолго?', 'Is he staying?'], ['Место занято', 'That’s my spot']],
    nose: [['Какой нос?', 'What nose?'], ['Само отвалилось', 'It just fell off']],
    pool: ['Это не я', 'It wasn’t me'],
    tap: [['Не дыши на меня', 'Don’t breathe on me'], ['Я временный', 'I’m temporary'], ['Держусь', 'Holding together'], ['Красота, минус пять', 'Lovely, minus five']],
    wet: [['Жарко. Открой', 'Too warm. Open it'], ['Утечка. Не памяти', 'A leak. Not memory']],
    guest: ['Я в гостях', 'Just visiting'],
    closed: ['Кот закрыл форточку. Не май месяц', 'The cat shut the window. Heating isn’t free'],
    make: ['Скатать ком', 'Roll a ball'], head: ['Скатать второй и поставить сверху', 'Roll another and put it on top'], add: ['Добавить: ', 'Add: '], show: ['Показать', 'Show him'],
    share: ['Отправить', 'Share'], again: ['Растопить', 'Melt him'], sure: ['Точно растопить?', 'Melt him, really?'], close: ['Закрыть', 'Close'], mine: ['Слепить своего', 'Make my own'], back: ['Вернуть своего', 'Back to mine'],
    text: ['Мой снежный кот: «{n}». Стоит у меня на мониторе', 'My snow cat: “{n}”. He lives on my monitor'],
    made: ['Снег {a}%, кошачья шерсть {b}%, печенье {c}%', '{a}% snow, {b}% cat hair, {c}% biscuit crumbs'],
    nth: ['{n}-й день', 'day {n}'], was: ['Был: {n}', 'Was: {n}'], visit: ['В гостях: {n}', 'Visiting: {n}']
  };
  function w(k, v) { var s = L(W[k]); if (v) Object.keys(v).forEach(function (n) { s = s.replace('{' + n + '}', v[n]); }); return s; }
  var NAMES = {
    eyeA: [['лишние винты', 'leftover screws'], ['клавиши 0 и O', 'the 0 and O keys'], ['лампочки Power и HDD', 'Power and HDD lights'], ['TODO', 'TODO'], ['два бага', 'two bugs']],
    nose: [['флешка, вошла с третьего раза', 'USB stick, went in on the third try'], ['трекпойнт', 'TrackPoint'], ['морковь', 'a carrot'], ['клавиша Esc', 'the Esc key']],
    wh: [['витая пара', 'twisted pair'], ['резисторы на 10 кОм', '10k resistors'], ['скрепки', 'paper clips'], ['антенны от роутера', 'router antennas']],
    br: [['main', 'main2'], ['master', 'main'], ['dev', 'dev-old'], ['fix', 'fix-fix'], ['prod', 'prod2'], ['v2', 'v2-new'], ['test', 'test1'], ['tmp', 'tmp-2']],
    sc: [['патч-корд', 'patch cord'], ['шлейф IDE', 'IDE ribbon cable'], ['бейдж с конференции', 'conference badge'], ['галстук с собеседования', 'interview tie']],
    hat: [['кулер, чтобы не таял', 'CPU fan, so he won’t melt'], ['корзина, пустая', 'recycle bin, empty'], ['кружка, мыть нельзя', 'mug, never washed']]
  };
  NAMES.eyeB = NAMES.eyeA;
  var LABEL = { eyeA: ['Глаза', 'Eyes'], nose: ['Нос', 'Nose'], wh: ['Усы', 'Whiskers'], sc: ['Шарф', 'Scarf'], hat: ['Шапка', 'Hat'], br: ['Ветки', 'Branches'] };
  function name(k, v) { return k === 'br' ? NAMES.br[v][0] + (D.lang() === 'ru' ? ' и ' : ' and ') + NAMES.br[v][1] : L(NAMES[k][v]); }

  /* должность кот получает за то, как его слепили */
  function post(m) {
    var a = m.it.eyeA, b = m.it.eyeB, s = m.br + m.hr, v = function (k) { return m.it[k] ? m.it[k][0] : -1; };
    var far = a && b && (Math.abs(a[2] - b[2]) > 26 || Math.abs(a[1] - b[1]) < 34 || Math.abs(a[1] - b[1]) > 118);
    return [
      [v('eyeA') === 4, 'Снежная бета', 'Глаза расползаются. Баг известный, чинить не будут', 'Snow beta', 'The eyes wander off. Known issue, won’t fix'],
      [v('eyeA') === 3, 'Снежный продакт', 'Глаза обещали в следующем спринте', 'Snow product owner', 'Eyes are planned for the next sprint'],
      [Math.abs(m.dx) > m.br * .3, 'Снежное легаси', 'Стоит криво, но стоит. Не трогать', 'Snow legacy', 'Leans, but stands. Do not touch'],
      [far, 'Снежный тестировщик', 'Один глаз на баг, другой мимо', 'Snow tester', 'One eye on the bug, the other elsewhere'],
      [m.hr > m.br * .97, 'Снежный архитектор', 'Голова больше тела. Тело отдали подрядчику', 'Snow architect', 'All head. The body was outsourced'],
      [m.tm && m.tm < 24, 'Снежный MVP', 'Собран за ' + m.tm + ' с. Остальное доделают в проде', 'Snow MVP', 'Built in ' + m.tm + ' s. The rest will be fixed in prod'],
      [v('sc') === 3, 'Снежный тимлид', 'Кодить перестал, зато в галстуке', 'Snow team lead', 'No longer codes. Has a tie'],
      [v('sc') === 2, 'Снежный спикер', 'Доклад тот же, что в прошлом году', 'Snow speaker', 'Same talk as last year'],
      [v('eyeA') === 2, 'Снежный сисадмин', 'Мигает. Значит, работает', 'Snow sysadmin', 'It’s blinking, so it’s working'],
      [m.nb + m.nh > 9, 'Снежный фулстек', 'Снег пополам с шерстью', 'Full-stack snow cat', 'Half snow, half cat hair'],
      [s < 84, 'Снежный стажёр', 'Растает раньше испытательного срока', 'Snow intern', 'Will melt before probation ends'],
      [s < 98, 'Снежный джун', 'Холодный, но старается', 'Junior snow cat', 'Cold, but trying'],
      [s < 111, 'Снежный мидл', 'Оттепель переживёт не каждую', 'Mid-level snow cat', 'Will survive a thaw. Not every thaw'],
      [1, 'Снежный сеньор', 'Таять не торопится. Вообще никуда не торопится', 'Senior snow cat', 'In no hurry to melt. In no hurry at all']
    ].filter(function (r) { return r[0]; }).map(function (r) { return { t: L([r[1], r[3]]), s: L([r[2], r[4]]) }; })[0];
  }
  function made(m) { var b = lim(2 + (m.nb + m.nh) * 3, 2, 48), c = 1 + m.sb % 4; return w('made', { a: 100 - b - c, b: b, c: c }); }

  /* ---------- вещи из ящика ---------- */
  function P(d, fill, sw) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="' + (sw || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function S(d, col, sw) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function wire(d, col, sw) { return S(d, INK, sw + 6.5) + S(d, col, sw); }
  function O(x, y, r, fill, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '"' : '') + '/>'; }
  function T(x, y, s, size, col, w) { return '<text x="' + x + '" y="' + y + '" font-family="PTN,\'PT Sans Narrow\',\'Arial Narrow\',sans-serif" font-weight="700" font-size="' + size + '" fill="' + col + '" text-anchor="middle"' + (w ? ' textLength="' + f1(w) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + s + '</text>'; }
  function G(tr, s, cls) { return '<g transform="' + tr + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + s + '</g>'; }
  function both(s) { return s + G('scale(-1 1)', s); }
  function eye(v, a) { // a: левый, у пары глаза разные
    if (v === 0) return G('rotate(' + (a ? 24 : -38) + ')', O(0, 0, 11, '#b4bec6', 4) + S(a ? 'M-5.5 0h11M0 -5.5v11' : 'M-6.5 0h13', INK, 4.2));
    if (v === 1) return P('M-12 -7q0 -5 5 -5h14q5 0 5 5v14q0 5 -5 5h-14q-5 0 -5 -5z', '#262a33') + '<rect x="-8.5" y="-10" width="17" height="16" rx="3" fill="#59606b"/>' + T(0, 3, a ? '0' : 'O', 15, '#fff');
    if (v === 2) return O(0, 0, 11, a ? '#35c13c' : '#5b4417', 4) + (a ? '' : '<circle r="9" fill="#ffb02e" class="hdd"/>') + S('M-5.5 -3.5q2 -3 5 -3.5', '#fff', 3);
    if (v === 3) return G('rotate(' + (a ? -7 : 6) + ')', P('M-13 -13h26v26h-26z', '#ffe76a', 3.5) + T(0, -3, 'TODO', 10, INK, 21) + O(0, 5.5, 4.4, INK));
    return S('M-9 -5l-6 -4M-10 1h-7M-9 7l-6 4M9 -5l6 -4M10 1h7M9 7l6 4', INK, 3) + '<ellipse rx="10" ry="11.5" fill="#fc5454" stroke="' + INK + '" stroke-width="3.5"/>' + S('M0 -4v14', INK, 2.6) + '<path d="M-8 -5q8 -10 16 0z" fill="' + INK + '"/>';
  }
  var NOSE = [
    G('rotate(13)', P('M-10 -5.5h14v11h-14z', '#cfd6da', 3.5) + P('M3 -9h25q6 0 6 6v6q0 6 -6 6h-25z', '#2f6fd0') + S('M11 -3h13', '#fff', 3)),
    O(0, 0, 10, '#d4223c', 4) + '<g fill="#8f1226">' + [[-4, -3], [0, -4.5], [4, -3], [-2.5, 1], [2.5, 1], [0, 4.5]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.3"/>'; }).join('') + '</g>',
    P('M-7 -8Q12 -10 40 5Q12 12 -7 9Q-13 0 -7 -8Z', '#f08a24') + S('M7 -6l1 6M18 -1.500v5', '#b85c0e', 3),
    P('M-14 -8q0 -4 4 -4h20q4 0 4 4v15q0 5 -5 5h-18q-5 0 -5 -5z', '#9c2c17') + '<rect x="-11" y="-10" width="22" height="16" rx="3" fill="#e4502f"/>' + T(0, 2.5, 'Esc', 12, '#fff', 16)
  ];
  function wh1(v) {
    if (v === 0) return wire('M16 -5Q36 -15 60 -14', '#f08a24', 3) + wire('M17 2Q40 0 65 4', '#2f9a3c', 3) + wire('M16 9Q36 17 58 23', '#2f6fd0', 3);
    if (v === 1) return [[-4, -13], [8, 11]].map(function (q) { return G('translate(15 ' + q[0] + ') rotate(' + q[1] + ')', wire('M0 0h50', '#dfe5e8', 1.8) + P('M15 -5.500h20q4 0 4 5.500t-4 5.500h-20q-4 0 -4 -5.500t4 -5.500z', '#ecd29b', 3) + S('M17 -3.500v7', '#a8431d', 3.4) + S('M24 -3.500v7', INK, 3.4) + S('M31 -3.500v7', '#e08a1e', 3.4)); }).join('');
    if (v === 2) return wire('M16 -4L52 -16q10 -2 9 5q-1 5 -9 6L36 0', '#dbe1e5', 2.2) + wire('M17 7L56 10q9 1 8 8t-11 3l-13 -3', '#dbe1e5', 2.2);
    return S('M17 -3L60 -24', INK, 13) + S('M25 -7L58 -23', '#59606b', 5.5) + S('M18 8L64 11', INK, 13) + S('M27 8.500L62 11', '#59606b', 5.5);
  }
  function scarf(v, r) { // r: полшеи
    var x = f1(r), q = f1(r * .38);
    if (v === 0) return wire('M-' + q + ' 12q-16 16 -5 36', '#2f6fd0', 5.5) + G('translate(-' + f1(r * .38 + 5) + ' 47)', P('M-8 0h16v19h-16z', '#e6eef2', 3.5) + S('M-4 4v7M0 4v7M4 4v7', '#c9972b', 2.2)) + wire('M-' + x + ' -6Q0 14 ' + x + ' -6', '#2f6fd0', 5.5) + wire('M-' + x + ' 4Q0 25 ' + x + ' 4', '#2f6fd0', 5.5);
    if (v === 1) return P('M-' + f1(r * .5) + ' 10l-9 44h26l3 -40z', '#cfd4d8') + S('M-' + f1(r * .5 + 5) + ' 50l8 -36', '#d4223c', 3.4) + G('translate(-' + f1(r * .5 - 4) + ' 52)', P('M-17 0h34v13h-34z', '#3b404c', 3.5) + S('M-10 6.500h.1M-3 6.500h.1M4 6.500h.1M11 6.500h.1', '#e6eef2', 3.4)) + P('M-' + x + ' -10Q0 10 ' + x + ' -10V9Q0 30 -' + x + ' 9Z', '#cfd4d8') + S('M-' + f1(r - 3) + ' -3Q0 16 ' + f1(r - 3) + ' -3', '#9aa3ab', 2) + S('M-' + f1(r - 3) + ' 5Q0 25 ' + f1(r - 3) + ' 5', '#d4223c', 3.4);
    if (v === 2) return wire('M-' + x + ' -5Q-10 14 0 32Q10 14 ' + x + ' -5', '#e4502f', 5) + P('M-19 30h38v45h-38z', '#fffdf4', 4) + '<path d="M-17 32h34v11h-34z" fill="#2f6fd0"/>' + O(0, 54, 5.5, INK) + S('M-9 67h18', INK, 4);
    return wire('M-' + x + ' -5Q0 14 ' + x + ' -5', '#fffdf4', 5) + P('M-6 17h12l9 38l-15 15l-15 -15z', '#c9302c') + S('M-8 33l14 -8M-10 50l21 -13', '#f4c542', 4) + P('M-10 3h20l-4 15h-12z', '#c9302c');
  }
  var HAT = [
    G('translate(0 -26) rotate(-7)', P('M-28 -22q0 -6 6 -6h44q6 0 6 6v44q0 6 -6 6h-44q-6 0 -6 -6z', '#59606b', 4.5) + O(0, 0, 23, '#1d2028', 3) + G('', [0, 72, 144, 216, 288].map(function (a) { return '<path d="M0 -5Q17 -13 9 -20Q-3 -21 0 -5Z" fill="#c3ccd4" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="22" fill="none"/>', 'fan').replace(' transform=""', '') + O(0, 0, 7.5, '#e4502f', 3)),
    P('M-31 0L-23 -40H23L31 0Z', '#8fb4c9', 4.5) + S('M-17 -31L-21 -6M-6 -31L-7 -6M6 -31L7 -6M17 -31L21 -6', INK, 3) + P('M-36 -4h72v9h-72z', '#c4dbe6', 4),
    wire('M23 -14q19 0 18 -13t-20 -11', '#f4efe2', 5) + P('M-26 2h52l-3 -45q-23 -8 -46 0z', '#f4efe2', 4.5) + '<path d="M-22.500 -34q22 -7 45 0l1 12q-24 -6 -47 0z" fill="#c9302c"/>'
  ];
  function branch(names, B, bh, f) {
    var tag = function (x, y, s, r) { var q = s.length * 8.4 + 13; return G('translate(' + x + ' ' + y + ') rotate(' + r + ')', S('M0 -9V2', INK, 3) + P('M' + f1(-q / 2) + ' 0h' + f1(q) + 'v23h' + f1(-q) + 'z', '#fffdf4', 3.2) + T(0, 17, s, 17, INK, q - 12)); };
    var arm = wire('M-22 14Q8 0 24 -24T46 -60', '#9a6238', 5) + wire('M15 -10Q32 -20 52 -16', '#9a6238', 4.5) + O(16, -11, 5.5, '#fff', 3.5) + O(46, -60, 5.5, '#ffd12e', 3.5) + O(52, -16, 5.5, '#54d6c4', 3.5);
    var x = f1(B * .84), y = f1(-bh * .6), r = f * 26;
    return G('translate(' + x + ' ' + y + ') rotate(' + r + ')', arm + tag(50, -3, names[1], 6)) + G('translate(-' + x + ' ' + y + ') rotate(' + -r + ')', G('scale(-1 1)', arm) + tag(-50, -3, names[0], -7));
  }
  function art(k, v, r) {
    return k === 'eyeA' ? eye(v, 1) : k === 'eyeB' ? eye(v) : k === 'nose' ? NOSE[v] : k === 'wh' ? both(wh1(v)) : k === 'sc' ? scarf(v, r || 34) : k === 'hat' ? HAT[v] : '';
  }
  /* та же вещь, пока лежит на крышке */
  function lying(k, v) {
    if (k === 'wh') return G('translate(-40 -14)', wh1(v));
    if (k === 'br') return G('translate(-18 -8) rotate(38) scale(.8)', wire('M-22 14Q8 0 24 -24T46 -60', '#9a6238', 5) + wire('M15 -10Q32 -20 52 -16', '#9a6238', 4.5) + O(16, -11, 5.5, '#fff', 3.5) + O(46, -60, 5.5, '#ffd12e', 3.5) + O(52, -16, 5.5, '#54d6c4', 3.5));
    if (k === 'sc') return G('translate(6 ' + [-62, -62, -66, -62][v] + ') scale(.86)', scarf(v, 24));
    if (k === 'hat') return G('scale(.8)', HAT[v]);
    return G('translate(0 -16) scale(1.35)', art(k, v));
  }

  /* ---------- снежный кот: числа, из которых он рисуется ---------- */
  var IT = ['eyeA', 'eyeB', 'nose', 'wh', 'br', 'sc', 'hat'], COAT = Object.keys(Cat.COATS);
  function pack(m) {
    var a = [m.br, m.ba].concat(m.bp, m.hr, m.ha, m.hp, m.dx, m.tl, m.ear, IT.reduce(function (s, k) { return s.concat(m.it[k] || [-1, 0, 0]); }, []), m.nb, m.nh, m.sb, m.sh, m.coat, m.tm);
    return '1' + a.map(function (x) { return ('0' + (lim(Math.round(x), -648, 647) + 648).toString(36)).slice(-2); }).join('');
  }
  function unpack(s) {
    if (!/^1[0-9a-z]{122}$/.test(s || '')) return null;
    var a = s.slice(1).match(/../g).map(function (x) { return parseInt(x, 36) - 648; }), i = 0, m = { it: {} };
    function n(lo, hi) { return lim(a[i++], lo, hi); }
    function list(k, lo, hi) { var r = []; while (k--) r.push(n(lo, hi)); return r; }
    m.br = n(28, RB + 4); m.ba = n(-360, 360); m.bp = list(12, 0, 36); m.hr = n(22, RH + 6); m.ha = n(-360, 360); m.hp = list(12, 0, 36); m.dx = n(-34, 34); m.tl = n(-20, 20);
    m.ear = [n(-130, -20), n(-190, -100), n(20, 130), n(-190, -100)];
    IT.forEach(function (k) { var v = n(-1, NAMES[k].length - 1), x = n(-110, 110), y = n(-110, 110); if (v >= 0) m.it[k] = [v, x, y]; });
    m.nb = n(0, 16); m.nh = n(0, 16); m.sb = n(0, 600); m.sh = n(0, 600); m.coat = n(0, COAT.length - 1); m.tm = n(0, 600);
    return m;
  }
  function ring(r, p, a, sx, sy, cut) {
    var q = [], n = p.length, i, t, k;
    for (i = 0; i < n; i++) { t = a + i * 2 * PI / n; k = r * (1 + (p[i] - 18) * .008); q.push([Math.cos(t) * k * (sx || 1), Math.min(Math.sin(t) * k, cut || 1e9) * (sy || 1)]); }
    return q;
  }
  function spline(q) {
    var n = q.length, s = 'M' + f1(q[0][0]) + ' ' + f1(q[0][1]), i, a, b, c, d;
    for (i = 0; i < n; i++) {
      a = q[(i + n - 1) % n]; b = q[i]; c = q[(i + 1) % n]; d = q[(i + 2) % n];
      s += 'C' + f1(b[0] + (c[0] - a[0]) / 6) + ' ' + f1(b[1] + (c[1] - a[1]) / 6) + ' ' + f1(c[0] - (d[0] - b[0]) / 6) + ' ' + f1(c[1] - (d[1] - b[1]) / 6) + ' ' + f1(c[0]) + ' ' + f1(c[1]);
    }
    return s + 'Z';
  }
  /* вмятины, крупинки и прилипшая шерсть: ком радиусом 40, дальше масштабом */
  function hairCol(i) { var c = Cat.COATS[COAT[i]]; return { white: '#c9bca4', siam: '#a98a72' }[COAT[i]] || c.base; }
  function grain(sd, hairs, coat) {
    var q = D.rng('s' + sd), s = '', i, a, d, dots = '';
    for (i = 0; i < 3; i++) { a = i * 2.1 + q() * 1.2; d = 12 + q() * 14; s += '<path d="M-6 0q6 5 12 0" transform="translate(' + f1(Math.cos(a) * d) + ' ' + f1(Math.sin(a) * d) + ') rotate(' + q(360) + ')"/>'; }
    for (i = 0; i < 6; i++) { a = q() * 6.28; d = 6 + q() * 24; dots += 'M' + f1(Math.cos(a) * d) + ' ' + f1(Math.sin(a) * d) + 'h.1'; }
    s = '<g fill="none" stroke="' + SHADE + '" stroke-width="3.4" stroke-linecap="round">' + s + '<path d="' + dots + '"/></g>';
    if (hairs) {
      s += '<g fill="none" stroke="' + hairCol(coat) + '" stroke-width="1.9" stroke-linecap="round">';
      for (i = 0; i < hairs; i++) { a = q() * 6.28; d = 8 + q() * 23; s += '<path d="M-6 1q5 -5 12 -1" transform="translate(' + f1(Math.cos(a) * d) + ' ' + f1(Math.sin(a) * d) + ') rotate(' + q(360) + ')"/>'; }
      s += '</g>';
    }
    return s;
  }
  function snowPath(d) { return '<path d="' + d + '" fill="' + SHADE + '" stroke="' + INK + '" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>'; }
  function earD(K, s, ex, ey, dx) {
    var a = s < 0 ? -64 : 13, b = s < 0 ? -13 : 64, r = PI / 180, l = [Math.sin(a * r) * K * .95, -Math.cos(a * r) * K * .95], m = [Math.sin(b * r) * K * .95, -Math.cos(b * r) * K * .95], t = [ex * K / 100, ey * K / 100];
    function mix(p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
    var a1 = mix(t, l, .16), a2 = mix(t, m, .16), c1 = mix(l, a1, .55), c2 = mix(m, a2, .55); c1[0] -= K * .06; c1[1] -= K * .03; c2[0] += K * .06; c2[1] -= K * .03;
    if (dx) { t[0] -= dx; t[1] += dx; a1[0] -= dx * .4; a2[0] -= dx * 1.5; c2[0] -= dx * 1.6; m[0] -= dx; }
    return 'M' + [l, c1].map(xy).join('Q') + ' ' + xy(a1) + 'Q' + xy(t) + ' ' + xy(a2) + 'Q' + xy(c2) + ' ' + xy(m) + 'Z';
  }
  function xy(p) { return f1(p[0]) + ' ' + f1(p[1]); }
  /* f: 0 целый, 1 почти лужа */
  function geo(m, f) { var B = m.br * (1 - .16 * f), K = m.hr * (1 - .22 * f), sy = 1 - .16 * f, bh = B * 1.8 * sy; return { B: B, K: K, sy: sy, sx: 1 + .2 * f, bh: bh, hx: m.dx * (1 + .5 * f), hy: -bh - K * (.8 - .1 * f), tl: m.tl + f * (m.dx < 0 ? -12 : 12) }; }
  function figure(m, f, noTags) {
    if (f >= 1) return pool(m);
    var g = geo(m, f), B = g.B, K = g.K, c = B * .8, it = m.it, q = K / 50, s = '', i, e = m.ear, r = PI / 180, d, col = m.coat;
    var ey = [-100 + (e[1] + 100) * (1 - .75 * f), -100 + (e[3] + 100) * (1 - .75 * f)];
    function put(k, x, y, more) { var a = it[k]; return a ? '<g class="it" data-k="' + k + '" transform="translate(' + f1((x + a[1]) * K / 100) + ' ' + f1((y + a[2]) * K / 100) + ') ' + (more || '') + ' scale(' + f1(q * 10) / 10 + ')">' + art(k, a[0]) + '</g>' : ''; }
    if (f > .12) s += '<path d="M' + -f1(B * (1 + f * .8)) + ' 1Q' + -f1(B * .9) + ' -9 0 -8T' + f1(B * (1 + f * .9)) + ' 1Z" fill="#a8cbe8" stroke="' + INK + '" stroke-width="4"/>';
    if (it.br) s += '<g class="it" data-k="br">' + branch(NAMES.br[it.br[0]], B, g.bh, f) + '</g>';
    s += G('translate(0 ' + f1(-c * g.sy) + ')', snowPath(spline(ring(B, m.bp, m.ba * r, g.sx, g.sy, c))) + '<path d="' + spline(ring(B * .88, m.bp, m.ba * r, g.sx, g.sy, c * .9)) + '" fill="#fff" transform="translate(' + f1(-B * .07) + ' ' + f1(-B * .08) + ')"/>' + G('rotate(' + m.ba + ') scale(' + f1(B * 10 / 40) / 10 + ')', grain(m.sb, m.nb, col)));
    d = spline(ring(K, m.hp, m.ha * r));
    s += '<g class="hd" transform="translate(' + f1(g.hx) + ' ' + f1(g.hy) + ') rotate(' + f1(g.tl) + ')">' + snowPath(earD(K, -1, e[0], ey[0]) + earD(K, 1, e[2], ey[1]) + d) +
      '<path d="' + earD(K, -1, e[0], ey[0], 2.4) + earD(K, 1, e[2], ey[1], 2.4) + '" fill="#fff"/><path d="' + spline(ring(K * .88, m.hp, m.ha * r)) + '" fill="#fff" transform="translate(' + f1(-K * .07) + ' ' + f1(-K * .08) + ')"/>' +
      [0, 1].map(function (n) { var x = e[n * 2] * K / 100, y = ey[n] * K / 100; return '<path d="M' + f1(x * .62 - 6) + ' ' + f1(-K * .9) + 'L' + f1(x * .93) + ' ' + f1(y * .84) + 'L' + f1(x * .74 + 6) + ' ' + f1(-K * .86) + 'Z" fill="' + SHADE + '" stroke="' + SHADE + '" stroke-width="3" stroke-linejoin="round"/>'; }).join('') +
      G('rotate(' + m.ha + ') scale(' + f1(K * 10 / 40) / 10 + ')', grain(m.sh, m.nh, col)) + put('wh', 0, f * 14) + put('eyeA', 0, f * 16) + put('eyeB', 0, f * 26) +
      (it.nose ? G('translate(' + f1(it.nose[1] * K / 100) + ' ' + f1((it.nose[2] + 24) * K / 100) + ') scale(' + f1(q * 10) / 10 + ')', S('M0 0v4M-12 3q6 7 12 1q6 6 12 -1', INK, 3.6)) : '') + put('nose', 0, f * 24, f ? 'rotate(' + f1(f * 50) + ')' : '') + put('hat', 0, 0, 'rotate(' + f1((it.hat ? it.hat[1] * .3 : 0) + f * 18) + ')') + '</g>';
    if (it.sc) s += '<g class="it" data-k="sc" transform="translate(' + f1(g.hx * .55) + ' ' + f1(-g.bh + 3) + ')">' + scarf(it.sc[0], Math.min(B * .74, K * .84)) + '</g>';
    return s;
  }
  function pool(m) { // через неделю: лужа и хлам
    var it = m.it, s = '<path d="M-92 1Q-98 -8 -62 -9Q-40 -17 -12 -12Q22 -18 52 -11Q88 -12 96 -4Q98 1 90 1Z" fill="#a8cbe8" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' + S('M-60 -4h26M10 -5h34', '#fff', 3.4);
    [['sc', -52, -6, .8, 0], ['br', 60, 0, 1, 0], ['eyeA', -30, -11, 1.1, 0], ['eyeB', -4, -9, 1.1, 40], ['nose', 22, -13, 1.2, 8]].forEach(function (q) {
      var a = it[q[0]]; if (!a) return;
      s += q[0] === 'sc' || q[0] === 'br' ? G('translate(' + q[1] + ' ' + q[2] + ') scale(' + q[3] + ')', lying(q[0], a[0])) : G('translate(' + q[1] + ' ' + q[2] + ') rotate(' + q[4] + ') scale(' + q[3] + ')', art(q[0], a[0]));
    });
    return s + (it.hat ? G('translate(-66 -8) scale(.8)', HAT[it.hat[0]]) : '');
  }

  /* ---------- место: всё пересчитывается от живых размеров ---------- */
  var root, back, bed, pad, vent, tag, own, doer, cv, ctx, ck, g = {}, probe;
  var RW, u, lx, ly, LU, lid, hull, desk, cal, sw, win, scr, V, spot, minX, maxX, deskY;
  function box(s) { var r = room.getBoundingClientRect(), b = room.querySelector(s).getBoundingClientRect(); return { l: b.left - r.left, t: b.top - r.top, r: b.right - r.left, b: b.bottom - r.top, w: b.width, h: b.height }; }
  function measure() {
    var ln = parseFloat(getComputedStyle(room).getPropertyValue('--line')) || 4, was = spot, over, ft, cw, vh, x0, x1, top, i;
    lid = box('.lid'); hull = box('.hull'); desk = box('.desk'); cal = box('#calendar'); sw = box('#light');
    RW = room.clientWidth; u = probe.getBoundingClientRect().width / 480; lx = lid.l; ly = lid.t + 1; LU = lid.w / u; deskY = (desk.t - ly) / u;
    // окно встаёт между календарём и выключателем, если они на одной высоте с котом
    over = function (b) { return b.b > lid.t - 250 * u && b.t < lid.t; };
    top = Math.max(room.clientWidth > room.clientHeight && lid.t > 130 ? 46 : 5, lid.t - 300 * u);
    x0 = over(cal) && cal.r > lid.l - 20 ? cal.r + 8 : lid.l + lid.w * .08; x1 = over(sw) && sw.l < lid.r + 20 ? sw.l - 8 : lid.r - lid.w * .08;
    i = Math.max(300, (lid.t - top) * 3.5); if (x1 - x0 > i) { x0 = (lid.l + lid.r - i) / 2; x1 = x0 + i; }
    win = { l: x0, t: top, w: x1 - x0, h: lid.t - top + lid.h * .6 };
    ft = lim(17 * u, 6, 14); cw = lim(win.w * .23, 60, 150); vh = lid.t < 110 && RW > 480 ? lid.t - top - 2 : lim((lid.t - top) * .44, 46, 104);
    V = { x: (x0 + ft + (cw - ft) / 2 - lx) / u, y: (top + ft + (vh - ft) / 2 - ly) / u, w: (cw - ft * 1.6) / u, h: (vh - ft * 1.6) / u };
    maxX = (Math.min(lid.r - RB * u - 5, over(sw) && sw.l < lid.r ? sw.l - 4 - RH * u : 1e9) - lx) / u;
    i = ((over(cal) && cal.r > lid.l ? cal.r + 4 : lid.l) - lx) / u; minX = Math.min(maxX, i + 424 * lim((maxX - RB - 8 - i) / 424, .74, 1) + RB + 8);
    spot = Math.min(maxX, LU / 2 + 306);
    was = was == null ? 0 : spot - was; if (was) balls.forEach(function (b) { b.x = lim(b.x + was, b.r, LU - b.r); }); // повернули телефон: всё едет вместе с кошачьим местом
    drawWindow(ft, cw, vh, ln);
    root.style.setProperty('--u', u);
    var H = Math.min(room.clientHeight, hull.l > 60 ? desk.t + 8 : hull.t + 60); // на телефоне сбоку падать некуда, холст короче
    ck = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.5e6 / (RW * H))); cv.width = Math.round(RW * ck); cv.height = Math.round(H * ck); cv.style.width = RW + 'px'; cv.style.height = H + 'px';
    g.svg.setAttribute('width', RW); g.svg.setAttribute('height', H); g.u.setAttribute('transform', 'translate(' + f1(lx) + ' ' + f1(ly) + ') scale(' + u + ')'); i = box('.monitor'); g.s.setAttribute('transform', 'translate(' + f1(lx - i.l) + ' ' + f1(ly - i.t) + ') scale(' + u + ')');
    pad.style.cssText = 'left:' + (lid.l - 6) + 'px;width:' + (lid.w + 12) + 'px;top:' + (ly - 40 * u - 6) + 'px;height:' + (hull.t + lim(20 * u, 10, 16) - ly + 40 * u + 6) + 'px'; notch();
    scr = box('.screen'); own.style.top = tag.style.top = Math.min(lid.t + (lid.t < 160 ? 5 : 8), scr.t - 24) + 'px';
    terrain(); if (me) fx = goalX = lim(fx ? fx + was : spot, minX, maxX);
  }
  function notch() { // над котом в полосе касания вырез: гладят кота, а не сугроб под ним
    var s = catSpan(), a = s ? f1(s[0] * u + 6) + 'px ' : 0, b = s ? f1(s[1] * u + 6) + 'px ' : 0, y = f1(40 * u + 2) + 'px';
    pad.style.clipPath = s ? 'polygon(0 0,' + a + '0,' + a + y + ',' + b + y + ',' + b + '0,100% 0,100% 100%,0 100%)' : '';
  }
  function terrain() {
    var n = Math.floor(LU / CELL), old = F, i, r = 14 / u, d;
    if (!old || old.n !== n) { F = field(n); if (old) for (i = 0; i < n; i++) F.h[i] = old.h[Math.min(old.n - 1, Math.floor(i * old.n / n))]; }
    for (i = 0; i < n; i++) { d = Math.min(i + .5, n - i - .5) * CELL; F.b[i] = d < r ? Math.sqrt(r * r - (r - d) * (r - d)) - r : 0; }
    ledges = [];
    // подоконники поменьше: плечи монитора, стол по бокам, календарь, выключатель, если они ниже форточки
    function ledge(l, r, t, h) { var k = Math.floor((r - l) / u / CELL); if (k > 1 && t > win.t + (V.h * u)) { var q = field(k); q.ox = (l - lx) / u; q.oy = (t - ly) / u; q.cap.fill(h); for (var j = 0; j < k; j++) q.cap[j] = Math.min(h, 5 + Math.min(j, k - 1 - j) * 3.5); q.w = k; ledges.push(q); } }
    ledge(hull.l + 14, lid.l - 1, hull.t + 1, 13); ledge(lid.r + 1, hull.r - 14, hull.t + 1, 13);
    if (hull.l > 60) { i = box('#sticker'); ledge(0, i.w && i.b > desk.t - 24 ? i.l + 4 : hull.l + 10, desk.t + 1, 20); ledge(hull.r - 10, RW, desk.t + 1, 20); if (cal.r < hull.l) ledge(cal.l + 3, cal.r - 3, cal.t + 1, 16); if (sw.l > hull.r) ledge(sw.l + 5, sw.r - 5, sw.t + 1, 12); }
    for (i = 0; i < n; i++) F.cap[i] = Math.min(26, 4 + Math.min(i + .5, n - i - .5) * CELL * .55);
  }

  /* окно: вечер, дома напротив. В панельке по восемь окон на этаже, и горят они не просто так */
  function drawWindow(ft, cw, vh, ln) {
    var ww = win.w, h = win.h, vis = lid.t - win.t, s = '', far = '', c = lim(ww * .03, 6.5, 14), i, j, x, y, holes, d, two = ww > 430;
    back.style.cssText = 'left:' + win.l + 'px;top:' + win.t + 'px;width:' + ww + 'px;height:' + h + 'px;--ft:' + f1(ft * .55) + 'px';
    [[0, .5, .2], [.17, .36, .16], [.3, .58, .13], [.5, .42, .2], [.88, .5, .2]].forEach(function (q) { far += 'M' + f1(ww * q[0]) + ' ' + f1(vis * (1 - q[1])) + 'h' + f1(ww * q[2]) + 'V' + f1(h) + 'h-' + f1(ww * q[2]) + 'z'; });
    x = ww - c * 9.6 - ft * 1.6; y = vis - c * 7.6;
    s = '<path d="' + far + '" fill="var(--far)"/><path d="M' + f1(x) + ' ' + f1(y) + 'h' + f1(c * 9) + 'V' + f1(h) + 'h-' + f1(c * 9) + 'z" fill="var(--near)"/><path d="M' + f1(x - 2) + ' ' + f1(y) + 'h' + f1(c * 9 + 4) + '" stroke="#fff" stroke-width="' + f1(c * .42) + '" stroke-linecap="round"/>';
    'MEOW'.split('').forEach(function (ch, r) { for (j = 0; j < 8; j++) s += '<rect x="' + f1(x + c * (.72 + j)) + '" y="' + f1(y + c * (1 + r * 1.45)) + '" width="' + f1(c * .62) + '" height="' + f1(c * .86) + '" fill="var(--' + (ch.charCodeAt(0) >> 7 - j & 1 ? 'lit' : 'dim') + ')"/>'; });
    holes = [[ft, ft, cw - ft, vh - ft], [ft, vh + ft * .7, cw - ft, h], [cw + ft * .8, ft, two ? (ww + cw) / 2 - ft * .4 : ww - ft, h]];
    if (two) holes.push([(ww + cw) / 2 + ft * .4, ft, ww - ft, h]);
    d = 'M0 0H' + ww + 'V' + (h + 9) + 'H0Z' + holes.map(function (q) { return 'M' + q.slice(0, 2).map(f1).join(' ') + 'V' + f1(q[3]) + 'H' + f1(q[2]) + 'V' + f1(q[1]) + 'Z'; }).join('');
    back.querySelector('.sn-out').innerHTML = '<svg viewBox="0 0 ' + (ww - 6) + ' ' + (h - 6) + '" preserveAspectRatio="none">' + s + '</svg><i></i><i></i>';
    back.querySelector('.sn-frame').innerHTML = '<path d="' + d + '" fill="var(--fr)" stroke="' + INK + '" stroke-width="' + ln + '" stroke-linejoin="round" fill-rule="evenodd" transform="translate(' + ln / 2 + ' ' + ln / 2 + ') scale(' + (ww - ln) / ww + ' 1)"/>';
    vent.style.cssText = 'left:' + f1(ft * .55) + 'px;top:' + f1(ft * .55) + 'px;width:' + f1(cw - ft * .1) + 'px;height:' + f1(vh - ft * .1) + 'px';
  }

  /* ---------- сугроб: столбики снега ---------- */
  var F, C = null, ledges = [], fl = [], cr = [], balls = [], junk = [];
  function field(n) { return { n: n, b: new Float32Array(n), h: new Float32Array(n), k: new Float32Array(n), cap: new Float32Array(n).fill(26), ox: 0, oy: 0, d: 1 }; }
  function put(f, x, area) { // x в клетках поля
    var i = Math.floor(x), j, q; f.d = 1;
    for (j = -1; j < 2; j++) { q = i + j; if (f.cap[q] > 0) f.h[q] += area * (j ? .25 : .5) / CELL * Math.max(0, 1 - f.h[q] / f.cap[q]); }
  }
  function relax(f, dt) {
    var i, d, a, b, m, s;
    for (i = 0; i < f.n - 1; i++) {
      d = f.b[i] + f.h[i] - f.b[i + 1] - f.h[i + 1]; a = d > 0 ? i : i + 1; b = d > 0 ? i + 1 : i; s = CELL * (.6 + f.k[a]); d = Math.abs(d) - s;
      if (d > 0 && f.h[a] > .02) { m = Math.min(f.h[a], d * Math.min(.45, dt * 14)); f.h[a] -= m; f.h[b] += m; f.d = 1; }
    }
    for (i = 0; i < f.n; i++) if (f.h[i] > f.cap[i]) {
      f.d = 1; if (f.cap[i]) { f.h[i] -= (f.h[i] - f.cap[i]) * Math.min(1, dt * 1.4); continue; }
      if (f.h[i] > 1) crumb(f.ox + (i + .5) * CELL * f.s, f.oy - f.b[i] * f.s, rnd(-30, 30), 0, rnd(2, 3.4)); f.h[i] = 0; // с крутого бока осыпается
    }
  }
  function top(x) { var i = lim(Math.floor(x / CELL), 0, F.n - 1); return -F.b[i] - F.h[i]; }
  function amount() { for (var s = 0, i = 0; i < F.n; i++) s += F.h[i]; return s / F.n; }
  /* полоса снега с наплывом вниз: весь контур и освещённая часть */
  function strip(f, hang) {
    var i = 0, a, b, j, all = '', lit = '', dots = '', up, dn, md, h, o, x;
    function curve(p) { for (var s = xy(p[0]), k = 1; k < p.length - 1; k++) s += 'Q' + xy(p[k]) + ' ' + f1((p[k][0] + p[k + 1][0]) / 2) + ' ' + f1((p[k][1] + p[k + 1][1]) / 2); return s + 'L' + xy(p[p.length - 1]); }
    while (i < f.n) {
      while (i < f.n && !(f.h[i] >= 1.2)) i++;
      if (i >= f.n) break;
      a = i; while (i < f.n && f.h[i] >= 1.2) i++; b = i - 1;
      up = [[a * CELL - 1, -f.b[a] + 1]]; dn = []; md = [];
      for (j = a; j <= b; j++) {
        x = (j + .5) * CELL; h = f.h[j]; o = Math.min(hang, h * .5) * (.52 + .48 * Math.sin(j * .82 + 2.2 * Math.sin(j * .31)));
        up.push([x, -f.b[j] - h]); dn.push([x, -f.b[j] + o]); md.push([x, -f.b[j] + o - Math.max(1.6, h * (.26 + f.k[j] * .4))]);
        if (h > 9 && j % 3 === 0) dots += 'M' + f1(x + j % 5 - 2) + ' ' + f1(-f.b[j] - h * (.42 + (j * 7 % 5) * .1)) + 'h.1';
      }
      up.push([(b + 1) * CELL + 1, -f.b[b] + 1]); dn.push(up[up.length - 1]); dn.unshift(up[0]); md.push(up[up.length - 1]); md.unshift(up[0]); dn.reverse(); md.reverse();
      all += 'M' + curve(up) + 'L' + curve(dn) + 'Z'; lit += 'M' + curve(up) + 'L' + curve(md) + 'Z';
    }
    f.d = 0; return [all, lit, dots];
  }
  function show(f, e, hang) { var q = strip(f, hang); e[0].setAttribute('d', q[0]); e[1].setAttribute('d', q[1]); e[2].setAttribute('d', q[2]); }
  function strips(host, tr) {
    var n = document.createElementNS(NS, 'g'); n.innerHTML = snowPath('') + '<path fill="#fff"/><path fill="none" stroke="' + SHADE + '" stroke-width="3.2" stroke-linecap="round"/>';
    if (tr) n.setAttribute('transform', tr); host.appendChild(n); return n.childNodes;
  }

  /* снег на коте ложится по его настоящему контуру: рисуем позу в сторонку и смотрим, где верх */
  var maskN = 0, shown = (function () { // кого нарисовали до нас: по адресу или кот дня
    var h = location.hash.slice(1).split('/'), p = D.byId(h[0]), q = p || D.today(); return { pose: q.pose, coat: p && Cat.COATS[h[1]] ? h[1] : D.defaultCoat(q.id) };
  })();
  function bounds() {
    var a = 480, b = 0, s = catEl.querySelector('svg');
    if (s) [].forEach.call(s.children, function (e) {
      if (!e.getBBox || e.matches('.tail,.zzz,.bug,clipPath,[clip-path]')) return;
      var q = e.getBBox(), m = e.transform.baseVal.consolidate(), k = m ? m.matrix : { a: 1, e: 0 }; a = Math.min(a, q.x * k.a + k.e, (q.x + q.width) * k.a + k.e); b = Math.max(b, q.x * k.a + k.e, (q.x + q.width) * k.a + k.e);
    });
    return b > a ? [Math.max(20, a), Math.min(470, b)] : [110, 370];
  }
  function catPos() { var c = catEl.getBoundingClientRect(), r = room.getBoundingClientRect(), s = seatTo || { x: c.left - r.left, w: c.width }; return { x: (s.x - lx) / u, y: (c.bottom - r.top - s.w * .3125 - ly) / u, s: s.w / 480 / u }; }
  function hasCat() { return shown.pose !== 'missing'; }
  function catSpan() { if (!hasCat()) return null; var p = catPos(), b = bounds(); return [p.x + b[0] * p.s, p.x + b[1] * p.s]; }
  function mask() {
    var s = catEl.querySelector('svg'), n = ++maskN, c, img;
    C = null; g.c.innerHTML = ''; if (!s || !hasCat() || !open) return;
    c = s.cloneNode(true); c.querySelectorAll('.tail,.zzz,.bug,.bat,.drip,.swing').forEach(function (e) { e.remove(); });
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 240); c.setAttribute('height', 210);
    img = new Image(); img.onload = function () {
      if (n !== maskN || !root) return;
      var k = document.createElement('canvas'), q = k.getContext('2d', { willReadFrequently: true }), px, f = field(80), i, x, y, t, p = catPos(); k.width = 240; k.height = 210;
      try { q.drawImage(img, 0, 0, 240, 210); px = q.getImageData(0, 0, 240, 135).data; } catch (e) { return; }
      for (i = 0; i < 80; i++) { t = 0; for (x = i * 3; x < i * 3 + 3; x++) for (y = 0; y < 135; y++) if (px[(y * 240 + x) * 4 + 3] > 120) { t += 270 - y * 2; break; } f.b[i] = t / 3; }
      for (i = 0; i < 80; i++) { t = Math.max(Math.abs(f.b[i] - (f.b[i - 1] || 0)), Math.abs(f.b[i] - (f.b[i + 1] || 0))); f.cap[i] = f.b[i] < 26 ? 0 : lim(17 - t * .9, 0, 15); }
      f.ox = p.x; f.oy = p.y; f.s = p.s; C = f; C.e = strips(g.c, 'translate(' + f1(p.x) + ' ' + f1(p.y) + ') scale(' + p.s + ')');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
  }
  function dropCat(k) { // снег с кота летит во все стороны
    if (!C) return;
    for (var i = 0; i < C.n; i++) if (C.h[i] > 1) { if (i % 2) crumb(C.ox + (i + .5) * CELL * C.s, C.oy - (C.b[i] + C.h[i]) * C.s, rnd(-1, 1) * 330 * k + (i - 40) * 5 * k, -rnd(60, 330) * k, lim(C.h[i] * .5, 2.4, 6)); C.h[i] = 0; }
    C.d = 1; wake();
  }

  /* ---------- хлопья и крошки ---------- */
  var acc = 0, gust = 0;
  function flake() {
    var r = rnd(2.4, 5.6), k = Math.random(), q = { r: r, t: 0, s: rnd(0, 6.3), a: rnd(3, 15), x0: V.x + rnd(-.45, .45) * V.w, y0: V.y + rnd(-.4, .45) * V.h, f: F }, i, j, n;
    if (C && k < .2) { q.f = C; n = 0; do i = Math.floor(rnd(0, C.n)); while (C.cap[i] < 5 && ++n < 9); q.i = i; }
    else if (me && k < .32) { q.f = 0; q.i = rnd(-1, 1); }
    else if (ledges.length && k < .46) { for (n = 0, i = 0; i < ledges.length; i++) n += ledges[i].w; k = rnd(0, n); for (i = 0; k > ledges[i].w; i++) k -= ledges[i].w; q.f = ledges[i]; q.i = Math.floor(rnd(0, q.f.n)); }
    else { i = Math.floor(rnd(0, F.n)); j = Math.floor(rnd(0, F.n)); q.i = F.cap[i] - F.h[i] > F.cap[j] - F.h[j] ? i : j; }
    aim(q); q.T = rnd(1.05, 1.75) * (1 + Math.max(0, q.ty) / 520); q.x = q.px = q.x0; q.y = q.py = q.y0; fl.push(q);
  }
  function aim(q) {
    var f = q.f;
    if (f === 0) { if (!me) { q.f = F; q.i = lim(Math.floor(fx / CELL), 0, F.n - 1); return aim(q); } var z = geo(me, melt); q.tx = fx + z.hx + q.i * z.K; q.ty = z.hy - Math.sqrt(Math.max(0, 1 - q.i * q.i)) * z.K; return; }
    if (f === C || f.s) { if (f !== C) { q.f = F; q.i = lim(Math.floor((f.ox + (q.i + .5) * CELL * f.s) / CELL), 0, F.n - 1); return aim(q); } q.tx = f.ox + (q.i + .5) * CELL * f.s; q.ty = f.oy - (f.b[q.i] + f.h[q.i]) * f.s; return; }
    q.tx = f.ox + (q.i + .5) * CELL; q.ty = f.oy - f.b[q.i] - f.h[q.i];
  }
  function crumb(x, y, vx, vy, r) { if (cr.length < 130) cr.push({ x: x, y: y, px: x, py: y, vx: vx, vy: vy, r: r }); }
  function fly(dt) {
    var i, q, p;
    if (open && !still) { gust = Math.max(0, gust - dt); acc += dt * (gust > 0 ? 62 : 27) * (ledges.length > 2 ? 1.35 : 1); while (acc > 1) { acc--; if (fl.length < 110) flake(); } }
    for (i = fl.length; i--;) {
      q = fl[i]; q.t += dt / q.T; p = Math.min(1, q.t); q.px = q.x; q.py = q.y;
      if (p > .7) aim(q);
      q.x = q.x0 + (q.tx - q.x0) * (1 - Math.pow(1 - p, 1.7)) + Math.sin(p * 7 + q.s) * q.a * p * (1 - p) * 3; q.y = q.y0 + (q.ty - q.y0) * (p * .35 + p * p * .65);
      if (q.t >= 1) { fl.splice(i, 1); if (q.f === 0) feed(.4); else put(q.f, q.i + .5, 100 * q.r * q.r / 18); }
    }
    for (i = cr.length; i--;) {
      q = cr[i]; q.px = q.x; q.py = q.y; q.vy += 1500 * dt; q.vx *= 1 - .7 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x > 0 && q.x < LU ? q.vy > 0 && q.y > top(q.x) : q.y > deskY || q.x < -lx / u - 40 || q.x > (RW - lx) / u + 40) { if (q.x > 0 && q.x < LU) put(F, q.x / CELL, q.r * q.r * 2); cr.splice(i, 1); }
    }
  }
  var hadDots = false;
  function paint() {
    var n = fl.length + cr.length, i, k, all = fl.concat(cr);
    if (!n && !hadDots) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); hadDots = n > 0; if (!n) return;
    ctx.save(); ctx.scale(ck, ck); ctx.beginPath(); ctx.rect(0, 0, RW, cv.height / ck); ctx.rect(scr.l, scr.t, scr.w, scr.h); ctx.clip('evenodd'); // на экране читают, снег его облетает
    ctx.setTransform(ck * u, 0, 0, ck * u, ck * lx, ck * ly); ctx.lineCap = 'round';
    for (k = 0; k < 2; k++) [[0, 3.1], [3.6, 4.3], [4.8, 5.6]].forEach(function (c, j, a) {
      ctx.strokeStyle = k ? '#fff' : '#6f8db4'; ctx.lineWidth = c[1] * 2 + (k ? 0 : 2.6 / Math.max(u, .4) * .8); ctx.beginPath();
      for (i = 0; i < n; i++) { var q = all[i]; if (q.r >= c[0] && (j === 2 || q.r < a[j + 1][0])) { ctx.moveTo(q.px, q.py); ctx.lineTo(q.x + .02, q.y); } }
      ctx.stroke();
    });
    ctx.restore();
  }

  /* ---------- комья ---------- */
  function ball(x, area) {
    var b = { x: x, y: 0, r: Math.sqrt(area / PI), A: area, p: new Array(12).fill(18), a: rnd(0, 6), v: 0, vx: 0, vy: 0, st: 'free', n: 0, mil: 0, sd: Math.floor(rnd(0, 600)), d: 1, sq: 0, sv: 0 };
    balls.push(b); if (!t0) t0 = now(); dress(b); crunch(.16); buzz(8); return b;
  }
  function dress(b) { b.el = document.createElementNS(NS, 'g'); b.el.innerHTML = '<g>' + snowPath('') + '<path fill="#fff"/><g></g></g><circle class="hot" fill="none"/>'; g.b.appendChild(b.el); b.gn = -1; b.d = 1; }
  function kill(b) { var i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); if (b.el) b.el.remove(); if (ptr && ptr.ball === b) ptr = null; }
  function foot(b) { var q = (PI / 2 - b.a) / (PI / 6), i = Math.floor(q), k = q - i, n = 12, a = b.p[(i % n + n) % n], c = b.p[((i + 1) % n + n) % n]; return b.r * (1 + (a + (c - a) * k - 18) * .008); }
  function look(b) {
    var q = b.el.firstChild, d, r = f1(b.a * 180 / PI), n = q.childNodes;
    if (b.d) { d = spline(ring(b.r, b.p, 0)); n[0].setAttribute('d', d); n[1].setAttribute('d', d); b.el.lastChild.setAttribute('r', Math.max(b.r + 5, 24 / u)); b.d = 0; }
    if (b.gn !== b.n) { b.gn = b.n; n[2].innerHTML = grain(b.sd, b.n, coatNo()); }
    b.el.setAttribute('transform', 'translate(' + f1(b.x) + ' ' + f1(b.y) + ')'); q.setAttribute('transform', 'translate(0 ' + f1(b.r * b.sq) + ') scale(' + f1((1 + b.sq * .6) * 100) / 100 + ' ' + f1((1 - b.sq) * 100) / 100 + ')');
    n[0].setAttribute('transform', 'rotate(' + r + ')'); n[1].setAttribute('transform', 'translate(' + f1(-b.r * .075) + ' ' + f1(-b.r * .085) + ') rotate(' + r + ') scale(.87)'); n[2].setAttribute('transform', 'rotate(' + r + ') scale(' + f1(b.r / 4) / 10 + ')');
  }
  function coatNo() { return Math.max(0, COAT.indexOf(shown.coat)); }
  function roll(b, dx) { // катится и собирает снег под собой
    var x = lim(b.x + dx, b.r * .7, LU - b.r * .7), wd = Math.max(7, b.r * .36), i, d, t, got = 0, k, q, m;
    dx = x - b.x; if (Math.abs(dx) < .02) return 0;
    b.x = x; b.a += dx / b.r;
    for (i = Math.max(0, Math.floor((x - wd) / CELL)); i < Math.min(F.n, (x + wd) / CELL); i++) {
      d = F.h[i] - .7; if (d <= 0) continue; t = d * (1 - Math.exp(-Math.abs(dx) / (wd * .55)));
      if (b.r < RB) { F.h[i] -= t; got += t * CELL; } else { F.h[i] -= t * .25; F.k[i] = Math.min(.8, F.k[i] + .1); } F.d = 1;
    }
    if (got) {
      got *= 1.15; q = (PI / 2 - b.a) / (PI / 6); k = (Math.round(q) % 12 + 12) % 12; b.A += got; b.p[k] += got / (b.r * b.r) * 1.5 / .008; b.r = Math.sqrt(b.A / PI);
      for (m = 0, i = 0; i < 12; i++) m += b.p[i] / 12; for (i = 0; i < 12; i++) b.p[i] = lim(b.p[i] - (m - 18) + (b.p[(i + 1) % 12] + b.p[(i + 11) % 12] - 2 * b.p[i]) * .02, 6, 30); b.d = 1;
    }
    b.mil += Math.abs(dx); q = catSpan();
    if (b.mil > 46) { b.mil = 0; crunch(lim(b.r / 200, .06, .3)); if (b.n < 8 && got > 1 && Math.random() < (q && b.x > q[0] - 20 && b.x < q[1] + 30 ? .4 : .08)) b.n++; if (Math.random() < .5) crumb(b.x + Math.sign(dx) * b.r * .8, -6, Math.sign(dx) * rnd(40, 160), -rnd(80, 220), rnd(2, 3.4)); }
    return dx;
  }
  function moveBalls(dt) {
    balls.slice().forEach(function (b) {
      var k, q, d;
      if (b.st === 'hold') { k = (1500 - b.r * 11) * dt; d = lim((ptr ? ptr.x : b.x) - b.x, -k, k); b.v = roll(b, d) / dt; b.y = -foot(b) + 1; }
      else if (b.st === 'free') {
        if (b.goal != null) { d = b.goal - b.x; b.v = lim(d * 5, -640, 640); if (Math.abs(d) < 1.5) { b.v = 0; b.goal = null; } }
        if (Math.abs(b.v) > 5) { d = roll(b, b.v * dt); if (!d) b.v = 0; b.v *= Math.exp(-dt * (2.3 + 30 / b.r)); } else b.v = 0;
        b.y += (-foot(b) + 1 - b.y) * Math.min(1, dt * 30);
      }
      else if (b.st === 'lift') { b.x += (ptr.x - b.x) * Math.min(1, dt * 22); b.y += (ptr.y - b.r * .5 - (ptr.touch ? 26 / u : 0) - b.y) * Math.min(1, dt * 22); }
      else if (b.st === 'air') { b.vy += 1900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r * .6; land(b); }
      else if (b.st === 'hop') {
        b.t = Math.min(1, b.t + dt / .34); k = b.t; q = b.on; b.r = b.r0 + (b.r1 - b.r0) * k; b.d = 1; b.x = b.x0 + (q.x + b.off - b.x0) * k; b.y = b.y0 + (q.y - q.r * .96 - b.r * .74 - b.y0) * k - Math.sin(k * PI) * 58; b.a += b.dir * dt * 3;
        if (k === 1) return stack(q, b);
      }
      d = -b.sq * 420 - b.sv * 16; b.sv += d * dt; b.sq = lim(b.sq + b.sv * dt, -.2, .32);
    });
    meet();
  }
  /* голова получается из любого второго комка: мелкий по дороге наверх подрастает */
  function headR(b, body) { return lim(b.r, Math.max(24, body.r * .6), RH); }
  function meet() {
    var i, j, a, b, s, big;
    for (i = 0; i < balls.length; i++) {
      a = balls[i]; if (a.st !== 'hold' && a.st !== 'free') continue;
      if (me && melt < 1 && Math.abs(a.x - fx) < (a.r + me.br) * .84) { feed(a.r * .5); if (me.br < RB) me.br = Math.min(RB, me.br + a.r * .06); burst(a.x, -a.r, 7); kill(a); jig(.1); paintMe(); crunch(.3); return; }
      for (j = i + 1; j < balls.length; j++) {
        b = balls[j]; if (b.st !== 'hold' && b.st !== 'free' || Math.abs(a.x - b.x) > (a.r + b.r) * .86) continue;
        s = a.r < b.r ? a : b; big = s === a ? b : a;
        if (big.r >= NECK && !me) { drop(); s.st = 'hop'; s.t = 0; s.x0 = s.x; s.y0 = s.y; s.on = big; s.dir = Math.sign(big.x - s.x) || 1; s.off = s.dir * rnd(-.04, .22) * big.r; s.r0 = s.r; s.r1 = headR(s, big); big.v = 0; big.goal = null; big.st = 'free'; buzz(12); }
        else { big.A = Math.min(big.A + s.A, PI * RB * RB); big.r = Math.sqrt(big.A / PI); big.n = Math.min(8, big.n + s.n); big.p[((Math.round((s.x > big.x ? 0 : PI) / (PI / 6) - big.a / (PI / 6)) % 12) + 12) % 12] += 6; big.d = 1; if (ptr && ptr.ball === s) { ptr.ball = big; big.st = 'hold'; } burst((s.x + big.x) / 2, -s.r, 6); kill(s); crunch(.25); }
        return;
      }
    }
  }
  function land(b) {
    var q, d, i, s = catSpan(), z;
    if (C && s && b.x > s[0] && b.x < s[1]) { i = lim(Math.floor((b.x - C.ox) / C.s / CELL), 0, 79); z = C.oy - (C.b[i] + C.h[i]) * C.s; if (b.y > z + 8 && b.y < -8 && (b.y - b.vy * .02 < z || Math.abs(b.vx) > 200 || b.over)) return splat(b, i); }
    for (i = 0; i < balls.length; i++) { q = balls[i]; if (q !== b && q.st === 'free' && !me) { d = b.x - q.x; if (Math.abs(d) < q.r * .8 && b.y > q.y - q.r * .9 - b.r * .7 && b.y < q.y && b.vy > 0) { if (q.r >= NECK) { b.off = lim(d, -q.r * .5, q.r * .5); b.r = headR(b, q); return stack(q, b); } } } }
    if (b.x < -b.r || b.x > LU + b.r) { if (b.y > deskY - b.r || b.x < -lx / u - 90 || b.x > (RW - lx) / u + 90) { burst(b.x, Math.min(b.y, deskY - 10), 12); kill(b); crunch(.3); } return; }
    if (b.y > -b.r + 1 && b.vy > 0) {
      if (b.x < b.r * .3 || b.x > LU - b.r * .3) { burst(b.x, -8, 10); kill(b); return; }
      d = b.vy; b.y = -foot(b) + 1; b.sq = lim(d / 5200, .04, .26); b.st = 'free'; b.v = b.vx * .5; press(b.x, b.r * .8, .5); burst(b.x, -4, 5); thump(d / 1500); if (b.r < 20 && d > 700) { burst(b.x, -b.r, 12); put(F, b.x / CELL, b.A * .6); kill(b); } else later(700, tidy);
    }
  }
  function splat(b, i) { // снежок попал в кота
    var j, r = Math.ceil(b.r / CELL / C.s * .8); for (j = -r; j <= r; j++) if (C.cap[i + j]) C.h[i + j] = Math.min(24, C.h[i + j] + (b.r * .5) * Math.sqrt(1 - j * j / (r * r + 1)));
    C.d = 1; burst(b.x, b.y, 16); kill(b); thump(.5); buzz(20); shiver(); D.bubble(L(pick(W.hit))); later(1300, shake);
  }
  function burst(x, y, n) { while (n--) crumb(x + rnd(-9, 9), y + rnd(-6, 6), rnd(-260, 260), -rnd(60, 330), rnd(2, 5)); wake(); }
  function press(x, r, k) { // вмятина: половина снега уходит в бортики
    var i, d, t, m = 0, a = Math.max(0, Math.floor((x - r) / CELL)), b = Math.min(F.n - 1, Math.floor((x + r) / CELL));
    for (i = a; i <= b; i++) { d = Math.abs((i + .5) * CELL - x) / r; if (d < 1) { t = F.h[i] * k * (1 - d * d); F.h[i] -= t; F.k[i] = Math.min(.9, F.k[i] + .5 * (1 - d)); m += t; } }
    [a - 1, a - 2, b + 1, b + 2].forEach(function (j) { if (F.h[j] != null) F.h[j] += m * .13; }); F.d = 1;
  }
  /* большой ком лежит на кошачьем месте: кот отталкивает его к правому краю */
  function tidy() {
    if (me) return;
    balls.forEach(function (b) { if (b.st === 'free' && b.goal == null && !b.v && b.r >= 30 && (b.x < minX - 4 || b.x > maxX + 4)) shove(b, lim(b.x, minX, maxX)); });
  }
  function shove(b, x) { b.goal = b.x; reach({ x: b.x - b.r * .7, y: -b.r * .8, hit: function () { if (balls.indexOf(b) >= 0) { b.goal = x; crunch(.2); wake(); } } }); }

  /* ---------- снежный кот стоит ---------- */
  var me = null, melt = 0, fx = 0, goalX = 0, jq = 0, jv = 0, ear = 0, ev = 0, guest = false, t0 = 0, named = false;
  function deg(a) { return Math.round((a * 180 / PI % 360 + 360) % 360); }
  function quant(p) { return p.map(function (x) { return lim(Math.round(x), 0, 36); }); }
  function stack(b, h) { // второй ком лёг сверху и оказался головой
    var r = b.r, hr = Math.min(h.r, RH, (226 - r * 1.8) / 1.95), v = lim((h.vy || 900) / 2600, .3, .7);
    me = { br: r, ba: deg(b.a), bp: quant(b.p), hr: hr, ha: deg(h.a), hp: quant(h.p), dx: lim(h.off || 0, -r * .5, r * .5), tl: lim((h.off || 0) / r * 22 + rnd(-3, 3), -14, 14), ear: [-rnd(66, 84), -rnd(138, 150) - v * 14, rnd(66, 84), -rnd(138, 150) - v * 14].map(Math.round), it: {}, nb: b.n, nh: h.n, sb: b.sd, sh: h.sd, coat: coatNo(), tm: 0 };
    melt = 0; guest = false; named = false; fx = b.x; goalX = lim(fx, minX, maxX); kill(b); kill(h); jq = .2; jv = 1.4; ear = -.9; ev = 0;
    burst(fx + me.dx, -r * 1.8, 16); thump(.9); buzz([18, 40, 10]); if (snd.on()) later(140, function () { snd.tone(430, .09, { type: 'triangle', to: 820, vol: .07 }); });
    told = false; hush(); seat(); paintMe(); later(1000, offer); wake();
  }
  function hush() { var e = root.querySelector('.sn-says'); if (e) e.classList.remove('on'); }
  function paintMe() {
    if (!root) return; var p = me && post(me), n = me && mem.snow && mem.snow.d ? D.day() - mem.snow.d + 1 : 1, z = me && geo(me, melt);
    g.f.firstChild.setAttribute('d', !me || melt >= 1 ? '' : 'M' + -z.B + ' 0V' + -z.bh + 'H' + (z.hx - z.K) + 'V' + (z.hy - z.K * 1.7) + 'h' + 2 * z.K + 'V' + -z.bh + 'H' + z.B + 'V0z');
    g.f.lastChild.innerHTML = me ? figure(me, melt) : ''; poseMe();
    tag.hidden = !named; own.hidden = !guest; own.textContent = w(mem.snow ? 'back' : 'mine'); if (named) { tag.lastChild.textContent = guest ? RW < 375 ? p.t : w('visit', { n: p.t }) : melt >= 1 ? w('was', { n: p.t }) : p.t + (n > 1 ? ', ' + w('nth', { n: n }) : ''); placeTag(); }
    label();
  }
  function placeTag() {
    var q = tag.offsetWidth / 2, x = lim(lx + fx * u, q + 6, Math.min(RW - q - 6, hull.r - q - 8)); tag.style.left = x + 'px';
    if (!own.hidden) own.style.left = Math.max(own.offsetWidth / 2 + 4, x - q - own.offsetWidth / 2 - 6) + 'px';
  }
  function poseMe() {
    if (!me) return; g.f.setAttribute('transform', 'translate(' + f1(fx) + ' 0) scale(' + f1((1 + jq * .5) * 100) / 100 + ' ' + f1((1 - jq) * 100) / 100 + ')');
    if (ear) { var e = g.f.querySelectorAll('.hd > path'), z = geo(me, melt), k = 1 + ear, a = me.ear, y = [-100 + (a[1] + 100) * k, -100 + (a[3] + 100) * k]; e[0].setAttribute('d', earD(z.K, -1, a[0], y[0]) + earD(z.K, 1, a[2], y[1]) + spline(ring(z.K, me.hp, me.ha * PI / 180))); e[1].setAttribute('d', earD(z.K, -1, a[0], y[0], 2.4) + earD(z.K, 1, a[2], y[1], 2.4)); }
  }
  function jig(v) { jv += v * 22; wake(); }
  function moveMe(dt) {
    if (!me) return; var d = goalX - fx;
    if (Math.abs(d) > .3) { fx += d * Math.min(1, dt * 7); placeTag(); }
    jv += (-jq * 460 - jv * 13) * dt; jq = lim(jq + jv * dt, -.18, .26); if (Math.abs(jq) < .001 && Math.abs(jv) < .02) jq = jv = 0;
    if (ear) { ev += (-ear * 330 - ev * 11) * dt; ear += ev * dt; if (Math.abs(ear) < .004 && Math.abs(ev) < .05) { ear = ev = 0; paintMe(); } }
    poseMe();
  }
  function feed(k) { if (!me || melt >= 1) return; if (melt > 0) { var a = Math.floor(melt * 25); melt = Math.max(0, melt - k * .02); if (Math.floor(melt * 25) !== a || !melt) { paintMe(); store(); } } }
  function store() { if (!me || guest || !named) return; mem.snow = { c: pack(me), t: Math.round(Date.now() / 6e4), m: Math.round(melt * 100), d: mem.snow && mem.snow.d || D.day() }; D.save(); }

  /* ---------- кот достаёт из-под себя хлам ---------- */
  var last = {};
  function variant(k) { var n = NAMES[k].length, v, i = 0; do v = Math.floor(rnd(0, n)); while ((v === last[k] || k === 'eyeA' && v === 4 && Math.random() < .5) && ++i < 6); return last[k] = v; }
  function offer() {
    if (!me || junk.length || !root || melt >= 1 || guest) return;
    var k = IT.find(function (q) { return !me.it[q]; }), x = Math.max(24, goalX - me.br - 15), v; if (!k) return;
    v = variant(k); if (k === 'eyeA' && !me.it.eyeB) { give('eyeA', v, x - 30); give('eyeB', v, x + 6); } else { if (k === 'eyeB') v = me.it.eyeA[0]; give(k, v, x - (k === 'nose' || k === 'eyeB' ? 8 : 16)); }
    if (!named) nag(6000);
  }
  /* детали лежат, а их не трогают: кот называет, что это, а потом прилаживает сам. Без лица снежного не бросаем */
  var nagN = 0, nagged = null;
  function nag(ms) { var n = ++nagN; later(ms, function () { if (n === nagN) stuck(); }); }
  function stuck() {
    var j = junk[0]; if (!me || named || guest || !j) return; if (ptr || j.st !== 'lid' || now() - touchAt < 5) { nag(2500); return; }
    if (nagged === j) { junk.slice().forEach(auto); return; }
    nagged = j; says(w(j.k === 'nose' ? 'nos' : 'eyes'), j.x + 10, -64, 3600); nag(7000);
  }
  function give(k, v, x) {
    var j = thing(k, v, x, 'push');
    if (still || !hasCat()) { j.st = 'lid'; g.j.appendChild(j.el); drawJunk(j); label(); return; }
    reach({ x: x - 12, y: -12, item: j, go: function () { g.j.appendChild(j.el); }, hit: function () { j.st = 'lid'; crunch(.12); label(); } });
  }
  function thing(k, v, x, st, old) {
    var j = { k: k, v: v, x: x, y: 0, st: st, old: old }; j.el = document.createElementNS(NS, 'g');
    j.el.innerHTML = '<circle class="hot" cy="-15" r="' + f1(Math.max(23 / u, 26)) + '" fill="none"/>' + lying(k, v); junk.push(j); return j;
  }
  function drawJunk(j) { j.el.setAttribute('transform', 'translate(' + f1(j.x) + ' ' + f1(j.y) + ')'); }
  function toHead(x, y) { var z = geo(me, melt), a = -z.tl * PI / 180, dx = x - fx - z.hx, dy = y - z.hy; return [(dx * Math.cos(a) - dy * Math.sin(a)) / z.K * 100, (dx * Math.sin(a) + dy * Math.cos(a)) / z.K * 100]; }
  var HOME = { eyeA: [-36, -10], eyeB: [36, -10], nose: [0, 18], wh: [0, 26], hat: [0, -88], br: [0, 0], sc: [0, 0] };
  function auto(j) { var h = HOME[j.k]; stick(j, h[0] + rnd(-7, 7), h[1] + rnd(-6, 6)); }
  function stick(j, x, y) {
    var d, i = junk.indexOf(j); if (!me || i < 0) return;
    if (j.k === 'hat') { x = lim(x, -46, 46); y = -88 + Math.abs(x) * .22; } else if (j.k !== 'br' && j.k !== 'sc') { d = Math.hypot(x, y); if (d > 74) { x *= 74 / d; y *= 74 / d; } }
    junk.splice(i, 1); j.el.remove(); me.it[j.k] = [j.v, Math.round(x), Math.round(y)];
    // флешка с первого раза не входит ни у кого
    if (j.k === 'nose' && j.v === 0 && !j.old) { usb(0); return; }
    set(j.k);
  }
  function set(k) {
    crunch(.3); buzz(12); jig(.06); if (k === 'eyeA' && me.it.eyeA[0] === 4 || k === 'eyeB') later(5000, crawl);
    if (!named && me.it.eyeA && me.it.eyeB && me.it.nose) { me.tm = Math.round(now() - t0); named = true; t0 = 0; mem.built = 1; delete mem.snowed; tag.classList.remove('pop'); if (!still) tag.classList.add('pop'); if (mem.snow) delete mem.snow.d; later(900, function () { D.bubble(L(pick(W.who))); }); later(7000, soon); later(26000, jealous); }
    paintMe(); store(); later(named && !me.it.wh ? 1900 : 650, offer); wake();
  }
  function soon() { // один раз говорим, зачем заглянуть завтра
    if (mem.melts || !me || guest || !hasCat()) return; if (document.querySelector('.bubble.on')) { later(2500, soon); return; }
    mem.melts = 1; D.save();
    D.bubble(w('melts', { d: new Date(Date.now() + 6048e5).toLocaleDateString(D.lang() === 'ru' ? 'ru' : 'en-GB', { day: 'numeric', month: 'long' }) }), 5200);
  }
  function usb(n) {
    if (still || n > 1) { set('nose'); if (snd.on()) snd.click(); return; }
    paintMe(); later(170, function () {
      var e = g.f.querySelector('[data-k=nose]'); if (!e) return; buzz([10, 20, 10]); if (snd.on()) snd.noise(.04, 700, .4); jig(-.05);
      e.firstChild.setAttribute('transform', 'translate(17 3) rotate(13)'); later(220, function () { e.firstChild.setAttribute('transform', 'translate(17 3) rotate(13) scale(1 -1)'); D.bubble(L(W.usb[n]), 900); later(480, function () { usb(n + 1); }); });
    });
  }
  function crawl() { // глаза-баги расползаются
    if (!me || !named || !me.it.eyeA || me.it.eyeA[0] !== 4 || melt >= 1) return;
    ['eyeA', 'eyeB'].forEach(function (k) { var a = me.it[k], d; if (!a) return; a[1] += Math.round(rnd(-7, 7)); a[2] += Math.round(rnd(-6, 7)); d = Math.hypot(a[1], a[2]); if (d > 70) { a[1] = Math.round(a[1] * 70 / d); a[2] = Math.round(a[2] * 70 / d); } });
    paintMe(); later(rnd(5000, 9000), crawl);
  }

  /* ---------- лапа ---------- */
  var pw = null, pq = [];
  function reach(o) { if (still || !hasCat()) { if (o.go) o.go(); if (o.hit) o.hit(); if (o.back) o.back(); return; } pq.push(o); if (!pw) nextPaw(); wake(); }
  function nextPaw() { pw = pq.shift() || null; if (!pw) return; var s = catSpan(), p = catPos(); pw.t = 0; pw.s = p.s; pw.right = pw.x > (s[0] + s[1]) / 2; pw.x0 = pw.right ? s[1] - 26 * p.s : s[0] + 26 * p.s; pw.y0 = -Math.max(24, Math.min(46, -pw.y)) * p.s; }
  function movePaw(dt) {
    var o = pw, k, x, y, c, a, s, d, col, sock, j; if (!o) return;
    if (!o.t && o.go) o.go();
    o.t += dt; k = o.t < .26 ? 1 - Math.pow(1 - o.t / .26, 2) : o.t < .4 ? 1 : Math.max(0, 1 - Math.pow((o.t - .4) / .26, 2));
    if (o.t >= .26 && !o.did) { o.did = 1; if (o.hit) o.hit(); }
    x = o.x0 + (o.x - o.x0) * k; y = o.y0 + (o.y - o.y0) * k; c = Cat.COATS[shown.coat]; s = o.s; j = o.item;
    if (j && j.st === 'push') { j.x = Math.max(x + 14, o.x0); drawJunk(j); }
    if (j && j.st === 'take' && o.did) { j.x = x + 6; j.y = y + 8; drawJunk(j); }
    if (o.t > .66) { g.p.innerHTML = ''; pw = null; if (o.back) o.back(); nextPaw(); return; }
    sock = c.kind === 'tux' || c.kind === 'tabby' ? c.belly : c.kind === 'point' ? c.dark : c.base; col = c.kind === 'point' ? '#c9ab94' : c.line && c.kind !== 'tux' ? c.line : INK;
    d = 'M' + f1(o.x0) + ' ' + f1(o.y0) + 'Q' + f1((o.x0 + x) / 2) + ' ' + f1((o.y0 + y) / 2 - 9 * k) + ' ' + f1(x) + ' ' + f1(y); a = Math.atan2(y - o.y0 + 9 * k, x - o.x0) * 180 / PI;
    g.p.innerHTML = S(d, INK, 29 * s) + S(d, c.base, 19 * s) + G('translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(a - 90) + ') scale(' + f1(s * 100) / 100 + ')', '<ellipse rx="17" ry="12.5" fill="' + sock + '" stroke="' + INK + '" stroke-width="5"/>' + S('M-5 3v7M5 3v7', col, 3));
    if (o.t < .3) D.lookAt(lx + x * u, ly + y * u);
  }

  /* ---------- живой кот ---------- */
  var seatTo = null;
  function seat(quick) {
    var on = open || me || balls.length, b, zl, zr, k, c, cx, base; if (!root) return;
    base = 480 * u; cx = lid.l + lid.w / 2; k = 1; c = cx;
    if (on) { b = bounds(); zl = cal.b > lid.t - 200 * u && cal.r > lid.l ? cal.r + 3 : lid.l; zr = lx + ((me ? goalX : spot) - RB) * u - 4; k = lim((zr - zl) / ((b[1] - b[0]) * u), .74, 1); c = Math.max(Math.min(cx, zr - (b[1] - 240) * u * k), zl - (b[0] - 240) * u * k); }
    catEl.classList.toggle('moving', !quick && !still); catEl.classList.add('seated'); catEl.style.setProperty('--sx', f1(c - cx) + 'px'); catEl.style.setProperty('--ss', Math.round(k * 1000) / 1000);
    seatTo = { x: c - base * k / 2, w: base * k }; notch();
  }
  function shiver() { if (still) return; catEl.classList.remove('land', 'brr'); void catEl.offsetWidth; catEl.classList.add('brr'); later(1300, function () { catEl.classList.remove('brr'); }); }
  function shake() {
    if (!C || !hasCat()) return; var s = 0, i; for (i = 0; i < C.n; i++) s += C.h[i]; if (s < 130) return;
    if (!still) { catEl.classList.remove('land', 'shk'); void catEl.offsetWidth; catEl.classList.add('shk'); later(600, function () { catEl.classList.remove('shk'); }); }
    later(still ? 0 : 150, function () { dropCat(1); if (snd.on()) snd.noise(.3, 2400, .12); });
  }
  function brush(e) { // гладишь заснеженного кота: снег осыпается
    if (!C) return; var x = (e.clientX - room.getBoundingClientRect().left - lx) / u, i = Math.floor((x - C.ox) / C.s / CELL), j;
    for (j = i - 3; j <= i + 3; j++) if (C.h[j] > 2) { if (Math.random() < .5) crumb(C.ox + (j + .5) * CELL * C.s, C.oy - (C.b[j] + C.h[j]) * C.s, rnd(-120, 120), -rnd(20, 120), rnd(2, 4)); C.h[j] *= .5; C.d = 1; wake(); }
  }
  /* ревнует: косится, трогает, а однажды нос оказывается у него */
  function jealous() {
    if (!me || melt >= 1 || !hasCat()) return; later(rnd(22000, 46000), jealous); if (ptr || junk.length || pw) return;
    var z = geo(me, melt), n = me.it.nose, stolen;
    if (n && !guest && !took && Math.random() < .55) {
      took = true; stolen = thing('nose', n[0], 0, 'take', 1);
      reach({ x: fx + z.hx - z.K * .1, y: z.hy + z.K * .15, item: stolen, hit: function () { delete me.it.nose; paintMe(); store(); jig(.07); crunch(.2); g.j.appendChild(stolen.el); },
        back: function () { stolen.st = 'lid'; stolen.y = 0; stolen.x = Math.max(24, goalX - me.br - 26); drawJunk(stolen); D.bubble(L(pick(W.nose))); label(); } });
    } else reach({ x: fx + z.hx - z.K * .8, y: z.hy + z.K * .1, hit: function () { jig(.09); crunch(.1); burst(fx + z.hx - z.K, z.hy, 3); } });
  }
  var took = false;

  /* ---------- руки человека ---------- */
  var ptr = null, touchAt = 0, hinted = false, told = false;
  function at(e) { var r = room.getBoundingClientRect(); return { x: (e.clientX - r.left - lx) / u, y: (e.clientY - r.top - ly) / u }; }
  function down(e) {
    if (ptr || e.button || paused || e.target.closest('button')) return;
    var q = at(e), i, b, best = 1e9, d, slop = 20 / u; ptr = null; touchAt = now();
    q.touch = e.pointerType === 'touch'; q.id = e.pointerId; q.x0 = q.x; q.y0 = q.y; q.sx = q.x; q.t = now(); q.vx = q.vy = 0;
    junk.forEach(function (j) { if (j.st !== 'lid') return; d = Math.hypot(q.x - j.x, q.y - j.y + 15); if (d < Math.max(28, slop) && d < best) { best = d; q.junk = j; } });
    if (!q.junk) balls.forEach(function (k) { if (k.st === 'hop') return; d = Math.hypot(q.x - k.x, q.y - k.y) - k.r; if (d < slop * .7 && d < best) { best = d; b = k; } });
    if (b) { q.ball = b; b.st = 'hold'; b.goal = null; q.off = b.x - q.x; }
    else if (!q.junk && me && melt < 1 && e.target.closest('.hot')) grab(q);
    else if (!q.junk && q.y > top(q.x) - 16 / u) { press(q.x, 20, .55); crunch(.14); q.snow = 1; q.acc = 0; }
    if (!q.junk && !q.ball && !q.snow && !q.me) return;
    if (q.junk) q.junk.st = 'hold';
    ptr = q; e.preventDefault(); root.setPointerCapture(e.pointerId); root.classList.add('grab'); wake();
  }
  function grab(q) { // взяться за снежного кота: ближайшая вещь или просто погладить
    var p = toHead(q.x, q.y), best = 30, k, a, d; q.me = 1;
    ['eyeA', 'eyeB', 'nose'].forEach(function (n) { a = me.it[n]; if (a) { d = Math.hypot(p[0] - a[1], p[1] - a[2]); if (d < best) { best = d; k = n; } } }); q.part = k;
    if (!k && p[1] < -70) q.ear = p[0] < 0 ? 0 : 1;
  }
  function move(e) {
    var q = at(e), p = ptr; if (!p) { if (e.pointerType === 'mouse' && q.y > top(q.x) - 10 / u && q.y < 12) { press(q.x, 14, .13); if (F.h[Math.floor(q.x / CELL)] > 3 && Math.random() < .3) crumb(q.x, top(q.x) - 3, rnd(-90, 90), -rnd(50, 140), rnd(1.6, 2.8)); wake(); } return; }
    if (e.pointerId !== p.id) return; var dt = Math.max(.004, now() - p.t), i, a, b, t, z; touchAt = now();
    p.vx = p.vx * .6 + (q.x - p.x) / dt * .4; p.vy = p.vy * .6 + (q.y - p.y) / dt * .4; p.t = now(); p.far = p.far || Math.hypot(q.x - p.x0, q.y - p.y0) > 7 / u;
    if (p.snow) { // разгребает, пока перед пальцем не соберётся ком
      a = Math.min(p.sx, q.x); b = Math.max(p.sx, q.x);
      for (i = Math.max(0, Math.floor((a - 9) / CELL)); i < Math.min(F.n, (b + 9) / CELL); i++) if (F.h[i] > 1) { t = F.h[i] * .72 * lim(Math.abs(q.x - p.sx) / 9, 0, 1); F.h[i] -= t; F.k[i] = Math.min(.8, F.k[i] + .3); p.acc += t * CELL; F.d = 1; }
      if (Math.abs(q.x - p.sx) > 3) crumb(q.x, top(q.x) - 3, (q.x - p.sx) * 9 + rnd(-60, 60), -rnd(60, 210), rnd(1.8, 3.4)); p.sx = q.x;
      if (p.acc > 230) { b = ball(lim(q.x, 12, LU - 12), p.acc); b.st = 'hold'; p.ball = b; p.snow = 0; p.off = 0; }
    } else if (p.ball) {
      b = p.ball; if (p.off) p.off *= .9; if (b.st === 'hold' && q.y < b.y - b.r - 12 / u && p.far) { b.st = 'lift'; buzz(8); } else if (b.st === 'lift' && q.y > -b.r * .3 && b.y > -b.r * 1.4) b.st = 'hold';
    } else if (p.me && p.far && p.part) { // вещь на морде можно переставить
      a = me.it[p.part]; delete me.it[p.part]; paintMe(); p.junk = thing(p.part, a[0], q.x, 'hold', 1); g.j.appendChild(p.junk.el); p.me = 0;
    } else if (p.me && p.ear != null) { z = toHead(q.x, q.y); i = p.ear * 2; me.ear[i] = Math.round(p.ear ? lim(z[0], 24, 120) : lim(z[0], -120, -24)); me.ear[i + 1] = Math.round(lim(z[1], -185, -112)); paintMe(); }
    if (p.junk) { p.junk.x = q.x; p.junk.y = q.y - (p.touch ? 20 / u : 0) + 15; drawJunk(p.junk); }
    p.x = q.x; p.y = q.y; wake();
  }
  function up(e) {
    if (!ptr || e.pointerId !== ptr.id) return; var p = ptr, b = p.ball, z, q, s; drop(); touchAt = now(); upAt = e.timeStamp; if (now() - p.t > .09) p.vx = p.vy = 0;
    if (b) {
      if (b.st === 'lift') { b.st = 'air'; b.vx = lim(p.vx, -1100, 1100); b.vy = lim(p.vy, -1200, 500); s = catSpan(); b.over = s && b.x > s[0] && b.x < s[1]; }
      else if (b.st === 'hold') {
        b.st = 'free'; b.v = lim(b.v, -900, 900); later(900, tidy);
        if (!p.far) { b.v = b.x < LU / 2 ? 300 : -300; cue('roll', b); } // ткнули пальцем: ком откатывается, его надо вести
        else if (b.r >= NECK && !told) { told = true; later(b.x < minX - 4 || b.x > maxX + 4 ? 1900 : 200, function () { if (balls.indexOf(b) >= 0 && b.st === 'free') cue('next', b); }); }
      }
      pushes = 0; later(7000, nudge);
    } else if (p.junk) {
      if (!p.far) auto(p.junk);
      else if (e.type === 'pointercancel') { p.junk.st = 'lid'; p.junk.y = 0; drawJunk(p.junk); }
      else {
        z = geo(me, melt); q = [p.junk.x, p.junk.y - 15]; s = catSpan();
        if (q[0] > fx - z.B - 26 && q[0] < fx + z.B + 40 && q[1] > z.hy - z.K * 1.9 && q[1] < 4) { q = toHead(q[0], q[1]); stick(p.junk, q[0], q[1]); }
        else if (s && q[0] < s[1] - 12 && !p.junk.old) { junk.splice(junk.indexOf(p.junk), 1); p.junk.el.remove(); later(250, offer); } // не понравилось: кот достанет другое
        else { p.junk.st = 'lid'; p.junk.x = lim(p.junk.x, 14, LU - 14); p.junk.y = 0; drawJunk(p.junk); crunch(.1); }
      }
    } else if (p.snow && !p.far) says(w('roll'), p.x, top(p.x) - 14, 1800);
    else if (p.me) { if (p.ear != null && p.far) { store(); jig(.05); } else { jig(.1); crunch(.12); says(L(guest ? W.guest : pick(melt > .35 ? W.wet : W.tap))); } }
    wake();
  }
  /* телефон после касания ищет рядом кнопку и жмёт её за человека. Касание снега уже отработало, второе лишнее */
  var upAt = -1e9;
  function swallow(e) { if (e.detail && e.timeStamp - upAt < 150) { upAt = -1e9; e.stopPropagation(); e.preventDefault(); } }
  function drop() { ptr = null; if (root) root.classList.remove('grab'); }
  /* вкладку скрыли или открыли окно, а в руке что-то было: кладём на место, иначе так и повиснет */
  function letGo() { var j = ptr && ptr.junk, b = ptr && ptr.ball; drop(); if (j) { j.st = 'lid'; j.y = 0; drawJunk(j); } if (b) { b.v = b.vx = b.vy = 0; b.st = b.st === 'lift' ? 'air' : 'free'; } }
  function says(s, x, y, ms) { // своё облачко: говорит снежный или подписан комок
    var e = root.querySelector('.sn-says'), z = me && geo(me, melt), side = z && x == null, q; if (!e) { e = el('div', 'bubble sn-says', root); e.setAttribute('role', 'status'); }
    e.textContent = s; e.classList.remove('on'); e.classList.toggle('left', !!side); void e.offsetWidth; q = e.offsetWidth;
    if (side) { x = lx + (fx + z.hx - z.K * 1.2) * u - q; y = u < .4 ? 0 : z.hy + z.K * .2; } else x = lx + x * u - q / 2;
    e.style.left = lim(x, 6, RW - q - 6) + 'px'; e.style.top = Math.max(4, ly + y * u - e.offsetHeight) + 'px'; e.classList.add('on'); clearTimeout(says.t); says.t = setTimeout(function () { e.classList.remove('on'); }, ms || 2000);
  }

  /* одна подсказка: кот сам катает маленький комок */
  function hint() {
    if (hinted || !open || !root || balls.length || me && melt < 1) return; if (paused || ptr || amount() < 5) return later(900, hint);
    hinted = true; var s = catSpan(), x = s ? s[1] + 26 : LU / 2, b;
    reach({ x: x, y: -10, hit: function () { press(x, 18, .6); b = ball(still ? spot : x + 10, still ? 3600 : 900); says(w('roll'), spot + 20, -78, 3400); if (still) return; b.v = 420; later(1000, function () { if (balls[0] === b && b.st === 'free') shove(b, spot); }); later(7500, again); } });
  }
  function again() { // не поняли: кот катнёт комок туда и обратно ещё раз, молча
    var b = balls[0]; if (balls.length !== 1 || ptr || me || b.st !== 'free' || touchAt > t0) return;
    if (b.x > spot + 20) shove(b, spot); else { shove(b, Math.min(LU - b.r, spot + 70)); later(1300, again); }
  }
  /* человек замер на полпути: кот подсказывает следующий шаг делом. Мелкий ком подкатит, к большому выдаст второй, а если и его не берут, поставит сам */
  var pushes = 0;
  function nudge() {
    if (me || !open || !root || ptr || !balls.length || now() - touchAt < 6) return;
    var a = balls.slice().sort(function (p, q) { return q.r - p.r; }), big = a[0], q = a[1], s = catSpan(), x = s ? s[1] + 8 : big.x - 120;
    if (big.st !== 'free') return;
    if (q) { if (big.r >= NECK && q.st === 'free') shove(q, big.x); return; }
    if (big.r < NECK) { if (!pushes) cue('roll', big); shove(big, lim(big.x + (big.x > spot ? -110 : 110), big.r, LU - big.r)); if (++pushes < 9) later(4200, nudge); return; }
    reach({ x: x, y: -10, hit: function () { if (balls.length !== 1 || me) return; q = ball(Math.min(x + 6, big.x - big.r - 24), 520); q.v = 60; cue('top', q); later(9000, nudge); } });
  }
  function cue(k, b) { says(w(k), b.x, -b.r * 2 - 12, 2800); }

  /* ---------- кнопка для клавиатуры: то же самое по шагам ---------- */
  function label() {
    if (!root) return; var k = junk[0], s = !open && (!me || melt >= 1) ? w('open') : !me || melt >= 1 ? w(balls.some(function (b) { return b.r >= 32; }) ? 'head' : 'make') : k ? w('add') + name(k.k, k.v) : named ? w('show') : w('add') + L(LABEL[IT.find(function (q) { return !me.it[q]; })] || LABEL.eyeA).toLowerCase();
    doer.textContent = s; doer.style.left = lx + lid.w / 2 + 'px'; doer.style.top = lid.t + 'px';
    vent.setAttribute('aria-pressed', open); vent.setAttribute('aria-label', w(open ? 'shut' : 'open'));
    var same = s === w('open'); vent.tabIndex = same ? -1 : 0; if (same) vent.setAttribute('aria-hidden', 'true'); else vent.removeAttribute('aria-hidden'); // две кнопки подряд с одним именем ни к чему
  }
  function step() {
    snd.click(); touchAt = now(); var b, big = balls.find(function (q) { return q.r >= 32; });
    if (!open && (!me || melt >= 1)) return byHand(true);
    if (me && melt < 1) { if (junk[0]) junk.slice().forEach(function (j) { if (j.st === 'lid') auto(j); }); else if (named) card(); else offer(); return; }
    if (melt >= 1 && me) { me = null; melt = 0; paintMe(); }
    b = ball(big ? big.x - 150 : spot - 120, PI * (big ? 44 * 44 : 30 * 30)); b.p = b.p.map(function () { return rnd(12, 24); }); b.n = Math.floor(rnd(1, 6)); if (!big) { b.A = PI * rnd(50, 62) * rnd(50, 62); b.r = Math.sqrt(b.A / PI); } b.goal = big ? big.x : spot; seat(); label(); wake();
  }

  /* ---------- форточка ---------- */
  var open = false, wind = null;
  function setOpen(v, who) {
    if (open === v || !root) return; open = v; touchAt = now(); root.classList.toggle('live', v || balls.length > 0 || !!me);
    if (v) {
      gust = 5.5; acc = 6; seat(); later(540, mask); shiver(); if (snd.on()) snd.noise(.25, 520, .25); later(420, function () { D.bubble(L(pick(W.cold)), 1700); }); later(3300, hint); later(15000, shakes); later(20000, idleShut);
      if (me && melt >= 1) { later(900, function () { me = null; melt = 0; named = false; delete mem.snow; D.save(); paintMe(); seat(); }); }
      if (still) for (var i = 0; i < F.n; i++) { F.h[i] = F.cap[i] * (.8 + .15 * Math.sin(i * .7)); F.d = 1; }
    } else { if (snd.on()) snd.noise(.09, 300, .5); C && later(500, function () { dropCat(.4); maskN++; C = null; g.c.innerHTML = ''; }); later(1500, thaw); if (who && !shut) { shut = true; D.toast(w('closed'), 3600); } }
    blow(v); label(); wake();
  }
  function byHand(v) { if (v) delete mem.shut; else mem.shut = 1; D.save(); setOpen(v); } // закрыли сами, значит, сама больше не распахнётся
  var shut = false, came = false, left = false;
  function shakes() { if (open) { shake(); later(rnd(13000, 19000), shakes); } }
  function idleShut() { if (!open) return; if (!ptr && now() - touchAt > (me && named ? 22 : 60)) setOpen(false, 1); else later(6000, idleShut); }
  function thaw() { // монитор тёплый: без форточки снег на крышке сходит за минуту
    if (open || !root) return; var i, s = 0; for (i = 0; i < F.n; i++) { F.h[i] = Math.max(0, F.h[i] - .22 - F.h[i] * .012); s += F.h[i]; } F.d = 1;
    ledges.forEach(function (f) { for (i = 0; i < f.n; i++) { f.h[i] = Math.max(0, f.h[i] - .12); s += f.h[i]; } f.d = 1; }); wake(); if (s > 0) later(420, thaw); else root.classList.toggle('live', balls.length > 0 || !!me);
  }
  function blow(on) { // сквозняк
    var a, s, f, q, l, lg, b, d, i; if (wind) { try { wind.stop(); } catch (e) {} wind = null; } if (!on || !snd.on() || !(a = snd.audio())) return;
    b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); d = b.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    s = a.createBufferSource(); s.buffer = b; s.loop = true; f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 1.6; q = a.createGain(); q.gain.value = .05; l = a.createOscillator(); l.frequency.value = .23; lg = a.createGain(); lg.gain.value = 170;
    l.connect(lg).connect(f.frequency); s.connect(f).connect(q).connect(a.destination); s.start(); l.start(); wind = { stop: function () { s.stop(); l.stop(); } };
  }
  function crunch(v) { if (!snd.on()) return; snd.noise(.05, rnd(1300, 2300), v * .8); snd.noise(.08, rnd(380, 560), v); }
  function thump(v) { snd.noise(.14, 190, lim(v, .1, .8)); snd.noise(.09, 900, lim(v, .1, .8) * .4); }

  /* ---------- портрет ---------- */
  function scene(m, f) {
    var tags = m.it.br && f < 1 ? NAMES.br[m.it.br[0]] : null, fit = tags ? Math.min(3.05, 375 / (geo(m, f).B * .84 + 52 + (tags[1].length * 8.4 + 13) / 2)) : 3.05; // таблички на ветках не должны уходить за край открытки
    var h = field(60), i, z = 3.05, by = 850, s = '', c = 27, x = 742, hs, q = D.rng('p' + m.sb); for (i = 0; i < 60; i++) h.h[i] = 13 + 7 * Math.sin(i * .5) + 4 * Math.sin(i * 1.3 + 1); hs = strip(h, 11);
    s += '<rect width="1080" height="1350" fill="#6480bb"/><rect y="470" width="1080" height="900" fill="#8ba4d3"/><path d="M0 500h170v500H0zM230 610h150v400H230zM420 450h190v500H420zM1010 560h90v400h-90z" fill="#4d68a3"/><path d="M' + x + ' 300h260v700h-260z" fill="#37508a"/><path d="M' + (x - 6) + ' 300h272" stroke="#fff" stroke-width="13" stroke-linecap="round"/>';
    'MEOW'.split('').forEach(function (ch, r) { for (i = 0; i < 8; i++) s += '<rect x="' + (x + 24 + i * c) + '" y="' + (334 + r * 44) + '" width="17" height="25" fill="' + (ch.charCodeAt(0) >> 7 - i & 1 ? '#ffd76a' : '#4a669f') + '"/>'; });
    s += '<g fill="#fff">'; for (i = 0; i < 90; i++) s += '<circle cx="' + q(1080) + '" cy="' + q(840) + '" r="' + (4 + q(6)) + '"/>'; s += '</g>';
    s += P('M-20 -20H1100V34H-20Z', '#f4eddd', 9) + P('M386 34h44V900h-44z', '#f4eddd', 9);
    s += P('M-20 ' + by + 'H1100V1400H-20Z', '#b5a981', 11) + P('M-20 930H1100V1400H-20Z', '#ddd3b6', 11);
    s += G('translate(' + 175 + ' ' + (by + 12) + ') scale(' + z + ') translate(-240 -230)', Cat.draw('judge', shown.coat, '', 'santa')) + G('translate(' + (tags ? 682 : 700) + ' ' + by + ') scale(' + fit.toFixed(3) + ')', figure(m, f)) + G('translate(-8 ' + (by + 2) + ') scale(' + z + ')', snowPath(hs[0]) + '<path d="' + hs[1] + '" fill="#fff"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350">' + s + '</svg>';
  }
  function portrait(cv2, m, f) {
    var fonts = document.fonts ? Promise.all(['32px VGA', '64px VGA', '700 32px PTN'].map(function (x) { return document.fonts.load(x, 'Аa'); })).catch(function () {}) : Promise.resolve();
    return fonts.then(function () { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(scene(m, f)); }); }).then(function (img) {
      var c = cv2.getContext('2d'), p = post(m), y = 1152, rows = []; cv2.width = 1080; cv2.height = 1350; c.drawImage(img, 0, 0, 1080, 1350);
      function wrap(s, max) { var out = ['']; s.split(' ').forEach(function (a) { var i = out.length - 1, n = out[i] ? out[i] + ' ' + a : a; if (out[i] && c.measureText(n).width > max) out.push(a); else out[i] = n; }); return out; }
      function line(s, size, col, lh) { // строки одного абзаца примерно равной длины
        c.font = size + 'px VGA'; var n = wrap(s, 940).length, max = c.measureText(s).width / n; while (wrap(s, max).length > n) max += 16;
        wrap(s, max).forEach(function (t) { rows.push([t, size, col, lh]); y -= lh / 2; });
      }
      c.beginPath(); c.roundRect(34, 966, 1012, 420, 30); c.fillStyle = '#0000a8'; c.fill(); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.strokeStyle = '#54fcfc'; c.lineWidth = 3; c.strokeRect(58, 990, 964, 420); c.strokeRect(65, 997, 950, 420);
      c.textAlign = 'center'; c.textBaseline = 'middle'; line(p.t, p.t.length > 26 ? 48 : 64, '#fcfc54', 64); line(p.s, 48, '#fff', 52); line(' ', 16, '', 12);
      [made(m)].concat(['eyeA', 'nose'].filter(function (k) { return m.it[k]; }).map(function (k) { return L(LABEL[k]) + ': ' + name(k, m.it[k][0]); })).forEach(function (s) { line(s, 32, '#54fcfc', 38); });
      rows.concat([['devcats.netlify.app', 32, '#fff', 0]]).forEach(function (q) { c.font = q[1] + 'px VGA'; c.fillStyle = q[2] || '#fff'; if (!q[3]) y = 1319; c.fillText(q[0], 540, y + q[3] / 2); y += q[3]; }); return cv2;
    });
  }
  function card() {
    var d = el('dialog', 'sn-dlg', document.body), sure = false, m = me, f = Math.min(melt, .98), p = post(m), k, b;
    d.innerHTML = '<canvas width="1080" height="1350" role="img"></canvas><form method="dialog"><button class="key k-hit" type="button" autofocus>' + w('share') + '</button>' + '<button class="key" type="button">' + w(!guest ? 'again' : mem.snow ? 'back' : 'mine') + '</button>' + '<button class="key" aria-label="' + w('close') + '">×</button></form>';
    k = d.firstChild; k.setAttribute('aria-label', p.t + '. ' + p.s + '. ' + made(m)); b = d.querySelectorAll('button'); portrait(k, m, f);
    b[0].addEventListener('click', function () { var u = D.base() + 'c/' + (D.lang() === 'en' ? 'en/' : '') + 'snow.html#' + pack(m); snd.click(); Card.blob(k).then(function (x) { return D.sendFile(x, 'devcats-snow.png', w('text', { n: p.t }), u); }).catch(function () { D.copy(u, D.t('copied')); }); });
    b[1].addEventListener('click', function () { if (!sure && !guest) { sure = true; this.textContent = w('sure'); return; } d.close(); crash(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); d.addEventListener('close', function () { d.remove(); hidden(); }); d.showModal(); hidden();
  }
  function crash() { // обратно в сугроб; за гостем стоял свой, если он был
    var i, own = !guest; for (i = 0; i < 12; i++) put(F, (fx + rnd(-50, 50)) / CELL, 420); for (i = 0; i < 40; i++) crumb(fx + rnd(-50, 50), -rnd(20, 200), rnd(-240, 240), -rnd(0, 200), rnd(3, 7));
    junk.slice().forEach(function (j) { j.el.remove(); }); junk = []; me = null; named = guest = false; melt = 0;
    if (own) { delete mem.snow; D.save(); } else { history.replaceState(history.state, '', location.href.replace(/([?&])snow=1[0-9a-z]*&?/, '$1').replace(/[?&](?=#|$)/, '')); restore(); }
    hinted = told = false; paintMe(); seat(); thump(.6); if (!me) { if (open) later(1500, hint); else setOpen(true); } wake();
  }

  /* ---------- такт ---------- */
  var raf = 0, last2 = 0, paused = false, timers = {}, tn = 0, odd = 0;
  function later(ms, fn) { var id = ++tn; timers[id] = setTimeout(function run() { if (paused) { timers[id] = setTimeout(run, 600); return; } delete timers[id]; if (root) fn(); }, ms); }
  function tick(ms) {
    var dt = Math.min(.034, (ms - last2) / 1000 || .016), i; last2 = ms; odd ^= 1;
    fly(dt); moveBalls(dt); moveMe(dt); movePaw(dt); relax(F, dt); if (C) relax(C, dt);
    if (F.d && (odd || ptr)) show(F, g.fe, 11); if (C && C.d && odd) show(C, C.e, 5);
    if (odd) for (i = 0; i < ledges.length; i++) if (ledges[i].d) { if (!ledges[i].e) ledges[i].e = strips(g.l, 'translate(' + f1(ledges[i].ox) + ' ' + f1(ledges[i].oy) + ')'); show(ledges[i], ledges[i].e, 6); }
    for (i = 0; i < balls.length; i++) look(balls[i]); paint();
    raf = !paused && (open && !still || fl.length || cr.length || ptr || pw || jq || jv || ear || F.d || Math.abs(goalX - fx) > .3 && me || balls.some(function (b) { return b.st !== 'free' || b.v || b.goal != null || Math.abs(b.sq) > .004; })) ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf && root && !paused) { last2 = performance.now(); raf = requestAnimationFrame(tick); } }
  function pause(v) { if (!root || v === paused) return; paused = v; root.classList.toggle('off', v); back.classList.toggle('off', v); if (v) { cancelAnimationFrame(raf); raf = 0; letGo(); blow(false); } else { blow(open); wake(); } }
  function hidden() { pause(document.hidden || room.classList.contains('off') || !!document.querySelector('dialog[open]')); }

  function mount() {
    if (root) return; var s;
    back = el('div', 'sn-win'); back.innerHTML = '<div class="sn-out" aria-hidden="true"></div><svg class="sn-frame" aria-hidden="true"></svg><button class="sn-vent" type="button" aria-pressed="false"><b><s></s></b></button>'; room.insertBefore(back, room.firstChild);
    root = el('div', 'sn' + (still ? ' still' : '')); root.innerHTML = '<i style="position:absolute;width:var(--cw)"></i><div class="sn-pad"></div><svg class="sn-v" aria-hidden="true"><g><g></g><g></g><g></g><g></g><g></g><g></g></g></svg><canvas></canvas><button class="sn-do" type="button"></button><button class="sn-tag" type="button" hidden><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M8 11V2M4.500 5L8 1.600 11.500 5M4 8H2v8h12V8h-2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></button><button class="sn-tag sn-own" type="button" hidden></button>';
    room.insertBefore(root, room.querySelector('.stage').nextSibling);
    probe = root.firstChild; pad = root.querySelector('.sn-pad'); tag = root.querySelector('.sn-tag'); own = root.querySelector('.sn-own'); doer = root.querySelector('.sn-do'); vent = back.querySelector('.sn-vent'); cv = root.querySelector('canvas'); ctx = cv.getContext('2d');
    g.svg = root.querySelector('.sn-v'); g.u = g.svg.firstChild; s = g.u.childNodes; g.l = s[0]; g.c = s[1]; g.f = s[2]; g.b = s[3]; g.j = s[4]; g.p = s[5]; g.f.innerHTML = '<path class="hot" fill="none"/><g></g>'; bed = document.createElementNS(NS, 'svg'); bed.setAttribute('class', 'sn-bed'); g.s = document.createElementNS(NS, 'g'); bed.appendChild(g.s); room.querySelector('.monitor').appendChild(bed); g.fe = strips(g.s);
    paused = false; measure(); balls.forEach(function (b) { b.st = 'free'; b.v = 0; dress(b); }); junk.forEach(function (j) { j.st = 'lid'; j.y = 0; g.j.appendChild(j.el); drawJunk(j); }); F.d = 1; root.classList.toggle('live', !!me || balls.length > 0 || amount() > 1);
    root.addEventListener('pointerdown', down); root.addEventListener('pointermove', move); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); room.addEventListener('click', swallow, true); [pad, g.svg].forEach(function (e) { e.addEventListener('click', swallow); }); // со своим click снег для телефона тоже «кнопка», и палец не уводит к соседней
    vent.addEventListener('click', function () { snd.click(); byHand(!open); }); doer.addEventListener('click', step); tag.addEventListener('click', function () { snd.click(); card(); }); own.addEventListener('click', function () { snd.click(); crash(); });
    catEl.addEventListener('pointermove', brush); document.addEventListener('visibilitychange', hidden); document.addEventListener('focusin', hidden); document.addEventListener('close', hidden, true);
    paintMe(); seat(true); wake();
    // пока своего кота нет, форточку распахивает ветром: при каждом заходе на сайт и если ушли в игру, не долепив
    if (!mem.shut && (guest || !mem.built && !me) && (!came || left)) later(guest ? 3800 : 2600, function gale() { if (D.decor && D.decor.busy()) return later(3000, gale); if (!open) { if (snd.on()) snd.noise(.4, 300, .4); setOpen(true); } }); // во время салюта не до сквозняка
    came = true; left = false; if (me && !named && junk.length) nag(6000); else if (!me && balls.length) later(9500, nudge);
    if (me) { later(1200, function () { if (melt >= 1) D.bubble(w('pool'), 2600); else if (guest) says(w('guest')); else if (melt > .08) says(L(W.wet[0])); }); later(rnd(14000, 24000), jealous); if (IT.some(function (k) { return !me.it[k]; })) later(3000, offer); if (me.it.eyeA && me.it.eyeA[0] === 4) later(4000, crawl); }
  }
  function unmount() {
    if (!root) return; letGo(); cancelAnimationFrame(raf); raf = 0; room.removeEventListener('click', swallow, true); Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); }); timers = {}; clearTimeout(says.t); blow(false); left = open; open = false; hinted = false; ptr = pw = null; pq = []; C = null; maskN++; seatTo = null; fl = []; cr = []; hadDots = false;
    catEl.removeEventListener('pointermove', brush); document.removeEventListener('visibilitychange', hidden); document.removeEventListener('focusin', hidden); document.removeEventListener('close', hidden, true); catEl.classList.remove('seated', 'moving', 'brr', 'shk'); root.remove(); back.remove(); bed.remove(); root = back = bed = null; ledges = [];
  }

  /* ---------- вернулся: сколько его не было, на столько и подтаял ---------- */
  function restore() {
    var q = /[?&]snow=(1[0-9a-z]{122})(?:&|$)/.exec(location.search), s = mem.snow, h;
    me = q && unpack(q[1]); if (me) { guest = named = true; return; }
    me = s && unpack(s.c); if (!me) return; named = true; mem.built = 1;
    h = Math.max(0, Date.now() / 36e5 - s.t / 60); melt = lim((s.m || 0) / 100 + h / 168 * (me.it.hat && me.it.hat[0] === 0 ? .5 : 1), 0, 1); s.m = Math.round(melt * 100); s.t = Math.round(Date.now() / 6e4); D.save();
  }
  restore();
  D.on('mode', function (m) { if (m === 'cat' && Season.on) { if (root) hidden(); else mount(); } else unmount(); });
  D.on('off', function () { pause(true); });
  D.on('cat', function (s) { shown = s; if (!root || D.mode() !== 'cat') return; hidden(); if (C) dropCat(.6); maskN++; C = null; g.c.innerHTML = ''; seat(true); if (open) later(520, mask); });
  D.on('resize', function () { if (root) { measure(); seat(true); paintMe(); if (open) later(300, mask); wake(); } });
  D.on('lang', function () { if (root) paintMe(); });
  D.on('sound', function () { if (root) blow(open && !paused); });
  D.snow = { open: function (v) { setOpen(v !== false); }, state: function () { return { open: open, me: me, melt: melt, named: named, balls: balls.map(function (b) { return { x: b.x, y: b.y, r: b.r, st: b.st }; }), junk: junk.map(function (j) { return { k: j.k, v: j.v, x: j.x, y: j.y, st: j.st }; }), snow: F && amount(), u: u, lx: lx, ly: ly, LU: LU, fx: fx, spot: spot, raf: !!raf, fl: fl.length }; }, portrait: portrait, unpack: unpack, pack: pack, stop: unmount, rect: function () { var e = root && me && melt < 1 && g.f.lastChild; return e ? e.getBoundingClientRect() : null; } };
  if (D.mode() === 'cat') mount();
})();
