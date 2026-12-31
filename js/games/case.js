/* Кто уронил прод. Врёт только виновный, остальные говорят правду */
(function () {
  'use strict';
  var D = window.DevCats, CATS = [
    ['ginger', ['Рыжий', 'Ginger']], ['tabby', ['Полосатый', 'Tabby']], ['black', ['Чёрный', 'Black']], ['tux', ['Смокинг', 'Tux']],
    ['white', ['Белый', 'White']], ['british', ['Британец', 'Brit']], ['siam', ['Сиамский', 'Siamese']]
  ];
  /* вопрос и мотив */
  var CASES = [
    ['Кто запушил прямо в main?', 'Who pushed straight to main?', 'Ветку создавать было лень, а Enter тёплый.', 'Making a branch felt like work, and Enter was warm.'],
    ['Кто удалил таблицу users?', 'Who dropped the users table?', 'Думал, что это тестовая база. В консоли они на одно лицо.', 'He thought it was staging. The prompts looked the same.'],
    ['Кто выключил мониторинг?', 'Who turned off monitoring?', 'Алерты мешали спать. Теперь спят все, включая сервер.', 'The alerts kept waking him up. Now everyone sleeps, the server included.'],
    ['Кто закоммитил .env?', 'Who committed the .env?', 'Написал git add . и пошёл есть.', 'He typed git add . and went to eat.'],
    ['Кто лёг на Enter во время деплоя?', 'Who lay down on Enter mid-deploy?', 'Скрипт спросил «Вы уверены?» 412 раз. Он был уверен.', 'The script asked “Are you sure?” 412 times. He was.'],
    ['Кто поставил !important на весь сайт?', 'Who put !important on the whole site?', 'Хотел сдвинуть одну кнопку. Сдвинул всё, кроме неё.', 'He wanted to move one button. Everything moved except that button.'],
    ['Кто отключил тесты «на минутку»?', 'Who disabled the tests “for a minute”?', 'Минутка началась в марте.', 'The minute began in March.'],
    ['Кто обновил Node в пятницу?', 'Who updated Node on a Friday?', 'В терминале было написано «доступна новая версия». Он не умеет отказывать.', 'The terminal said a new version was available. He can’t say no.'],
    ['Кто перегрыз кабель в серверной?', 'Who chewed the server room cable?', 'Кабель шевельнулся первым.', 'The cable moved first.'],
    ['Кто отправил «test 1» всем клиентам?', 'Who emailed “test 1” to every customer?', 'Галочка «только себе» была чуть ниже экрана. Клиенты ответили «test 2».', 'The “only to me” checkbox was just below the fold. Customers replied “test 2”.'],
    ['Кто сделал force push?', 'Who force-pushed?', 'Git подсказал, как это сделать. Подсказка была в одну строку, последствия нет.', 'Git suggested it. The suggestion was one line long. The consequences weren’t.'],
    ['Кто занял весь диск логами?', 'Who filled the disk with logs?', 'Оставил DEBUG включённым. Последняя запись в логе: «всё хорошо».', 'He left DEBUG on. The last line in the log says “all good”.'],
    ['Кто поменял пароль от прода на «кот»?', 'Who changed the prod password to “cat”?', 'Система просила восемь символов. Он ввёл четыре раза подряд.', 'It wanted at least eight characters. He typed it three times.'],
    ['Кто удалил код с пометкой «не трогать»?', 'Who deleted the code marked “do not touch”?', 'Комментарий был написан в 2009 году. Автор комментария уволился, код нет.', 'The comment was from 2009. Its author had left. The code hadn’t.'],
    ['Кто поставил крон на каждую секунду?', 'Who set the cron job to run constantly?', 'Перепутал звёздочки. Их пять, а он один.', 'He mixed up the asterisks. There were five of them and one of him.'],
    ['Кто переименовал колонку на живой базе?', 'Who renamed a column in the live database?', 'Название было с опечаткой. На опечатке держались четыре сервиса.', 'The name had a typo. Four services depended on that typo.'],
    ['Кто нажал «обновить всё»?', 'Who clicked “update all”?', 'Обновилось 1100 пакетов. Работать осталось два, и те поссорились.', 'It updated 1,100 packages. Two still work, and they aren’t on speaking terms.'],
    ['Кто забыл продлить сертификат?', 'Who forgot to renew the certificate?', 'Напоминание приходило 30 дней. На почту человека, который уволился в 2021.', 'The reminders came for 30 days. To somebody who left in 2021.'],
    ['Кто списал с клиентов деньги дважды?', 'Who charged the customers twice?', 'Кнопка думала две секунды. Он нажал ещё раз, как все нормальные люди.', 'The button hung for two seconds. He clicked again, like any normal person.'],
    ['Кто выкатил вёрстку без вёрстки?', 'Who shipped the site with no CSS?', 'Файл назывался Style.css, а подключён был style.css. На его ноутбуке всё работало.', 'The file was Style.css, the link said style.css. It worked on his laptop.'],
    ['Кто ответил всем на рассылку «уберите меня»?', 'Who hit reply-all on “unsubscribe me”?', 'Ему ответили 340 человек. Тоже всем.', 'Three hundred and forty people answered him. Also to all.'],
    ['Кто перезагрузил не тот сервер?', 'Who rebooted the wrong server?', 'Серверы назывались prod-1 и prod-l. Второй с буквой «эль».', 'They were called prod-1 and prod-l. The second one is a letter.'],
    ['Кто удалил бэкапы, чтобы освободить место?', 'Who deleted the backups to free up space?', 'Место было нужно для новых бэкапов.', 'He needed the space for new backups.'],
    ['Кто смержил PR с названием «не мержить»?', 'Who merged the PR called “do not merge”?', 'Тесты были зелёные, а читать он не нанимался.', 'The tests were green, and reading wasn’t in his contract.'],
    ['Кто открыл 47 тикетов ночью?', 'Who opened 47 tickets overnight?', 'Гулял по клавиатуре. Три тикета уже взяли в работу.', 'He took a walk on the keyboard. Three of them are already in progress.'],
    ['Кто захардкодил дату?', 'Who hardcoded the date?', 'Написал 2026 и подумал, что до этого ещё дожить надо. Дожили.', 'He typed 2026 and figured it was ages away. It came.'],
    ['Кто починил прод и никому не сказал как?', 'Who fixed prod and never said how?', 'Перезапустил. Ему стыдно.', 'He restarted it. He’s ashamed.'],
    ['Кто сломал сборку пробелом?', 'Who broke the build with a space?', 'Один файл с табами, один с пробелами и YAML между ними.', 'One file with tabs, one with spaces, and a YAML file caught between them.'],
    ['Кто поднял цены в сто раз?', 'Who raised prices a hundredfold?', 'Рубли, копейки: на бумаге разница небольшая.', 'Dollars, cents: on paper the difference is small.'],
    ['Кто съел последний токен?', 'Who ate the last token?', 'Спросил у нейросети, где обед. Она отвечала сорок минут.', 'He asked the AI where lunch was. It answered for forty minutes.']
  ];
  /* Показание: проверка f(h, i, k, x, y), где h — виновный, i — кто говорит. Текст: сама мысль | шутка. */
  var SAY = {
    is: { p: 1, f: function (h, i, k, x) { return h === x; }, s: [['Это {x}.|Я видел его коммит в 3:14.', 'It was {x}.|I saw the commit at 3:14.'], ['Это сделал {x}.|У него на лапе след от Enter.', '{x} did it.|There’s an Enter mark on his paw.'], ['Виноват {x}.|Он первым спросил, упало ли у всех.', '{x} did it.|He was the first to ask if it was down for everyone.']] },
    lies: { p: 1, f: function (h, i, k, x) { return h === x; }, s: [['{x} врёт.|Он и на стендапах врёт.', '{x} is lying.|He lies at standups too.'], ['{x} врёт.|Сказал «почти готово».', '{x} is lying.|He said “almost done”.']] },
    not: { p: 1, f: function (h, i, k, x) { return h !== x; }, s: [['{x} ни при чём.|Он был на созвоне. Все его жалели.', '{x} didn’t do it.|He was in a meeting. We all felt for him.'], ['Кто угодно, только не {x}.|Он в это время ел.', 'Anyone but {x}.|He was eating at the time.'], ['{x} не виноват.|Он третий день ревьюит мой PR.', '{x} didn’t do it.|He’s been reviewing my PR for three days.']] },
    honest: { p: 1, f: function (h, i, k, x) { return h !== x; }, s: [['{x} говорит правду.|Редкий случай.', '{x} is telling the truth.|For once.']] },
    two: { p: 2, f: function (h, i, k, x, y) { return h === x || h === y; }, s: [['Либо {x}, либо {y}.|Других в логах нет.', 'Either {x} or {y}.|The logs show nobody else.'], ['{x} или {y}, кто-то из них.|Доступ был только у двоих.', '{x} or {y}, one of them.|Only those two had access.']] },
    nor: { p: 2, f: function (h, i, k, x, y) { return h !== x && h !== y; }, s: [['{x} и {y} ни при чём.|Они дрались за стул.', 'Not {x} and not {y}.|They were fighting over a chair.'], ['{x} и {y} не виноваты.|Они искали, где в проекте документация.', 'Not {x} and not {y}.|They were looking for the docs.']] },
    left: { p: 0, f: function (h, i) { return h < i; }, s: [['Виноват кто-то {левее} меня.|Оттуда тянуло перегретым сервером.', 'Someone {left} me did it.|It smelled of hot server over there.']] },
    right: { p: 0, f: function (h, i) { return h > i; }, s: [['Виноват кто-то {правее} меня.|Там подозрительно притихли.', 'Someone {right} me did it.|It got awfully quiet over there.']] },
    near: { p: 0, f: function (h, i) { return Math.abs(h - i) === 1; }, s: [['Виноват мой сосед.|С какой стороны, не скажу: мне с ним сидеть.', 'It was the cat next to me.|I won’t say which side. I have to sit here.']] },
    far: { p: 0, f: function (h, i) { return Math.abs(h - i) !== 1; }, s: [['Мои соседи ни при чём.|Мы спали кучей.', 'The cats next to me didn’t do it.|We were asleep in a pile.']] },
    edge: { p: 0, f: function (h, i, k) { return h === 0 || h === k.n - 1; }, s: [['Виноват кто-то из крайних.|Как всегда.', 'It was one of the cats at the ends.|It usually is.']] },
    inner: { p: 0, f: function (h, i, k) { return h !== 0 && h !== k.n - 1; }, s: [['Крайние ни при чём.|Хватит всё валить на крайних.', 'It wasn’t the cats at the ends.|Stop blaming whoever’s closest to the door.']] },
    glasses: { p: 0, a: 1, f: function (h, i, k) { return k.cats[h].acc === 'glasses'; }, s: [['Виновный был в очках.|Блеснули на камере.', 'The culprit wore glasses.|The camera caught the glint.']] },
    noglasses: { p: 0, a: 1, f: function (h, i, k) { return k.cats[h].acc !== 'glasses'; }, s: [['Виновный был без очков.|Потому и промахнулся сервером.', 'The culprit had no glasses.|That’s how he got the wrong server.']] },
    phones: { p: 0, a: 1, f: function (h, i, k) { return k.cats[h].acc === 'phones'; }, s: [['Виновный был в наушниках.|Мы кричали, он кивал.', 'The culprit had headphones on.|We shouted, he nodded along.']] },
    nophones: { p: 0, a: 1, f: function (h, i, k) { return k.cats[h].acc !== 'phones'; }, s: [['Виновный был без наушников.|Слышал алерты и молчал.', 'The culprit had no headphones.|He heard the alerts and said nothing.']] },
    bow: { p: 0, a: 1, f: function (h, i, k) { return k.cats[h].acc === 'bow'; }, s: [['Виновный был в бантике.|Уборщица подтвердит.', 'The culprit wore a bow.|Ask the cleaner.']] },
    nobow: { p: 0, a: 1, f: function (h, i, k) { return k.cats[h].acc !== 'bow'; }, s: [['Виновный был без бантика.|Бантик я бы запомнил.', 'The culprit had no bow.|I’d remember a bow.']] },
    me: { p: 0, me: 1, f: function (h, i) { return h !== i; }, s: [['Это не я.|У меня локально всё работает.', 'It wasn’t me.|It works on my machine.'], ['Это не я.|Я вообще не из этой команды.', 'It wasn’t me.|I’m not even on this team.']] }
  };

  /* версия «виноват h»: чьи слова ей противоречат */
  function clash(k, h) { return k.says.map(function (s, i) { return SAY[s.t].f(h, i, k, s.x, s.y) === (i !== h) ? -1 : i; }).filter(function (i) { return i >= 0; }); }
  function make(rnd, n, hard) {
    var best = null, cost, keys = Object.keys(SAY);
    for (var tr = 0; tr < 900; tr++) {
      var accs = D.shuffle(['glasses', 'glasses', 'phones', 'phones', 'bow', '', ''], rnd), eyes = ['closed', 'wide', 'half'];
      var k = { n: n, g: rnd(n), says: [], cats: D.shuffle(CATS.slice(), rnd).slice(0, n).map(function (c, i) { return { coat: c[0], name: c[1], acc: accs[i], eyes: eyes[rnd(3)] }; }) };
      var used = {}, direct = 0, i, ok = true;
      for (i = 0; i < n && ok; i++) {
        var found = false;
        for (var z = 0; z < 30 && !found; z++) {
          var q = keys[rnd(keys.length)], d = SAY[q], x = rnd(n), y = rnd(n);
          if (used[q] || d.p && (x === i || d.p > 1 && (y === i || y === x))) continue;
          if (d.p === 1 && k.says.some(function (s) { return SAY[s.t].p === 1 && s.x === x; })) continue; // двое про одного — скучно
          if ((q === 'is' || q === 'lies') && direct) continue;
          if (d.me && (n < 5 || hard)) continue;
          if (d.f(k.g, i, k, x, y) !== (i !== k.g)) continue;
          used[q] = 1; if (q === 'is' || q === 'lies') direct++;
          k.says.push({ t: q, x: x, y: y, v: rnd(d.s.length) }); found = true;
        }
        ok = found;
      }
      if (!ok) continue;
      var bad = 0, uniq = true, min = 9;
      for (i = 0; i < n; i++) if (i !== k.g) { var c = clash(k, i).length; if (!c) uniq = false; bad += c; min = Math.min(min, c); }
      if (!uniq) continue;
      // чем меньше противоречий у ложных версий, тем труднее
      cost = Math.abs(bad / (n - 1) - (hard ? 1.2 : 2.2));
      if (!best || cost < best.cost) { best = k; best.cost = cost; }
    }
    return best;
  }

  function words(k, i, lang, tall) {
    var s = k.says[i], w = SAY[s.t].s[s.v][lang], nm = function (x) { return k.cats[x].name[lang]; };
    return w.replace('{x}', function () { return nm(s.x); }).replace('{y}', function () { return nm(s.y); })
      .replace('{левее}', tall ? 'выше' : 'левее').replace('{правее}', tall ? 'ниже' : 'правее').replace('{left}', tall ? 'above' : 'to the left of').replace('{right}', tall ? 'below' : 'to the right of').split('|');
  }
  function face(c) { return '<svg viewBox="-86 -92 172 172" aria-hidden="true">' + Cat.face(c.coat, c.eyes, c.acc) + '</svg>'; }

  function nth(i) { return CASES[(i % CASES.length + CASES.length) % CASES.length]; }
  Play.add({
    tease: function (day) { return nth(day * 7); }, // как называется дело в этот день
    id: 'case', name: ['Кто уронил прод', 'Who broke prod'], about: ['Коты дают показания. Один врёт, он и виноват.', 'The cats testify. One is lying, and he did it.'], pose: 'judge',
    rules: [
      ['Прочитай, что говорит каждый кот.', 'Read what each cat has to say.'],
      ['Врёт только виновный. Все остальные говорят правду.', 'Only the culprit lies. Everyone else tells the truth.'],
      ['Выбери кота и нажми «Обвинить». Попыток три.', 'Pick a cat and press “Accuse”. You get three tries.']
    ],
    ranks: [[0, ['Свидетель', 'Bystander']], [4, ['Понятой', 'Witness']], [7, ['Участковый', 'Constable']], [10, ['Сыщик', 'Detective']]],
    cover: function () {
      var g = function (x, c, e, a) { return '<g transform="translate(' + x + ' 88) scale(.5)">' + Cat.face(c, e, a) + '</g>'; };
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0h240v150H0z" fill="#8fc3ce"/><path d="M0 26h240M0 56h240M0 86h240" stroke="#5a9a8c" stroke-width="4"/><path d="M160 46q34 -44 66 -10q-8 22 -42 18l-12 12z" fill="#fffdf4" stroke="#211b28" stroke-width="4" stroke-linejoin="round"/><path d="M184 32h26M186 43h18" stroke="#211b28" stroke-width="4" stroke-linecap="round"/>' + g(44, 'ginger', 'closed', 'bow') + g(120, 'british', 'half', 'glasses') + g(196, 'tux', 'wide', '') + '<path d="M0 126h240v24H0z" fill="#ddd3b6" stroke="#211b28" stroke-width="4"/></svg>';
    },
    start: function (api) {
      var box = api.box, day = api.day, wd = (day % 7 + 8) % 7, n = [6, 4, 4, 5, 5, 5, 6][wd], hard = wd % 6 === 0 || wd === 5;
      if (api.training) { n = 4 + api.rnd(3); hard = n > 4 && !!api.rnd(2); }
      var k = make(api.rnd, n, hard), q = nth(api.training ? api.rnd(CASES.length) : day * 7), ru = api.lang === 'ru' ? 0 : 1;
      var wrong = api.saved ? api.saved.w : [], pick = -1, tall = null;
      api.cat('judge', 'british');
      function draw() {
        var t2 = api.w() < 620; if (t2 === tall) return fit(); tall = t2;
        box.innerHTML = '<div class="cs-top"><h2>' + api.esc(q[ru]) + '</h2><p>' + (ru ? 'Only the culprit lies.' : 'Врёт только виновный.') + (tall ? '' : ru ? ' Everyone else tells the truth.' : ' Остальные говорят правду.') + '</p></div><div class="cs-list" style="--n:' + n + '" role="radiogroup">' + k.cats.map(function (c, i) {
          var w = words(k, i, ru, tall);
          return '<button type="button" class="cs-cat" role="radio" aria-checked="false" data-i="' + i + '">' + face(c) + '<span><b>' + c.name[ru] + '</b> <i>' + api.esc(w[0]) + '</i> <s>' + api.esc(w[1]) + '</s></span></button>';
        }).join('') + '</div><div class="cs-foot"><p class="cs-msg" role="status"></p><button type="button" class="dos cs-go"></button></div>';
        box.querySelector('.cs-list').addEventListener('click', function (e) { var b = e.target.closest('.cs-cat'); if (b && !b.disabled) { pick = +b.dataset.i; api.sfx.tick(); paint(); } });
        box.querySelector('.cs-go').addEventListener('click', accuse); box.querySelector('.cs-list').addEventListener('scroll', more, { passive: true }); paint();
      }
      function paint() {
        [].forEach.call(box.querySelectorAll('.cs-cat'), function (b, i) { b.setAttribute('aria-checked', i === pick); b.disabled = wrong.indexOf(i) >= 0; b.classList.toggle('no', b.disabled); b.classList.remove('liar'); });
        var go = box.querySelector('.cs-go'); go.disabled = pick < 0;
        go.textContent = pick < 0 ? (ru ? 'Pick a cat' : 'Выбери кота') : (ru ? 'Accuse: ' : 'Обвинить: ') + k.cats[pick].name[ru];
        var last = wrong.length ? wrong[wrong.length - 1] : -1, msg = '';
        if (last >= 0 && pick < 0) {
          // почему версия не сошлась: кто ещё врал бы
          var c = clash(k, last), other = c.filter(function (i) { return i !== last; }), nm = k.cats[last].name[ru];
          other.forEach(function (i) { box.querySelectorAll('.cs-cat')[i].classList.add('liar'); });
          var who = other.map(function (i) { return k.cats[i].name[ru]; }), list = who.length < 2 ? who[0] : who.slice(0, -1).join(', ') + (ru ? ' and ' : ' и ') + who[who.length - 1];
          msg = other.length ? (ru ? 'Not ' + nm + '. If he did it, ' + list + ' would be lying too.' : 'Не ' + nm + '. Будь это он, ' + (who.length < 2 ? 'соврал бы ещё и ' : 'соврали бы ещё ') + list + '.')
            : (ru ? 'Not ' + nm + '. What he said is true, and the culprit always lies.' : 'Не ' + nm + '. Он сказал правду, а виновный всегда врёт.');
        }
        box.querySelector('.cs-msg').textContent = msg; fit();
        var red = box.querySelector('.cs-cat.liar') || pick >= 0 && box.querySelectorAll('.cs-cat')[pick]; if (red) red.scrollIntoView({ block: 'nearest' });
        api.hud((ru ? 'Tries left: ' : 'Осталось попыток: ') + (3 - wrong.length));
      }
      /* все показания видны сразу: не помещаются, убираем шутки, потом ужимаем строки */
      function fit() {
        var l = box.querySelector('.cs-list'), c = box.classList, over = function () { return l.scrollHeight > l.clientHeight + 1; }; c.remove('dry', 'tiny');
        (tall ? ['dry', 'tiny'] : ['tiny', 'dry']).forEach(function (k) { if (over()) c.add(k); }); more();
      }
      function more() { var l = box.querySelector('.cs-list'); box.classList.toggle('more', l.scrollHeight - l.clientHeight - l.scrollTop > 6); }
      function accuse() {
        if (pick < 0) return; var i = pick; pick = -1;
        if (i === k.g) return done(3 - wrong.length);
        wrong.push(i); api.save({ w: wrong }); api.sfx.bad(); api.buzz(60);
        if (wrong.length > 2) return done(0); paint(); var c = box.querySelector('.cs-cat:not(:disabled)'); if (c) c.focus({ preventScroll: true });
      }
      function done(score) {
        var c = k.cats[k.g], nth = [['', ''], ['с третьей', 'third'], ['со второй', 'second'], ['с первой', 'first']][score], was = [q[0].replace(/\?$/, '').replace('К', 'к').replace('«', '„').replace('»', '“'), q[1].replace(/\?$/, '').replace('“', '‘').replace('”', '’')];
        api.end({
          win: score > 0, score: [0, 4, 7, 10][score], net: score, pose: score ? 'cone' : 'butt', coat: c.coat,
          title: score ? ['Раскрыто ' + nth[0] + ' попытки', 'Solved on the ' + nth[1] + ' try'] : ['Не раскрыто, три промаха', 'Case not solved, three misses'],
          text: [(score ? q[0] + ' ' : 'Пока шло следствие, виновный ушёл на обед. Это был ') + c.name[0] + '. ' + q[2], (score ? q[1] + ' ' : 'The culprit went to lunch while you were busy. It was ') + c.name[1] + '. ' + q[3]],
          rows: [[['Промахи', 'Wrong guesses'], [['три, дело ушло в архив', 'three, case closed'], ['два, минус 6', 'two, minus 6'], ['один, минус 3', 'one, minus 3'], ['ни одного', 'none']][score]]],
          night: score ? ['Дело «' + was[0] + '» раскрыто ' + nth[0] + ' попытки', '“' + was[1] + '”: solved on the ' + nth[1] + ' try'] : ['Дело «' + was[0] + '» ушло в архив', '“' + was[1] + '”: case not solved'],
          share: [q[0] + (score ? ' Раскрыто ' + nth[0] + ' попытки' : ' Не раскрыто: виновный ушёл на обед'), q[1] + (score ? ' Solved on the ' + nth[1] + ' try' : ' Not solved: the culprit went to lunch')],
          marks: wrong.map(function () { return '❌'; }).join('') + (score ? '✅' : ''), k: k
        });
      }
      api.onSize(draw); draw();
      return {
        key: function (e) {
          var i = '←→'.indexOf(e.key), d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0, num = +e.key; i = -1;
          if (num >= 1 && num <= n) i = num - 1; else if (d) for (i = pick < 0 ? (d > 0 ? 0 : n - 1) : pick + d; i >= 0 && i < n && wrong.indexOf(i) >= 0;) i += d;
          if (i < 0 || i >= n || wrong.indexOf(i) >= 0) return !!(d || num);
          pick = i; paint(); box.querySelectorAll('.cs-cat')[i].focus(); return true;
        }
      };
    },
    /* разбор: кто что сказал и где правда */
    detail: function (o) {
      var k = o.k, ru = D.lang() === 'ru' ? 0 : 1, tall = D.view.clientWidth < 620;
      return '<ul class="cs-why">' + k.cats.map(function (c, i) { var lie = i === k.g; return '<li' + (lie ? ' class="lie"' : '') + '>' + face(c) + '<p><b>' + c.name[ru] + '</b> ' + D.esc(words(k, i, ru, tall)[0]) + '</p><em>' + (lie ? (ru ? 'lie' : 'ложь') : (ru ? 'true' : 'правда')) + '</em></li>'; }).join('') + '</ul>';
    }
  });
})();
