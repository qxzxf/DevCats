/* Рисовалка котов. Никаких картинок: поза + окрас → строка SVG.
   Система координат: крышка монитора — линия y=230, центр x=240.
   Всё, что ниже 230, свисает на экран. */
(function (root) {
  'use strict';

  var INK = '#211b28';

  var COATS = {
    ginger:  { ru: 'рыжий',        en: 'ginger',       base: '#e98a34', dark: '#bf5f17', belly: '#ffe3bd', eye: '#a5c94a', kind: 'tabby', w: 16 },
    tabby:   { ru: 'полосатый',    en: 'tabby',        base: '#9b8f86', dark: '#5d534e', belly: '#e9e0d4', eye: '#d9b43a', kind: 'tabby', w: 16 },
    black:   { ru: 'чёрный',       en: 'black',        base: '#39333f', dark: '#39333f', belly: '#39333f', eye: '#f2c230', line: '#77707f', kind: 'solid', w: 12 },
    tux:     { ru: 'в смокинге',   en: 'tuxedo',       base: '#39333f', dark: '#39333f', belly: '#fbf7ef', eye: '#8fc866', line: '#77707f', kind: 'tux', w: 13 },
    white:   { ru: 'белый',        en: 'white',        base: '#f7f2e8', dark: '#e0d7c8', belly: '#f7f2e8', eye: '#5fb0dd', eye2: '#e0a92e', kind: 'solid', w: 9 },
    british: { ru: 'британец',     en: 'british blue', base: '#8492a6', dark: '#6c798d', belly: '#8492a6', eye: '#ee9d2b', kind: 'solid', w: 10 },
    calico:  { ru: 'трёхцветная',  en: 'calico',       base: '#fbf5ea', dark: '#e78936', belly: '#fbf5ea', eye: '#93bd55', spot: '#40363f', kind: 'patch', w: 10 },
    siam:    { ru: 'сиамский',     en: 'siamese',      base: '#ecdcc0', dark: '#5d4438', belly: '#f6ecd9', eye: '#4a9fe0', kind: 'point', w: 9 },
    sphynx:  { ru: 'лысый',        en: 'sphynx',       base: '#e9b3a2', dark: '#cf8f7e', belly: '#f2c8ba', eye: '#77c7c0', kind: 'bald', w: 3, rare: 1 },
    norton:  { ru: 'синий экран',  en: 'blue screen',  base: '#1c2bd0', dark: '#1019a0', belly: '#58e6e6', eye: '#ffff55', line: '#7f8cff', kind: 'tabby', w: 2, rare: 1 }
  };

  var uid = 0;
  function id() { return 'c' + (++uid).toString(36); }
  function ln(c) { return c.line || INK; }

  /* ---------- кирпичики ---------- */

  function shape(d, c, marks, fill) {
    var k = id();
    return '<path d="' + d + '" fill="' + (fill || c.base) + '"/>' +
      (marks ? '<clipPath id="' + k + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + k + ')">' + marks + '</g>' : '') +
      '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  function stroke(d, col, w) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function limb(d, w, c, tip, dash) {
    return stroke(d, INK, w + 10) + stroke(d, c.base, w) +
      (dash ? '<path d="' + d + '" fill="none" stroke="' + c.dark + '" stroke-width="' + w + '" stroke-dasharray="6 11" stroke-dashoffset="-8"/>' : '') + (tip || '');
  }
  function sockColor(c) { return c.kind === 'tux' ? c.belly : c.kind === 'point' ? c.dark : c.kind === 'tabby' ? c.belly : c.base; }
  function paw(x, y, c, rot) {
    var l = c.kind === 'tux' || c.kind === 'point' && 0 ? INK : (sockColor(c) === c.belly && c.kind !== 'solid' ? INK : ln(c));
    if (c.kind === 'point') l = '#c9ab94';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')">' +
      '<ellipse rx="17" ry="12.5" fill="' + sockColor(c) + '" stroke="' + INK + '" stroke-width="5"/>' +
      stroke('M-5 3v7M5 3v7', l, 3) + '</g>';
  }
  /* лапа, свисающая с края */
  function dangle(x, y, len, c, bend) {
    bend = bend || 0;
    return limb('M' + x + ' ' + y + 'q' + bend + ' ' + len * .5 + ' ' + bend + ' ' + len, 19, c) + paw(x + bend, y + len + 2, c);
  }

  function tailD(p, t) {
    var a = Math.sin(t) , b = Math.sin(t - 1), x = p[0], y = p[1], dx = p[2], dy = p[3], s = p[4] || 14;
    return 'M' + x + ' ' + y + 'C' + (x + dx * .85).toFixed(1) + ' ' + (y + dy * .05).toFixed(1) + ' ' +
      (x + dx * .55 + a * s * .5).toFixed(1) + ' ' + (y + dy * .62).toFixed(1) + ' ' +
      (x + dx + b * s).toFixed(1) + ' ' + (y + dy + Math.abs(b) * -4).toFixed(1);
  }
  function tail(x, y, dx, dy, c, s, w) {
    var p = [x, y, dx, dy, s || 14], d = tailD(p, .6), W = w || 17;
    var col = c.kind === 'point' ? c.dark : c.kind === 'patch' ? c.dark : c.base;
    if (c.kind === 'bald') W *= .55;
    return '<g class="tail" data-tail="' + p.join(',') + '">' + stroke(d, INK, W + 10) + stroke(d, col, W) +
      (c.kind === 'tabby' ? '<path d="' + d + '" fill="none" stroke="' + c.dark + '" stroke-width="' + W + '" stroke-dasharray="7 13" stroke-dashoffset="-14"/>' : '') + '</g>';
  }

  /* рисунок шерсти внутри бокса */
  function fur(c, x, y, w, h) {
    var s = '', i, X;
    if (c.kind === 'tabby') {
      for (i = 0; i < 5; i++) {
        X = x + w * (.2 + i * .17);
        s += '<path d="M' + (X - 7) + ' ' + (y - 6) + 'q' + (i < 2 ? 16 : 4) + ' ' + h * .25 + ' ' + (i < 2 ? 8 : -2) + ' ' + h * (.42 + (i % 2) * .12) + 'q' + 12 + ' ' + (-h * .2) + ' ' + 14 + ' ' + (-h * .56) + 'z" fill="' + c.dark + '"/>';
      }
    } else if (c.kind === 'patch') {
      s += '<ellipse cx="' + (x + w * .72) + '" cy="' + (y + h * .2) + '" rx="' + w * .24 + '" ry="' + h * .42 + '" fill="' + c.dark + '" transform="rotate(12 ' + (x + w * .7) + ' ' + y + ')"/>' +
        '<ellipse cx="' + (x + w * .3) + '" cy="' + (y + h * .62) + '" rx="' + w * .17 + '" ry="' + h * .3 + '" fill="' + c.spot + '"/>';
    } else if (c.kind === 'bald') {
      for (i = 0; i < 4; i++) s += stroke('M' + (x + w * (.35 + i * .13)) + ' ' + (y + h * .15) + 'q14 ' + h * .2 + ' 4 ' + h * .42, c.dark, 3);
    } else if (c.kind === 'point') {
      s += '<ellipse cx="' + (x + w) + '" cy="' + (y + h * .8) + '" rx="' + w * .2 + '" ry="' + h * .5 + '" fill="' + c.dark + '" opacity=".28"/>';
    }
    return s;
  }
  function bib(c, x, y, rx, ry) {
    if (c.belly === c.base) return '';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c.belly + '"/>';
  }

  /* ---------- вещи: за дежурства и для подозреваемых ---------- */
  function k5(d, f) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>'; }
  var ACC = {
    bell: function () { return stroke('M-37 43Q0 61 37 43', INK, 14) + stroke('M-37 43Q0 61 37 43', '#d4223c', 6) + '<circle cx="0" cy="61" r="10" fill="#ffd12e" stroke="' + INK + '" stroke-width="4"/><path d="M-5 62h10M0 62v5" stroke="' + INK + '" stroke-width="3"/>'; },
    scarf: function () { return k5('M12 54L34 98L16 104L-2 60Z', '#2f6fd0') + k5('M-46 34Q0 60 46 34L42 54Q0 78 -42 54Z', '#3f82e6') + stroke('M-22 47l3 17M18 48l-2 18', '#fff', 4); },
    phones: function () { return stroke('M-60 6Q-60 -66 0 -66Q60 -66 60 6', INK, 14) + stroke('M-60 6Q-60 -66 0 -66Q60 -66 60 6', '#4c5563', 6) + k5('M-74 -10q18 -4 18 6v22q0 10 -18 6z', '#e4502f') + k5('M74 -10q-18 -4 -18 6v22q0 10 18 6z', '#e4502f'); },
    crown: function () { return k5('M-28 -40L-34 -76L-15 -58L0 -84L15 -58L34 -76L28 -40Q0 -48 -28 -40Z', '#ffd12e') + '<circle cx="0" cy="-54" r="5" fill="#d4223c"/>'; },
    glasses: function () { return '<g fill="#fff" fill-opacity=".3" stroke="' + INK + '" stroke-width="5"><circle cx="-25" cy="5" r="20"/><circle cx="25" cy="5" r="20"/><path d="M-5 3q5 -5 10 0M-45 2l-14 -5M45 2l14 -5" fill="none"/></g>'; },
    bow: function () { return '<g transform="translate(36 -46) rotate(24)">' + k5('M0 0L-24 -14V14ZM0 0L24 -14V14Z', '#ff5f8f') + '<circle r="7" fill="#ff5f8f" stroke="' + INK + '" stroke-width="4.5"/></g>'; },
    /* колпак сидит между ушами, кончик завален над правым: ни ухо, ни глаза не закрыты */
    santa: function () { return k5('M-24 -44C-23 -64 -13 -87 6 -88C18 -89 28 -85 35 -77C25 -78 19 -72 20 -62Q21 -52 24 -44Z', '#d4223c') + stroke('M20 -63q-7 -8 -15 -9', '#8f1528', 3.5) + '<g class="pom"><circle cx="38" cy="-75" r="9" fill="#fffdf4" stroke="' + INK + '" stroke-width="4.5"/></g>' + stroke('M-23 -41Q0 -50 23 -41', INK, 19) + stroke('M-23 -41Q0 -50 23 -41', '#fffdf4', 10); }
  };
  var wear = null; // достаётся первой нарисованной голове

  /* ---------- голова ---------- */

  var HEAD = 'M-54 -6 L-53 -51 Q-51 -62 -42 -55 L-20 -39 Q0 -44 20 -39 L42 -55 Q51 -62 53 -51 L54 -6 Q66 10 59 25 Q46 49 0 49 Q-46 49 -59 25 Q-66 10 -54 -6Z';
  var HEAD_BALD = 'M-46 -4 L-68 -48 Q-70 -62 -57 -57 L-20 -36 Q0 -42 20 -36 L57 -57 Q70 -62 68 -48 L46 -4 Q56 12 48 26 Q34 50 0 50 Q-34 50 -48 26 Q-56 12 -46 -4Z';

  function eye(x, kind, c, second) {
    var skin = c.kind === 'point' ? c.dark : c.base;
    var col = second && c.eye2 ? c.eye2 : c.eye, l = ln(c), k, side = x < 0 ? -1 : 1;
    if (kind === 'closed') return stroke('M' + (x - 12) + ' 4q12 11 24 0', l, 4.5);
    if (kind === 'happy') return stroke('M' + (x - 12) + ' 9q12 -16 24 0', l, 4.5);
    if (kind === 'x') return stroke('M' + (x - 9) + ' -4l18 18m0 -18l-18 18', l, 5);
    if (kind === 'dizzy') return '<circle cx="' + x + '" cy="4" r="14" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      stroke('M' + x + ' 4q4 -4 5 1t-7 5t-7 -8t13 -7', INK, 2.6);
    var rx = kind === 'wide' ? 15.5 : 13, ry = kind === 'wide' ? 16.5 : 13.5;
    var px = kind === 'wide' ? 5 : kind === 'big' ? 9.5 : 4.4, py = kind === 'wide' ? 5.5 : kind === 'big' ? 10.5 : 10;
    k = id();
    var lid = '';
    if (kind === 'half') lid = '<path d="M' + (x - 18) + ' -18h36v20h-36z" fill="' + skin + '"/>' + stroke('M' + (x - 13) + ' 2h26', INK, 4.5);
    if (kind === 'squint') lid = '<path d="M' + (x - 18) + ' -18h36v19h-36z" fill="' + skin + '"/><path d="M' + (x - 18) + ' 11h36v10h-36z" fill="' + skin + '"/>' + stroke('M' + (x - 13) + ' 1h26M' + (x - 11) + ' 11h22', INK, 4);
    if (kind === 'angry') lid = '<path d="M' + (x - 18) + ' ' + (4 + side * 7 - 11) + 'L' + (x + 18) + ' ' + (4 - side * 7 - 11) + 'V-24H' + (x - 18) + 'z" fill="' + skin + '"/>' +
      stroke('M' + (x - 15) + ' ' + (-6 + (side < 0 ? -5 : 6)) + 'L' + (x + 15) + ' ' + (-6 + (side < 0 ? 6 : -5)), INK, 5);
    if (kind === 'sad') lid = '<path d="M' + (x - 18) + ' ' + (side < 0 ? 3 : -8) + 'L' + (x + 18) + ' ' + (side < 0 ? -8 : 3) + 'V-24H' + (x - 18) + 'z" fill="' + skin + '"/>' +
      stroke('M' + (x - 14) + ' ' + (side < 0 ? 2 : -7) + 'L' + (x + 14) + ' ' + (side < 0 ? -7 : 2), l === INK ? INK : l, 4);
    return '<clipPath id="' + k + '"><ellipse cx="' + x + '" cy="4" rx="' + rx + '" ry="' + ry + '"/></clipPath>' +
      '<g class="eye"><ellipse cx="' + x + '" cy="4" rx="' + rx + '" ry="' + ry + '" fill="' + (kind === 'wide' ? '#fffdf5' : col) + '"/>' +
      '<g clip-path="url(#' + k + ')"><g class="pupil">' +
      (kind === 'wide' ? '<circle cx="' + x + '" cy="4" r="8.5" fill="' + col + '"/>' : '') +
      '<ellipse cx="' + x + '" cy="4" rx="' + px + '" ry="' + py + '" fill="#17121c"/><circle cx="' + (x + 3) + '" cy="-1" r="2.6" fill="#fff"/></g>' + lid + '</g>' +
      '<ellipse cx="' + x + '" cy="4" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '</g>';
  }

  function mouth(m, c, onBelly) {
    var l = onBelly ? INK : ln(c);
    switch (m) {
      case 'flat': return stroke('M0 23v5M-11 30h22', l, 3.6);
      case 'sad': return stroke('M0 23v4M-12 34q12 -12 24 0', l, 3.6);
      case 'o': return '<ellipse cx="0" cy="33" rx="8" ry="10" fill="#7a2433" stroke="' + INK + '" stroke-width="3.6"/>';
      case 'yell': return '<path d="M-17 26Q0 20 17 26Q15 45 0 45Q-15 45 -17 26Z" fill="#7a2433" stroke="' + INK + '" stroke-width="3.6"/><path d="M-12 26l4 8 4 -9M4 25l4 9 4 -8" fill="#fff"/><path d="M-7 41q7 -7 14 0q-7 4 -14 0" fill="#f08a95"/>';
      case 'fang': return stroke('M0 23v4M-13 26q6 8 13 1q7 7 13 -1', l, 3.6) + '<path d="M-10 29l3 8 3 -7M4 30l3 7 3 -8" fill="#fff" stroke="' + INK + '" stroke-width="2"/>';
      case 'smile': return stroke('M0 23v3M-16 24q8 12 16 3q8 9 16 -3', l, 3.6);
      case 'blep': return '<path d="M-6 29q0 13 6 13t6 -13z" fill="#f08a95" stroke="' + INK + '" stroke-width="3"/>' + stroke('M0 23v4M-12 26q6 7 12 1q6 6 12 -1', l, 3.6);
      default: return stroke('M0 23v4M-12 26q6 7 12 1q6 6 12 -1', l, 3.6);
    }
  }

  function head(x, y, c, o) {
    o = o || {};
    var acc = ''; if (wear && !o.back) { acc = ACC[wear](); wear = null; }
    var bald = c.kind === 'bald', d = bald ? HEAD_BALD : HEAD, m = '', e = o.eyes || 'open', muzzle = c.belly !== c.base || c.kind === 'tux';
    if (c.kind === 'tabby') m += '<path d="M-5 -46h10l-3 26h-4zM-23 -42h9l3 20h-5zM14 -42h9l-7 20h-5zM-70 4l22 4 -1 5 -22 3zM-70 20l24 -1 1 5 -22 7zM70 4l-22 4 1 5 22 3zM70 20l-24 -1 -1 5 22 7z" fill="' + c.dark + '"/>';
    if (c.kind === 'patch') m += '<path d="M-70 -70H-4Q-6 -10 -26 10T-70 20Z" fill="' + c.dark + '"/><path d="M70 -70H26Q26 -30 46 -12L70 -4Z" fill="' + c.spot + '"/>';
    if (c.kind === 'point') m += '<ellipse cx="0" cy="18" rx="35" ry="31" fill="' + c.dark + '" opacity=".9"/><path d="M-70 -70h44l-6 28 -38 20zM70 -70h-44l6 28 38 20z" fill="' + c.dark + '"/>';
    if (c.kind === 'tux') m += '<path d="M0 -14Q-9 8 -30 24Q-40 60 0 60Q40 60 30 24Q9 8 0 -14Z" fill="' + c.belly + '"/>';
    else if (muzzle && c.kind !== 'point') m += '<ellipse cx="0" cy="31" rx="27" ry="18" fill="' + c.belly + '"/>';
    if (bald) m += stroke('M-16 -30q16 7 32 0M-12 -21q12 6 24 0M-40 24q8 4 6 12M40 24q-8 4 -6 12', c.dark, 3);
    if (o.shade) m += '<rect x="-80" y="' + o.shade + '" width="160" height="90" fill="#0b1470" opacity=".25"/>';
    var inner = c.kind === 'point' ? '#8a6a5c' : c.kind === 'norton' ? c.belly : c.base === '#39333f' ? '#6d5563' : '#f0a59c';
    var ears = bald ? '<path d="M-60 -49L-46 -17L-28 -32ZM60 -49L46 -17L28 -32Z" fill="' + inner + '"/>' :
      '<path d="M-46 -47L-46 -22L-28 -34ZM46 -47L46 -22L28 -34Z" fill="' + inner + '"/>';
    var nose = c.kind === 'point' ? '#2e211d' : c.base === '#39333f' ? '#d9808a' : '#e2737c';
    var wl = c.line && c.kind !== 'tux' ? c.line : INK, face = '';
    if (!o.back) {
      face = '<g class="face">' + eye(-25, o.eyeL || e, c) + eye(25, o.eyeR || e, c, 1) +
        '<path d="M-6 15h12q1 1 -6 8q-7 -7 -6 -8z" fill="' + nose + '" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        (c.kind === 'point' ? mouth(o.mouth, { line: '#e8cdb4' }) : mouth(o.mouth, c, muzzle)) + '</g>' +
        (bald ? '' : stroke('M-46 24l-29 -5M-46 31l-28 5M46 24l29 -5M46 31l28 5', wl, 2.2));
    } else {
      face = c.kind === 'tabby' ? '<path d="M-6 -44h12l-4 60h-4zM-26 -40h9l3 40h-5zM17 -40h9l-7 40h-5z" fill="' + c.dark + '"/>' : '';
      ears = '';
    }
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (o.rot || 0) + ') scale(' + (o.s || 1) + ')"><g class="head">' +
      shape(d, c, m) + ears + face + (o.over || '') + acc + '</g></g>';
  }

  /* ---------- позы ---------- */

  var LOAF = 'M118 230Q106 168 176 146Q258 122 330 148Q388 172 376 230Z';
  var SIT = 'M180 230Q158 176 202 116L278 116Q322 176 300 230Z';

  function sitBody(c) {
    return shape(SIT, c, fur(c, 168, 116, 144, 116) + bib(c, 240, 158, 27, 48)) +
      stroke('M240 186v40', ln(c.kind === 'tux' ? {} : c), 4) + paw(220, 224, c) + paw(260, 224, c);
  }
  function text(x, y, s, size, col, extra) {
    return '<text x="' + x + '" y="' + y + '" font-family="PTN,\'PT Sans Narrow\',\'Arial Narrow\',sans-serif" font-weight="700" font-size="' + size + '" fill="' + col + '" text-anchor="middle" ' + (extra || '') + '>' + s + '</text>';
  }
  function mug(x, y, r, label) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (r || 0) + ')"><g class="mug">' +
      stroke('M22 -34q22 0 20 14t-22 12', INK, 14) + stroke('M22 -34q22 0 20 14t-22 12', '#f4efe2', 5) +
      '<path d="M-24 -46h48l-3 42q-21 8 -42 0z" fill="#f4efe2" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M-21 -30h42l-1 11h-40z" fill="#c9302c"/>' +
      '<ellipse cx="0" cy="-46" rx="24" ry="6" fill="#4b2b1a" stroke="' + INK + '" stroke-width="5"/></g></g>';
  }

  var POSES = {
    loaf: function (c) {
      return tail(352, 216, 40, 86, c) + shape(LOAF, c, fur(c, 170, 142, 200, 90) + bib(c, 168, 214, 40, 30)) +
        paw(150, 224, c) + paw(190, 224, c) + head(172, 138, c, { eyes: 'half' });
    },
    sleep: function (c) {
      return tail(366, 214, 34, 96, c, 8) + shape('M100 230Q104 180 190 172Q320 156 374 190Q394 212 388 230Z', c, fur(c, 170, 168, 220, 64)) +
        dangle(222, 226, 46, c, -4) + dangle(300, 226, 38, c, 5) + head(142, 192, c, { eyes: 'closed', rot: -9, mouth: 'blep' }) +
        '<g class="zzz">' + text(206, 122, 'z', 30, INK) + text(232, 96, 'z', 40, INK) + text(266, 62, 'Z', 54, INK) + '</g>';
    },
    judge: function (c) {
      return tail(290, 216, 70, 74, c) + sitBody(c) + head(240, 92, c, { eyes: 'squint', mouth: 'flat' });
    },
    stare: function (c) {
      return tail(290, 216, 70, 74, c, 4) + sitBody(c) + head(240, 92, c, { eyes: 'big' });
    },
    panic: function (c) {
      var back = 'M134 230Q142 190 140 160Q132 120 158 104l2 -20 14 10 6 -22 16 14 8 -22 16 16 12 -20 14 20 16 -16 10 22 18 -10 4 22 18 -4 0 22 14 4Q344 160 342 180L352 230H318Q314 196 300 180Q250 156 200 180Q176 196 170 230Z';
      return '<path d="M322 128Q372 100 356 34l12 10 0 -20 14 14 4 -20 12 20 12 -10 -2 22 14 0 -10 16 10 10 -16 6 4 16 -16 0Q386 146 334 164Z" fill="' + (c.kind === 'point' ? c.dark : c.base) + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" class="puff"/>' +
        '<g class="shake">' + shape(back, c, fur(c, 170, 78, 160, 110)) + paw(152, 224, c) + paw(335, 224, c) + head(140, 118, c, { eyes: 'wide', mouth: 'yell' }) + '</g>';
    },
    push: function (c) {
      return tail(196, 218, -70, 72, c) + mug(408, 232, 9) + sitBody(c) +
        limb('M282 158Q330 152 372 196', 20, c) + paw(376, 200, c, 48) + head(236, 92, c, { eyes: 'half', mouth: 'flat', rot: 4 });
    },
    butt: function (c) {
      return shape('M166 230Q146 168 204 112L276 112Q334 168 314 230Z', c, (c.kind === 'tabby' ? '<path d="M234 100h12v110h-12zM205 130q-10 40 -30 50v-16q12-14 18-40zM275 130q10 40 30 50v-16q-12-14-18-40z" fill="' + c.dark + '"/>' : fur(c, 150, 100, 180, 130))) +
        head(240, 90, c, { back: 1 }) + tail(240, 214, 26, 100, c, 26);
    },
    hide: function (c) {
      var k = id();
      return '<clipPath id="' + k + '"><path d="M0 0H480V227H0Z"/></clipPath><g clip-path="url(#' + k + ')">' + head(240, 204, c, { eyes: 'wide' }) + '</g>' +
        paw(158, 226, c) + paw(322, 226, c);
    },
    box: function (c, p) {
      return tail(330, 160, 70, -60, c) + head(232, 122, c, { eyes: 'big' }) +
        '<path d="M128 156l-34 -20 24 -16 40 22zM352 156l34 -20 -24 -16 -40 22z" fill="#b98146" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M126 154H354L346 230H134Z" fill="#d3a066" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M226 157h28v24q-14 -6 -28 0z" fill="#e8cb98"/>' +
        text(240, 212, p || 'docker', 27, INK) + paw(178, 156, c) + paw(296, 156, c);
    },
    liquid: function (c) {
      return shape('M104 224Q120 176 190 164Q300 142 366 190Q388 206 384 236V272Q384 288 372 288T360 272V250Q354 240 346 252V320Q346 338 333 338T320 320V256Q312 242 302 256V282Q302 294 291 294T280 282V252H172V300Q172 316 160 316T148 300V256Q140 244 132 256V266Q132 278 120 278T108 266Q104 250 104 224Z', c, fur(c, 200, 158, 180, 100)) +
        head(214, 212, c, { eyes: 'half', s: 1.12, rot: 3 }) + '<g class="drip"><path d="M333 348q-9 14 0 18t0 -18z" fill="' + c.base + '" stroke="' + INK + '" stroke-width="4"/></g>';
    },
    duel: function (c, p, c2) {
      return tail(94, 214, -44, 78, c) + tail(386, 214, 44, 78, c2) +
        shape('M70 230Q70 160 132 146Q196 150 204 230Z', c, fur(c, 66, 146, 130, 84)) + shape('M410 230Q410 160 348 146Q284 150 276 230Z', c2, fur(c2, 290, 146, 120, 84)) +
        paw(178, 224, c) + paw(302, 224, c2) + head(168, 132, c, { eyes: 'angry', mouth: 'fang', rot: 7 }) + head(312, 132, c2, { eyes: 'angry', mouth: 'yell', rot: -7 });
    },
    kittens: function (c, p, c2, all) {
      var s = '', cs = all, ex = ['open', 'big', 'happy', 'closed', 'wide'], ms = ['', 'blep', 'smile', '', 'o'];
      [0, 1, 2, 3].forEach(function (i) {
        s += '<g transform="translate(' + (66 + i * 88) + ' ' + 230 + ') scale(.62) translate(-240 -230)">' + tail(280, 214, 50, 60, cs[i]) + sitBody(cs[i]) + head(240, 96, cs[i], { eyes: ex[i], mouth: ms[i], s: 1.12 }) + '</g>';
      });
      var k = cs[4];
      return s + '<g transform="translate(420 0)"><g class="swing">' + shape('M-24 262Q-30 320 0 326Q30 320 24 262Z', k, fur(k, -24, 256, 48, 60)) + tail(0, 318, 14, 44, k, 10, 11) +
        limb('M-20 270L-24 234', 13, k) + limb('M20 270L24 234', 13, k) + head(0, 262, k, { eyes: 'wide', mouth: 'o', s: .66 }) + '</g></g>';
    },
    hang: function (c) {
      return tail(352, 200, 50, -90, c) + shape('M134 230Q126 172 200 160Q300 146 350 172Q380 196 368 230Z', c, fur(c, 150, 156, 210, 76)) +
        dangle(150, 224, 40, c, -6) + dangle(330, 224, 40, c, 6) + head(240, 262, c, { eyes: 'big', rot: 180, mouth: 'blep' });
    },
    cable: function (c) {
      return tail(290, 216, 70, 74, c, 4) + sitBody(c) + head(240, 92, c, { eyes: 'dizzy', mouth: 'o' }) +
        [['#2f6fd0', 'M60 226Q130 236 168 190T300 168Q330 190 250 206T190 160Q250 120 320 150T420 226'], ['#d43d3d', 'M90 330Q80 226 150 214T310 206Q330 150 220 140T186 200Q230 236 330 224T404 300'], ['#e8b62a', 'M250 340Q256 250 300 214T290 130Q220 120 196 60T268 26Q330 40 300 90']].map(function (a) {
          return stroke(a[1], INK, 13) + stroke(a[1], a[0], 6);
        }).join('') + '<path d="M394 296h22v26h-22z" fill="#cfd6da" stroke="' + INK + '" stroke-width="4"/><path d="M399 322v-12M405 322v-12M411 322v-12" stroke="#b98f24" stroke-width="3"/>';
    },
    cone: function (c) {
      return tail(290, 216, 70, 74, c, 5) + sitBody(c) +
        '<path d="M150 34Q240 -26 330 34L280 142Q240 160 200 142Z" fill="#dceaf0" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        head(240, 88, c, { eyes: 'sad', mouth: 'sad', s: .9 }) +
        '<path d="M150 34Q168 120 200 142Q240 160 280 142Q312 120 330 34Q324 108 274 128Q240 140 206 128Q156 108 150 34Z" fill="#c3dbe6" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" opacity=".96"/>';
    },
    hunt: function (c) {
      return tail(352, 200, 54, -80, c, 20) + shape(LOAF, c, fur(c, 170, 142, 200, 90)) + paw(136, 224, c) +
        head(186, 168, c, { eyes: 'big', rot: 10 }) + '<g class="bat">' + limb('M262 216Q276 258 262 296', 21, c) + paw(262, 300, c) + '</g>' +
        '<g class="bug"><path d="M306 296l-10 -9M306 306h-12M306 315l-9 8M340 296l10 -9M340 306h12M340 315l9 8M316 288l-5 -11M330 288l5 -11" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><ellipse cx="323" cy="305" rx="17" ry="19" fill="#d43d3d" stroke="' + INK + '" stroke-width="4"/><path d="M323 292v31M308 298q15 -10 30 0" stroke="' + INK + '" stroke-width="3" fill="none"/></g>';
    },
    missing: function () {
      return '<g fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-dasharray="11 10" stroke-linecap="round"><path d="' + SIT + '"/><path d="' + HEAD + '" transform="translate(240 80)" /></g>' +
        text(240, 96, '404', 44, INK) +
        '<g fill="' + INK + '">' + [[330, 218, 60], [362, 205, 70], [394, 220, 62], [430, 206, 72]].map(function (p) {
          return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ') scale(.8)"><ellipse cy="4" rx="8" ry="6.5"/><circle cx="-9" cy="-6" r="3.4"/><circle cx="-3" cy="-10" r="3.4"/><circle cx="4" cy="-10" r="3.4"/><circle cx="10" cy="-6" r="3.4"/></g>';
        }).join('') + '</g>';
    },
    stack: function (c, p, c2, all) {
      var s = '', cs = [c, c2, all[2]];
      [[240, 230, 1, 0, 1], [246, 168, .84, 3, -1], [236, 112, .7, -5, 1]].forEach(function (q, i) {
        var k = cs[i];
        s += '<g transform="translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[3] + ') scale(' + q[2] * q[4] + ' ' + q[2] + ') translate(-240 -230)">' + tail(360, 206, 48, 60, k) +
          shape('M116 230Q104 176 180 164Q262 150 334 166Q388 180 374 230Z', k, fur(k, 170, 160, 200, 70)) + paw(148, 224, k) + paw(188, 224, k) + head(168, 176, k, { eyes: ['closed', 'half', 'wide'][i], mouth: ['flat', '', 'o'][i], s: .84 }) + '</g>';
      });
      return s;
    },
    glitch: function (c) {
      var body = tail(290, 216, 70, 74, c, 2) + sitBody(c) + head(240, 92, c, { eyes: 'open', eyeR: 'x', mouth: 'flat' }), s = '';
      [[-40, 78, 0], [38, 26, 34], [64, 40, 0], [104, 18, -46], [122, 40, 6], [162, 22, 52], [184, 180, 0]].forEach(function (r) {
        var k = id();
        s += '<clipPath id="' + k + '"><rect x="-60" y="' + r[0] + '" width="600" height="' + r[1] + '"/></clipPath><g transform="translate(' + r[2] + ' 0)"' + (r[2] ? ' class="tear"' : '') + '><g clip-path="url(#' + k + ')">' + body + '</g></g>';
      });
      return s + '<path d="M128 66h40v9h-40zM322 112h64v8h-64zM300 170h34v10h-34z" fill="#ff3fa4"/><path d="M120 106h30v8h-30zM330 60h46v7h-46z" fill="#35d5d5"/>';
    },
    senior: function (c) {
      var g = '<g fill="#fff" fill-opacity=".28" stroke="' + INK + '" stroke-width="5"><circle cx="-25" cy="5" r="20"/><circle cx="25" cy="5" r="20"/><path d="M-5 3q5 -5 10 0M-45 2l-14 -5M45 2l14 -5" fill="none"/></g>' +
        '<path d="M-28 32Q-14 24 0 30Q14 24 28 32Q34 62 12 68Q6 84 0 88Q-8 82 -14 68Q-34 60 -28 32Z" fill="#dcd8d2" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' + stroke('M-12 46q2 12 6 18M10 46q-2 12 -5 20', '#a39d95', 3) + stroke('M-9 33q9 6 18 0', INK, 3.4);
      return tail(194, 216, -66, 74, c, 6) + mug(366, 232, 0) + sitBody(c) + head(240, 88, c, { eyes: 'half', over: g });
    },
    laptop: function (c) {
      return tail(330, 214, 62, 72, c) + shape('M156 230Q140 150 200 124H280Q340 150 324 230Z', c, fur(c, 150, 120, 180, 110)) + head(240, 102, c, { eyes: 'wide', mouth: 'flat' }) +
        '<path d="M150 146H330L338 226H142Z" fill="#59606b" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M130 226H350V234H130Z" fill="#7d8591" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="240" cy="184" r="13" fill="#e9e4d8"/><path d="M172 160l34 -4 3 20 -34 4z" fill="#ffd84a"/><path d="M286 192h32v18h-32z" fill="#e4572e"/><path d="M284 160q14 -10 24 0t-10 20t-14 -20" fill="#58c4a5"/><path d="M168 200h26" stroke="#fff" stroke-width="6"/>' + paw(160, 222, c) + paw(320, 222, c);
    },
    long: function (c) {
      return tail(452, 214, 46, 84, c) + shape('M52 230Q44 184 96 176H420Q474 178 470 230H440Q436 212 424 212H110Q98 214 94 230Z', c, fur(c, 90, 172, 200, 60) + fur(c, 250, 172, 200, 60)) +
        paw(74, 224, c) + paw(110, 226, c) + paw(424, 226, c) + paw(456, 224, c) + head(78, 146, c, { eyes: 'open', mouth: 'flat', rot: -4 });
    },
    fat: function (c) {
      return tail(400, 206, 60, 90, c) + shape('M66 232Q28 110 150 66Q240 34 332 66Q452 112 414 232Q240 246 66 232Z', c, fur(c, 90, 44, 310, 170) + bib(c, 240, 190, 84, 62)) +
        paw(120, 230, c) + paw(360, 230, c) + stroke('M172 158q12 12 28 6M308 158q-12 12 -28 6', ln(c), 4) + head(240, 88, c, { eyes: 'half', s: .82, mouth: 'flat' });
    },
    pray: function (c) {
      return tail(290, 216, 70, 74, c, 5) + shape(SIT, c, fur(c, 168, 116, 144, 116) + bib(c, 240, 168, 30, 46)) + paw(206, 226, c, -8) + paw(274, 226, c, 8) + head(240, 86, c, { eyes: 'closed', mouth: '' }) +
        limb('M198 164Q206 190 230 176', 17, c) + limb('M282 164Q274 190 250 176', 17, c) + paw(232, 160, c, -80) + paw(249, 160, c, -100) +
        '<path d="M378 230V176h18v54z" fill="#f0d99a" stroke="' + INK + '" stroke-width="4.5"/><path class="flame" d="M387 172q-14 -14 0 -36q14 22 0 36z" fill="#ff9d2e" stroke="' + INK + '" stroke-width="4"/>';
    },
    belly: function (c) {
      return tail(366, 214, 50, 78, c, 24) + shape('M112 230Q120 172 210 160Q322 150 372 196Q386 216 378 230Z', c, fur(c, 280, 156, 110, 74) + bib(c, 252, 186, 74, 26)) +
        limb('M196 172Q180 136 196 112', 19, c) + paw(197, 108, c, 12) + limb('M238 166Q240 136 262 124', 19, c) + paw(264, 120, c, 30) + limb('M330 176Q338 146 324 126', 21, c) + paw(323, 122, c, -10) +
        head(134, 188, c, { eyes: 'happy', mouth: 'smile', rot: -16 });
    }
  };

  /* детерминированный выбор «других» окрасов для сцен, где котов несколько */
  function others(coat) {
    var keys = Object.keys(COATS).filter(function (k) { return !COATS[k].rare; }), i = Math.max(0, keys.indexOf(coat)), r = [];
    for (var n = 1; n <= 5; n++) r.push(COATS[keys[(i + n * 3) % keys.length]]);
    return r;
  }

  function face(coat, eyes, acc) {
    wear = acc || null;
    var s = head(0, 0, COATS[coat], { eyes: eyes, mouth: eyes === 'wide' ? 'o' : eyes === 'half' ? 'flat' : '' });
    wear = null; return s;
  }
  function draw(pose, coat, prop, acc) {
    wear = ACC[acc] ? acc : null;
    var c = COATS[coat] || COATS.ginger, o = others(coat);
    var out = (POSES[pose] || POSES.loaf)(c, prop, o[0], [c].concat(o));
    wear = null; return out;
  }
  function svg(pose, coat, prop, acc) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -40 600 420" width="1200" height="840">' + draw(pose, coat, prop, acc) + '</svg>';
  }

  root.Cat = { COATS: COATS, POSES: Object.keys(POSES), draw: draw, face: face, svg: svg, tailD: tailD, INK: INK };
})(window);
