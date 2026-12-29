/* Фразы, экзамен, утка. Добавить свою фразу — одна строка в PHRASES:
   [ id, поза кота, русский, английский, надпись на коробке (только для позы box) ]
   Список поз — в js/cat.js. id попадает в ссылку, поэтому после публикации его не меняем. */
(function (root) {
  'use strict';

  var P = [
    // прод, релизы, пятница
    ['works-dont-touch', 'loaf', 'Работает? Не трогай!', 'It works? Don’t touch it.'],
    ['friday-deploy', 'push', 'Пятница, 17:58. «Там буквально одна строчка»', 'Friday, 5:58 PM. “It’s literally one line”'],
    ['prod-down', 'panic', 'Это был не тестовый сервер', 'That was not the staging server'],
    ['drop-table', 'panic', 'DELETE FROM users; а WHERE я на следующей строке напи', 'DELETE FROM users; I’ll put the WHERE on the next li'],
    ['works-on-my-machine', 'butt', 'У меня работает', 'Works on my machine'],
    ['git-pray', 'pray', 'git commit -m "fix"; git push; git pray', 'git commit -m "fix"; git push; git pray'],
    ['force-push', 'push', 'git push --force, потому что я так сказал', 'git push --force, because I said so'],
    ['rm-rf', 'missing', 'sudo rm -rf /problems', 'sudo rm -rf /problems'],
    ['who-broke-it', 'judge', 'Кто это написал?! git blame… а. Я.', 'Who wrote this?! git blame… oh. Me.'],
    ['two-am-call', 'panic', 'Звонок в 3:14. Это не мама. Это мониторинг', 'Phone rings at 3:14 AM. It’s not your mom. It’s the alerts'],
    ['hotfix', 'cone', 'Хотфикс к хотфиксу хотфикса', 'A hotfix for the hotfix of the hotfix'],
    ['no-backup', 'sad', 'Бэкапы были. Восстанавливать никто не пробовал', 'We had backups. Nobody had ever tried restoring one'],
    ['two-types', 'judge', 'Есть два типа людей: те, кто делает бэкап, и те, кто будет делать бэкап', 'There are two kinds of people: those who back up, and those who will'],
    ['cron', 'sleep', 'Скрипт в кроне работает с 2011-го. Автор уволился в 2012-м', 'The cron job has run since 2011. Its author quit in 2012'],
    ['temporary', 'senior', 'Нет ничего более постоянного, чем временное решение', 'Nothing is as permanent as a temporary fix'],
    ['uptime', 'sleep', 'Аптайм 1 204 дня. Перезагружать страшно', 'Uptime: 1,204 days. Nobody dares to reboot'],
    ['dont-turn-off', 'judge', 'На системнике бумажка «НЕ ВЫКЛЮЧАТЬ». Никто не знает почему', 'The box has a note: DO NOT TURN OFF. Nobody knows why'],
    ['dns', 'judge', 'Это не DNS. Точно не DNS. Это был DNS', 'It’s not DNS. There’s no way it’s DNS. It was DNS'],
    ['one-line-diff', 'panic', 'Поправил отступ. Упала оплата', 'Fixed the indentation. Payments went down'],
    ['rollback', 'hide', 'Откатываемся! А куда? А миграция уже прошла…', 'Roll back! To what? The migration already ran…'],
    ['ftp', 'senior', 'Правлю прямо на проде через FTP. Как деды', 'Editing straight on prod over FTP. Like our ancestors did'],
    ['certificate', 'hide', 'Сертификат истёк. В субботу. Ночью', 'The certificate expired. On a Saturday. At night'],

    // баги
    ['not-a-bug', 'butt', 'Это не баг, это недокументированная фича', 'It’s not a bug, it’s an undocumented feature'],
    ['bug-hunt', 'hunt', 'Исправил один баг. Их стало 127', '99 little bugs in the code. Take one down, patch it around. 127 little bugs in the code'],
    ['heisenbug', 'missing', 'Включил отладчик — баг исчез. Выключил — вернулся', 'Attach the debugger: the bug is gone. Detach: it’s back'],
    ['quantum-bug', 'box', 'Квантовый баг: и есть, и нет, пока не откроешь логи', 'Quantum bug: exists and doesn’t until you open the logs', 'НЕ ОТКРЫВАТЬ|DO NOT OPEN'],
    ['why-works', 'cable', 'Не работает — не знаю почему. Работает — не знаю почему', 'It doesn’t work and I don’t know why. It works and I don’t know why'],
    ['console-log', 'hunt', 'console.log("тут"), console.log("тут2"), console.log("ТУТ!!!")', 'console.log("here"), console.log("here2"), console.log("HERE!!!")'],
    ['semicolon', 'judge', 'Четыре часа. Точка с запятой', 'Four hours. A semicolon'],
    ['cyrillic-c', 'hang', 'Русская «с» вместо английской. Весь день. Одна буква', 'It was a Cyrillic “с” instead of a Latin “c”. A whole day. One letter'],
    ['off-by-one', 'kittens', 'В массиве пять котят. Обращаемся к пятому', 'Five kittens in the array. Let’s access kittens[5]'],
    ['cache', 'butt', 'Ctrl+F5 нажимал? А кэш чистил? А в инкогнито?', 'Did you hard refresh? Clear the cache? Try incognito?'],
    ['null', 'missing', 'Cannot read properties of undefined (reading ‘cat’)', 'Cannot read properties of undefined (reading ‘cat’)'],
    ['nan', 'glitch', 'typeof NaN === "number". Спасибо, вопросов нет', 'typeof NaN === "number". Thanks, no further questions'],
    ['race', 'duel', 'Состояние гонки: оба первые', 'Race condition: we both got here first'],
    ['memory-leak', 'liquid', 'Память немного подтекает. Перезапускаем по ночам', 'There’s a small memory leak. We just restart it nightly'],
    ['stack-overflow', 'stack', 'Stack overflow. Не сайт. Стек', 'Stack overflow. Not the site. The stack'],
    ['segfault', 'glitch', 'Segmentation fault (core dumped)', 'Segmentation fault (core dumped)'],
    ['bug-ticket', 'judge', 'Баг-репорт: «Не работает». Приоритет: критический', 'Bug report: “It doesn’t work.” Priority: critical'],
    ['cant-reproduce', 'loaf', 'Не воспроизводится. Закрываю', 'Cannot reproduce. Closing'],
    ['bug-born', 'belly', 'Баги не исчезают. Они становятся фичами', 'Bugs never disappear. They get promoted to features'],
    ['edge-case', 'hide', 'Да кто вообще введёт эмодзи в поле «Фамилия»?', 'Who would ever type an emoji into the Last Name field?'],
    ['timezone', 'dizzy', 'Просто добавь поддержку часовых поясов', 'Just add time zone support'],
    ['float', 'judge', '0.1 + 0.2 = 0.30000000000000004. Бухгалтерия спрашивает, где копейка', '0.1 + 0.2 = 0.30000000000000004. Accounting would like a word'],
    ['encoding', 'glitch', 'РџСЂРёРІРµС‚, РјРёСЂ!', 'Itâ€™s a UTF-8 file, I promise'],

    // код и легаси
    ['legacy', 'long', 'Функция на 2 000 строк. Называется «init»', 'A 2,000-line function. It’s called “init”'],
    ['spaghetti', 'cable', 'Спагетти-код. Зато по домашнему рецепту', 'Spaghetti code. But it’s grandma’s recipe'],
    ['node-modules', 'fat', 'node_modules', 'node_modules'],
    ['left-pad', 'stack', 'Проект держится на пакете из 11 строк. Автор удалил пакет', 'The whole project rests on an 11-line package. The author just unpublished it'],
    ['regex', 'cable', 'Решил задачу регуляркой. Теперь у меня две задачи', 'I solved the problem with a regex. Now I have two problems'],
    ['todo-2014', 'senior', '// TODO: убрать до релиза (2014)', '// TODO: remove before release (2014)'],
    ['here-be-dragons', 'hide', '// Не знаю, зачем это, но без этого всё падает', '// No idea what this does, but everything crashes without it'],
    ['magic', 'pray', '// магия, не трогать', '// magic, do not touch'],
    ['final-final', 'stack', 'project_final_2_НОВЫЙ_точно_последний(3).zip', 'project_final_2_NEW_really_final(3).zip'],
    ['naming', 'judge', 'data, data2, newData, dataFinal, d', 'data, data2, newData, dataFinal, d'],
    ['comments-lie', 'judge', 'Код никогда не врёт. Комментарии — бывает', 'Code never lies. Comments sometimes do'],
    ['rewrite', 'push', 'Проще всё переписать с нуля', 'It would be easier to rewrite it from scratch'],
    ['copy-paste', 'kittens', 'Ctrl+C, Ctrl+V — путь джедая', 'Ctrl+C, Ctrl+V: the way of the Jedi'],
    ['psychopath', 'judge', 'Пиши код так, будто его будет поддерживать психопат, который знает, где ты живёшь', 'Write code as if the next maintainer is a psychopath who knows where you live'],
    ['no-code', 'missing', 'Нет кода — нет проблем', 'No code, no problems'],
    ['premature', 'sleep', 'Преждевременная оптимизация — корень всех зол. Поэтому я сплю', 'Premature optimization is the root of all evil. So I nap'],
    ['lazy', 'loaf', 'Я не ленивый, я загружаюсь по требованию', 'I’m not lazy, I’m lazily loaded'],
    ['ripen', 'sleep', 'Я не прокрастинирую, я даю коду созреть', 'I’m not procrastinating, I’m letting the code mature'],
    ['jquery', 'senior', '$(document).ready — и ни одной сборки', '$(document).ready, and not a build step in sight'],
    ['monolith', 'fat', 'Монолит. Зато всё в одном месте', 'A monolith. At least it’s all in one place'],
    ['microservices', 'kittens', 'Распилили монолит на микросервисы. Теперь падают по очереди', 'We split the monolith into microservices. Now they fall one at a time'],
    ['css-center', 'glitch', 'Отцентрировал div. Теперь поехало всё остальное', 'I centered the div. Now everything else is off'],
    ['z-index', 'stack', 'z-index: 9999. А сверху 99999', 'z-index: 9999. And above it, 99999'],
    ['important', 'push', '!important', '!important'],
    ['works-first-time', 'panic', 'Скомпилировалось с первого раза. Где подвох?', 'It compiled on the first try. What did I miss?'],
    ['tests-green', 'belly', 'Все тесты зелёные. Их ноль', 'All tests are passing. All zero of them'],
    ['tests-later', 'loaf', 'Тесты напишем потом', 'We’ll write the tests later'],
    ['vim', 'box', 'Зашёл в vim в 2016-м. Пишите письма', 'Entered vim in 2016. Please send letters', 'vim'],
    ['docker', 'box', '— Но у меня работает! — Тогда отправим твою машину', '“But it works on my machine!” “Then we’ll ship your machine”', 'docker'],
    ['open-source', 'stare', 'Опенсорс — это когда бесплатно орут не только коллеги', 'Open source: now strangers can yell at you for free too'],

    // git, ревью
    ['merge-conflict', 'duel', '<<<<<<< HEAD', '<<<<<<< HEAD'],
    ['lgtm', 'half', 'Пулреквест на 4 000 строк. «LGTM»', 'A 4,000-line pull request. “LGTM”'],
    ['ten-lines-review', 'judge', 'Десять строк — двадцать замечаний. Тысяча строк — «всё ок»', 'Ten lines: twenty comments. A thousand lines: “looks good”'],
    ['detached-head', 'glitch', 'You are in ‘detached HEAD’ state', 'You are in ‘detached HEAD’ state'],
    ['fix-fix', 'dizzy', 'fix / fix2 / fix fix / теперь точно / ааааа', 'fix / fix2 / fix fix / now for real / aaaaa'],
    ['rebase', 'cable', 'Я просто хотел сделать rebase', 'I only wanted to do a rebase'],
    ['tabs-spaces', 'duel', 'Табы или пробелы?', 'Tabs or spaces?'],
    ['secrets', 'hide', 'Закоммитил .env. Репозиторий публичный', 'Committed the .env. The repo is public'],

    // люди, созвоны, задачи
    ['five-minutes', 'judge', 'Там работы на пять минут. Ты же программист', 'It’s a five-minute job. You’re a programmer, right?'],
    ['printer', 'butt', 'Ты же программист, посмотри принтер', 'You’re a programmer, can you fix my printer?'],
    ['meeting', 'sleep', 'Этот созвон мог быть письмом', 'This meeting could have been an email'],
    ['can-you-hear', 'stare', 'Коллеги, меня слышно? Меня видно? Экран видно?', 'Can everyone hear me? See me? See my screen?'],
    ['requirements', 'cable', 'ТЗ: «Сделайте как у всех, но по-другому»', 'The spec: “Like everyone else’s, but different”'],
    ['estimate', 'pray', 'Оценил в два дня. Умножьте на пи', 'I said two days. Multiply by pi'],
    ['deadline', 'panic', 'Дедлайн был вчера. Задачу поставили сегодня', 'The deadline was yesterday. The ticket was filed today'],
    ['urgent', 'loaf', 'Всё срочное. Значит, ничего не срочное', 'Everything is urgent. So nothing is'],
    ['interview', 'judge', 'На собесе: красно-чёрные деревья. На работе: подвинуть кнопку', 'The interview: red-black trees. The job: move the button'],
    ['junior-5-years', 'senior', 'Ищем джуна с опытом от пяти лет', 'Hiring: junior developer, 5+ years of experience'],
    ['ten-years-swift', 'senior', 'Требуется 10 лет опыта в технологии, которой три года', 'Requires 10 years of experience in a 3-year-old framework'],
    ['headphones', 'butt', 'Я в наушниках. Музыки нет. Просто не подходите', 'I’m wearing headphones. No music. Just don’t'],
    ['context', 'push', 'Отвлекли на минуту. Контекст потерян на два часа', 'Interrupted for one minute. Context lost for two hours'],
    ['remote', 'laptop', 'Удалёнка: кот на совещании полезнее меня', 'Remote work: the cat contributes more to this call than I do'],
    ['night-code', 'laptop', 'Ещё один билд — и спать', 'One more build and then bed'],
    ['coffee', 'laptop', 'try { life(); } catch { coffee(); }', 'try { life(); } catch { coffee(); }'],
    ['sleep-404', 'laptop', 'HTTP 404: Sleep not found', 'HTTP 404: Sleep not found'],
    ['compiling', 'belly', 'Не бездельничаю. Компилируется', 'Not slacking off. It’s compiling'],
    ['udp', 'butt', 'Шутка про UDP. Дошла — хорошо, не дошла — мне всё равно', 'I have a UDP joke. I don’t care if you get it'],
    ['binary', 'judge', 'Есть 10 типов людей: кто знает двоичную и кто нет', 'There are 10 types of people: those who get binary and those who don’t'],
    ['clue', 'judge', 'SELECT * FROM users WHERE clue > 0; -- 0 rows', 'SELECT * FROM users WHERE clue > 0; -- 0 rows'],
    ['count-from-zero', 'kittens', 'Настоящие программисты считают с нуля. Котят тут четыре', 'Real programmers count from zero. So there are four kittens here'],

    // до нейросетей и после
    ['so-1-answer', 'senior', 'Единственный ответ на форуме. 2009 год. «Разобрался, спасибо»', 'The only reply on the forum. 2009. “Never mind, figured it out”'],
    ['so-duplicate', 'butt', 'Закрыто как дубликат. Дубликат — про другое', 'Closed as a duplicate. Of a different question'],
    ['exam-paper', 'senior', 'Писал код ручкой на бумаге. Препод нашёл синтаксическую ошибку', 'Wrote code on paper with a pen. The professor found a syntax error'],
    ['read-docs', 'pray', 'Когда ничего не помогло, прочитай документацию', 'When all else fails, read the documentation'],
    ['book-1200', 'fat', 'Книга по C++. 1 200 страниц. Вторым изданием подпирали монитор', 'A C++ book. 1,200 pages. The older edition held up the monitor'],
    ['dialup', 'loaf', 'Качаю документацию. Осталось 6 часов. Не берите трубку', 'Downloading the docs. 6 hours left. Nobody pick up the phone'],
    ['ai-almost', 'judge', 'Нейросеть написала за минуту. Разбираюсь третий день', 'The AI wrote it in a minute. I’m on day three of debugging it'],
    ['ai-right', 'half', '«Вы абсолютно правы! Моя ошибка». И так шесть раз', '“You’re absolutely right! My mistake.” Six times in a row'],
    ['ai-package', 'missing', 'Нейросеть посоветовала библиотеку. Библиотеки не существует', 'The AI recommended a library. The library does not exist'],
    ['ai-tests', 'glitch', 'Попросил починить тесты. Тестов больше нет', 'I asked it to fix the tests. There are no tests anymore'],
    ['vibe', 'liquid', 'Вайб-кодинг: вайб есть, кодинга нет', 'Vibe coding: plenty of vibe'],
    ['limits', 'missing', 'Кончились токены. Вспоминаю, как пишется цикл', 'Out of tokens. Trying to remember how a for loop goes'],
    ['who-reviews', 'duel', 'Один ИИ пишет, другой ревьюит. Поругались', 'One AI writes, another reviews. They’re not speaking anymore'],
    ['no-internet', 'senior', 'Интернета нет. Садитесь, дети, покажу кое-что', 'The internet is down. Gather round, kids, let me show you something'],
    ['hand-made', 'belly', 'Код ручной работы. Баги тоже натуральные', 'Handcrafted code. The bugs are organic too'],
    ['hello-world', 'belly', 'Hello, World! — первая ложь программиста', 'Hello, World! is a programmer’s first lie'],
    ['chrome', 'fat', 'Три вкладки в Chrome', 'Three Chrome tabs'],
    ['localhost', 'box', 'Нет места лучше, чем 127.0.0.1', 'There’s no place like 127.0.0.1', '127.0.0.1']
  ];

  /* фразы без собственной позы делят её с похожей */
  var ALIAS = { sad: 'cone', dizzy: 'cable', half: 'loaf' };

  var PHRASES = P.map(function (p) {
    var b = p[4] ? p[4].split('|') : [];
    return { id: p[0], pose: ALIAS[p[1]] || p[1], ru: p[2], en: p[3], propRu: b[0], propEn: b[1] || b[0] };
  });

  /* Экзамен: отметь, что было. [русский, английский, метка для «особых примет»] */
  var EXAM = [
    ['Писал код ручкой на бумаге', 'Wrote code on paper with a pen', 'paper'],
    ['Правил файлы на проде по FTP', 'Edited files on prod over FTP', 'ftp'],
    ['Не мог выйти из vim и закрыл терминал', 'Couldn’t exit vim, so closed the terminal', 'vim'],
    ['Чинил код, который сам же и сломал год назад', 'Fixed code you broke yourself a year ago'],
    ['Делал DELETE без WHERE', 'Ran a DELETE without a WHERE', 'sql'],
    ['Искал баг весь день, а это была опечатка', 'Spent a day on a bug that was a typo'],
    ['Отлаживал принтами, хотя отладчик был', 'Debugged with prints with a debugger right there'],
    ['Хранил версии в папках project_final_2', 'Kept versions in folders called project_final_2', 'zip'],
    ['Верстал таблицами', 'Built page layouts with tables', 'tables'],
    ['Подпирал вёрстку прозрачным spacer.gif', 'Propped up a layout with spacer.gif'],
    ['Чинил сайт под IE6', 'Made a site work in IE6', 'ie6'],
    ['Писал на Паскале или Бейсике', 'Wrote something in Pascal or BASIC', 'pascal'],
    ['Знаешь, почему этот экран синий', 'You know why this screen is blue', 'nc'],
    ['Программировал без интернета', 'Programmed with no internet connection'],
    ['Учился по бумажной книге', 'Learned a language from a paper book'],
    ['Читал ответ на форуме десятилетней давности, и он помог', 'Got saved by a ten-year-old forum post'],
    ['Находил свой же старый вопрос с той же проблемой', 'Googled a problem and found your own old question'],
    ['Копировал со Stack Overflow, не читая', 'Pasted from Stack Overflow without reading', 'so'],
    ['Копировал из вопроса, а не из ответа', 'Pasted from the question instead of the answer'],
    ['Тебе закрывали вопрос как дубликат', 'Had your question closed as a duplicate'],
    ['Писал SQL конкатенацией строк', 'Built SQL by concatenating strings'],
    ['Деплоил в пятницу вечером', 'Deployed on a Friday evening', 'friday'],
    ['Ронял прод', 'Took down production', 'prod'],
    ['Ронял прод и чинил, пока никто не заметил', 'Took down production and fixed it before anyone noticed'],
    ['Просыпался от мониторинга', 'Been woken up by an alert'],
    ['Находил решение во сне или в душе', 'Solved a bug in your sleep or in the shower'],
    ['Делал git push --force не в ту ветку', 'Force-pushed to the wrong branch', 'force'],
    ['Удалял репозиторий и клонировал заново, чтобы не разбираться', 'Deleted the repo and re-cloned it instead of fixing git'],
    ['Коммитил пароль', 'Committed a password'],
    ['Коммитил с сообщением «fix», «asdf» или «.»', 'Committed with the message “fix”, “asdf” or “.”'],
    ['Помнишь команду tar без подсказки', 'You remember the tar flags without looking'],
    ['Писал свой движок, CMS или фреймворк', 'Wrote your own engine, CMS or framework', 'engine'],
    ['Писал свою сортировку не для собеседования', 'Wrote your own sort, and not for an interview'],
    ['Читал ассемблер или дизассемблер', 'Read assembly on purpose', 'asm'],
    ['Ловил segfault', 'Hit a segfault', 'c'],
    ['Управлял памятью руками и терял её', 'Managed memory by hand and lost some'],
    ['Подбирал регулярку дольше часа', 'Spent over an hour on one regex'],
    ['Объяснял баг коллеге и понимал его на середине фразы', 'Explained a bug to someone and solved it mid-sentence', 'duck'],
    ['Находил баг в компиляторе, браузере или библиотеке', 'Found a real bug in a compiler, browser or library'],
    ['Находил баг в компиляторе, а это был ты', 'Blamed the compiler. It was you'],
    ['Собирал ядро или Gentoo', 'Compiled a kernel, or Gentoo'],
    ['Настраивал xorg.conf', 'Edited xorg.conf by hand'],
    ['Писал под телефон с кнопками', 'Wrote software for a phone with buttons'],
    ['Чинил принтер, потому что «ты же программист»', 'Fixed a printer because “you’re a programmer”', 'printer'],
    ['Уходил от чужого кода с фразой «проще переписать»', 'Said “it’s easier to rewrite this”, and rewrote it'],
    ['Переписал. Проще не стало', 'It was not easier'],
    ['Работал с проектом старше стажёра', 'Worked on a codebase older than the intern', 'legacy'],
    ['Кот ходил по твоей клавиатуре в прод', 'A cat has typed on your keyboard, in production', 'cat'],
    ['Чинил код после нейросети дольше, чем писал бы сам', 'Fixed AI code for longer than writing it would take', 'ai'],
    ['Можешь написать что-то рабочее прямо сейчас, без интернета', 'Could write something that works right now, offline', 'raw']
  ];

  var RANKS = [
    [0, 'Слепой котёнок', 'Newborn kitten', 'Глаза ещё не открылись. Всё впереди, и пятничный деплой тоже.', 'Eyes not open yet. It’s all ahead of you, Friday deploys included.', 'hide'],
    [7, 'Домашний', 'House cat', 'Ест с руки, на улицу не ходил. Прод видел через окно.', 'Hand-fed, never been outside. Has seen production through a window.', 'belly'],
    [15, 'Дворовый', 'Alley cat', 'Дрался с легаси и дважды победил. Ухо порвано при мерже.', 'Fought legacy code and won twice. Lost a bit of ear in a merge.', 'stare'],
    [24, 'Матёрый', 'Battle-scarred', 'Просыпается за минуту до алерта. Временным решениям не верит.', 'Wakes up a minute before the alert fires. Does not believe in temporary fixes.', 'judge'],
    [33, 'Кот из серверной', 'Server room cat', 'Спит на тёплом. Знает, какой провод нельзя трогать, и молчит.', 'Sleeps where it’s warm. Knows which cable must not be touched. Won’t say.', 'cable'],
    [42, 'Легаси', 'Legacy', 'Старше фреймворка. Без него всё упадёт, а почему, не записано.', 'Older than the framework. Everything breaks without them and nobody wrote down why.', 'senior'],
    [50, 'Сам Stack Overflow', 'The actual Stack Overflow', 'Пятьдесят из пятидесяти. Либо легенда, либо привычка соглашаться со всеми чекбоксами.', 'Fifty out of fifty. Either a legend or someone who accepts all cookies.', 'stack']
  ];

  /* особые приметы в паспорте: берём первые три совпавшие */
  var MARKS = {
    sql: ['вздрагивает от слова WHERE', 'flinches at the word WHERE'],
    asm: ['читает ассемблер, на вопросы не отвечает', 'reads assembly, does not take questions'],
    ie6: ['шрам от IE6, к погоде ноет', 'IE6 scar, aches before rain'],
    raw: ['кодит без интернета, в неволе почти не встречается', 'codes offline, rarely seen in captivity'],
    force: ['лапа тянется к --force', 'paw drifts towards --force'],
    prod: ['ронял прод, раскаивается частично', 'has dropped prod, partially sorry'],
    vim: ['до сих пор в vim', 'still inside vim'],
    pascal: ['ставит := по привычке', 'types := out of habit'],
    nc: ['жмёт F5, чтобы скопировать', 'presses F5 to copy'],
    ftp: ['прячет FileZilla', 'hides a copy of FileZilla'],
    friday: ['по пятницам не подпускать к проду', 'keep away from prod on Fridays'],
    tables: ['верстает таблицами во сне', 'dreams in table layouts'],
    engine: ['где-то лежит свой движок', 'has a homemade engine somewhere'],
    c: ['боится чужих указателей', 'wary of strange pointers'],
    legacy: ['старше некоторых коллег', 'older than some colleagues'],
    ai: ['шипит на автодополнение', 'hisses at autocomplete'],
    paper: ['почерк компилируется', 'handwriting compiles'],
    so: ['питается со Stack Overflow', 'feeds on Stack Overflow'],
    printer: ['прикормлен бухгалтерией через принтер', 'tamed by accounting via the printer'],
    duck: ['разговаривает с уткой', 'talks to a duck'],
    cat: ['клавиатуру делит с котом', 'shares a keyboard with a cat'],
    zip: ['папка final_2 на рабочем столе', 'has a final_2 folder on the desktop']
  };

  var DUCK = [
    ['Кря. А логи смотрел?', 'Quack. Did you check the logs?'],
    ['Кря. Расскажи с самого начала', 'Quack. Start from the beginning'],
    ['Кря. А что ты поменял последним?', 'Quack. What did you change last?'],
    ['Кря. Ты точно в той ветке?', 'Quack. Are you sure that’s the right branch?'],
    ['Кря. Файл сохранён?', 'Quack. Did you save the file?'],
    ['Кря. А это точно тот сервер?', 'Quack. Is that the right server?'],
    ['Кря. Прочитай ошибку. Вслух', 'Quack. Read the error. Out loud'],
    ['Кря. Может, поспать?', 'Quack. Maybe get some sleep?']
  ];

  var UI = {
    ru: {
      title: 'DevCats: кот, который понимает твой код', next: 'Следующий кот', hit: 'В точку', unhit: 'На стене', share: 'Поделиться', md: 'В пулреквест',
      f1: 'Кот', f2: 'Экзамен', f3: 'GitHub', f4: 'Живые', f5: 'Стена', f0: 'Выход',
      seen: 'Видел {n} из {m}', today: 'Кот дня', rare: 'Редкий окрас!',
      copied: 'Ссылка скопирована', copiedMd: 'Markdown скопирован. Вставляй в ревью', copyFail: 'Не вышло скопировать. Вот ссылка: ', pinned: 'Кот на стене', unpinned: 'Снят со стены', saved: 'Картинка сохранена',
      examTitle: 'Экзамен для тех, кто кодил до нейросетей', examHint: 'Отметь, что было. Никто не узнает.', examDone: 'Выдать паспорт', examReset: 'Сброс', examFriend: 'Тебе бросили вызов: {n} из 50. Отметь, что было у тебя.', of: 'из',
      ghTitle: 'Какой ты кот, если верить коммитам', ghHint: 'Смотрим последние 100 публичных коммитов: сообщения и время. Запрос идёт из твоего браузера прямо в GitHub.', ghPlace: 'ник на GitHub', ghGo: 'Осмотреть', ghLoad: 'Щупаем коммиты…',
      gh404: 'Такого ника на GitHub нет. Проверь, как пишется.', ghNone: 'Публичных коммитов не нашлось. Кот домашний, наружу не ходит.', ghLimit: 'GitHub просит подождать: слишком много запросов. Попробуй через минуту.', ghErr: 'GitHub не отвечает. Проверь интернет и попробуй ещё раз.',
      liveLoad: 'Ищем живого кота…', liveErr: 'Живые коты не отвечают. Проверь интернет или вернись к рисованным: клавиша 1.', liveHint: 'Фото случайное, фраза тоже. Совпало — жми «В точку».',
      wallEmpty: 'Стена пустая. Когда кот попадёт в точку, жми клавишу с сердечком, и он окажется здесь.', wallTitle: 'Твоя стена', remove: 'Снять',
      exit: ['Отсюда не выходят. Попробуй :q!', 'E37: Есть несохранённый кот (добавь ! чтобы выйти)', 'Процесс кот.exe не отвечает. Он вас игнорирует', 'Выход там же, где вход. Вход не найден', 'Ладно. Но кот запомнил'],
      pass: 'Ветеринарный паспорт', passSub: 'разработчика', pName: 'Кличка', pBreed: 'Порода', pScore: 'Пережил', pMarks: 'Особые приметы', pConcl: 'Заключение', pVac: 'Привит от', pNight: 'Ночных коммитов', pFix: 'Сообщений «fix»', pWeekend: 'По выходным', pPeak: 'Пик активности', noname: 'Безымянный', namePh: 'впиши кличку', stamp: 'ГОДЕН К ПРОДУ', stampNo: 'К ПРОДУ НЕ ПОДПУСКАТЬ',
      passShare: 'Поделиться паспортом', passClose: 'Закрыть', marksNone: 'не обнаружены', vac: 'PHP 4, IE6, вайб-кодинга', vacNo: 'пока ни от чего',
      shareText: 'Этот кот про меня', shareExam: 'Я пережил {n} из 50. А ты?', light: 'Выключатель света', power: 'Питание монитора', duck: 'Резиновая утка', pet: 'Кот. Можно гладить', calendar: 'Кот дня', lang: 'Switch to English', sound: 'Звук', keys: 'Клавиатура', off: 'Монитор выключен. Коту стало холодно.', note: 'НЕ ВЫКЛЮЧАТЬ!', star: 'Исходники'
    },
    en: {
      title: 'DevCats: a cat that gets your code', next: 'Next cat', hit: 'Too real', unhit: 'On the wall', share: 'Share', md: 'For a PR',
      f1: 'Cat', f2: 'Exam', f3: 'GitHub', f4: 'Live', f5: 'Wall', f0: 'Quit',
      seen: 'Seen {n} of {m}', today: 'Cat of the day', rare: 'Rare coat!',
      copied: 'Link copied', copiedMd: 'Markdown copied. Paste it in a review', copyFail: 'Couldn’t copy. Here’s the link: ', pinned: 'Pinned to the wall', unpinned: 'Taken off the wall', saved: 'Picture saved',
      examTitle: 'An exam for people who coded before AI', examHint: 'Tick what you’ve done. Nobody will know.', examDone: 'Issue my passport', examReset: 'Reset', examFriend: 'You’ve been challenged: {n} out of 50. Tick what you’ve done.', of: 'of',
      ghTitle: 'What cat are you, judging by your commits', ghHint: 'We look at your last 100 public commits: messages and times. Your browser asks GitHub directly.', ghPlace: 'GitHub username', ghGo: 'Examine', ghLoad: 'Feeling the commits…',
      gh404: 'No such user on GitHub. Check the spelling.', ghNone: 'No public commits found. An indoor cat.', ghLimit: 'GitHub says too many requests. Try again in a minute.', ghErr: 'GitHub isn’t answering. Check your connection and try again.',
      liveLoad: 'Looking for a live cat…', liveErr: 'The live cats aren’t answering. Check your connection, or press 1 for the drawn ones.', liveHint: 'Random photo, random line. If they match, press “Too real”.',
      wallEmpty: 'The wall is empty. When a cat hits home, press the heart key and it will hang here.', wallTitle: 'Your wall', remove: 'Take down',
      exit: ['There is no exit. Try :q!', 'E37: No write since last cat (add ! to override)', 'cat.exe is not responding. It is ignoring you', 'The exit is where the entrance was. Entrance not found', 'Fine. But the cat will remember'],
      pass: 'Veterinary passport', passSub: 'of a developer', pName: 'Name', pBreed: 'Breed', pScore: 'Survived', pMarks: 'Distinguishing marks', pConcl: 'Conclusion', pVac: 'Vaccinated against', pNight: 'Night commits', pFix: '“fix” messages', pWeekend: 'On weekends', pPeak: 'Most active', noname: 'Unnamed', namePh: 'write a name', stamp: 'FIT FOR PROD', stampNo: 'KEEP AWAY FROM PROD',
      passShare: 'Share passport', passClose: 'Close', marksNone: 'none found', vac: 'PHP 4, IE6, vibe coding', vacNo: 'nothing yet',
      shareText: 'This cat is me', shareExam: 'I survived {n} out of 50. You?', light: 'Light switch', power: 'Monitor power', duck: 'Rubber duck', pet: 'Cat. You may pet it', calendar: 'Cat of the day', lang: 'Переключить на русский', sound: 'Sound', keys: 'Keyboard', off: 'The monitor is off. The cat got cold.', note: 'DO NOT TURN OFF!', star: 'Source'
    }
  };

  root.Content = { PHRASES: PHRASES, EXAM: EXAM, RANKS: RANKS, MARKS: MARKS, DUCK: DUCK, UI: UI };
})(window);
