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
    ['temporary', 'senior', 'Временному решению десять лет. Оно меня переживёт', 'The temporary fix turned ten. It will outlive me'],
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
    ['off-by-one', 'kittens', 'Пять котят в массиве. Берём kittens[5]', 'Five kittens in the array. Let’s access kittens[5]'],
    ['cache', 'butt', 'А Ctrl+F5? А кэш почистить? А в инкогнито?', 'Did you hard refresh? Clear the cache? Try incognito?'],
    ['null', 'missing', 'Cannot read properties of undefined (reading ‘cat’)', 'Cannot read properties of undefined (reading ‘cat’)'],
    ['nan', 'glitch', 'typeof NaN === "number". Спасибо, вопросов нет', 'typeof NaN === "number". Thanks, no further questions'],
    ['race', 'duel', 'Состояние гонки: оба первые', 'Race condition: we both got here first'],
    ['memory-leak', 'liquid', 'Память немного подтекает. Перезапускаем по ночам', 'There’s a small memory leak. We just restart it nightly'],
    ['stack-overflow', 'stack', 'Stack overflow. Не сайт. Стек', 'Stack overflow. Not the site. The stack'],
    ['segfault', 'glitch', 'Segmentation fault (core dumped)', 'Segmentation fault (core dumped)'],
    ['bug-ticket', 'judge', 'Баг-репорт: «Не работает». Приоритет: критический', 'Bug report: “It doesn’t work.” Priority: critical'],
    ['cant-reproduce', 'loaf', 'Не воспроизводится. Закрываю', 'Cannot reproduce. Closing'],
    ['bug-born', 'belly', 'Баг дожил до релиза. Теперь он фича', 'Bugs never disappear. They get promoted to features'],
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
    ['copy-paste', 'kittens', 'Ctrl+C, Ctrl+V. Теперь багов пять', 'Ctrl+C, Ctrl+V. Now it’s five bugs'],
    ['psychopath', 'judge', 'Пиши код так, будто его будет поддерживать психопат, который знает, где ты живёшь', 'Write code as if the next maintainer is a psychopath who knows where you live'],
    ['no-code', 'missing', 'Нет кода — нет проблем', 'No code, no problems'],
    ['premature', 'sleep', 'Преждевременная оптимизация — корень всех зол. Поэтому я сплю', 'Premature optimization is the root of all evil. So I nap'],
    ['lazy', 'loaf', 'Я не ленивый, я загружаюсь по требованию', 'I’m not lazy, I’m lazily loaded'],
    ['ripen', 'sleep', 'Тикет отлежался две недели и отпал сам', 'Let the ticket sit for two weeks. It closed itself'],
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

    // собрано по форумам и рассказам: ситуации настоящие, формулировки свои
    ['wrong-label', 'panic', 'Выключил сервер с нужной наклейкой. Наклейка была не с того сервера', 'Shut down the server with the right label. The label was on the wrong server'],
    ['shutdown-h', 'hang', 'Набрал shutdown -h вместо -r. До сервера восемь часов на самолёте', 'Typed shutdown -h instead of -r. The server is an eight-hour flight away'],
    ['vacuum', 'cable', 'Сервер падал ровно в 19:00. В 19:00 уборщица включала пылесос', 'The server died at 7 PM sharp. At 7 PM the cleaner needed a socket'],
    ['under-desk', 'sleep', 'Весь колл-центр работал на ноутбуке под чьим-то столом. Ноутбук сел', 'The whole call center ran on a laptop under someone’s desk. The battery died'],
    ['drop-twice', 'cone', 'Удалил прод вместо локальной базы. Восстановили. Назавтра удалил снова', 'Dropped prod instead of local. They restored it. Next day I dropped it again'],
    ['backup-inside', 'stack', 'Бэкап базы лежит в той же базе. Далеко ходить не надо', 'The database backup lives in the same database. Very convenient'],
    ['prod-in-readme', 'hide', 'Первый день. Делал всё по инструкции. В инструкции был пароль от прода', 'Day one. Followed the setup guide exactly. The guide had the prod password'],
    ['test-to-prod', 'panic', 'Тестовый сервер был подключён к боевому. Тесты прошли. По клиентам', 'The test server was wired to production. The tests ran. On customers'],
    ['status-green', 'loaf', 'Лежит всё. Статус-страница зелёная: обновить её тоже некому', 'Everything is down. The status page is green: it went down with the rest'],
    ['test-1', 'hide', 'Письмо «test 1» ушло всей базе. Один клиент спрашивает про «test 2»', '“test 1” went out to every customer. One is asking about “test 2”'],
    ['ignore-alert', 'loaf', 'Этот алерт игнорируй. Этот тоже. А этот — только если три раза подряд', 'Ignore this alert. This one too. That one, only if it fires three times'],
    ['alert-mute', 'sleep', 'Мониторинг слал 300 алертов в день. Канал заглушили. Стало стабильно', 'Monitoring sent 300 alerts a day. We muted the channel. Very stable now'],
    ['new-year-duty', 'laptop', '31 декабря, 23:50. Дежурю. Автор кода уже на Бали', 'Dec 31, 11:50 PM. I’m on call. The author of the code is in Bali'],
    ['fixed-itself', 'belly', 'Пока искал ноутбук, прод поднялся сам. В отчёте написал «устранено»', 'Prod recovered while I looked for my laptop. I wrote “resolved” in the report'],
    ['disk-full', 'fat', 'Кончилось место. 190 гигабайт логов о том, что кончается место', 'Disk full. 190 GB of logs warning that the disk is almost full'],
    ['cloud-bill', 'fat', 'Поднял в облаке стенд на часик. В марте. Счёт пришёл бухгалтерии', 'Spun up a cloud box for an hour. In March. Finance got the bill'],
    ['ssh-firewall', 'box', 'Поправил файрвол по SSH. Последнее, что я увидел: «правила применены»', 'Edited the firewall over SSH. The last thing I saw was “rules applied”', 'DROP ALL'],
    ['yaml', 'hang', 'Один пробел в YAML. Двенадцать коммитов «fix ci»', 'One space in the YAML. Twelve commits called “fix ci”'],
    ['500-miles', 'long', 'Почта не уходит дальше 500 миль. Проверили. Правда не уходит', 'Email won’t travel more than 500 miles. We checked. It really won’t'],
    ['tuesday', 'stare', 'Баг: по вторникам не печатает. Смеялись до вторника', 'Bug report: won’t print on Tuesdays. We laughed until Tuesday'],
    ['mrs-null', 'missing', 'Фамилия клиентки Null. Форма считает, что её нет', 'The customer’s last name is Null. The form says she doesn’t exist'],
    ['wrong-file', 'dizzy', 'Час правил файл, ничего не менялось. Файл был от другого проекта', 'Edited the file for an hour, nothing changed. It was another project’s file'],
    ['flaky', 'sleep', 'Тест красный. Перезапустил — зелёный. Мержим, пока спит', 'Test is red. Reran it: green. Merge before it wakes up'],
    ['explained-it', 'belly', 'Пока описывал баг коллеге, сам всё понял. Коллега так и не ответил', 'Solved the bug while typing it out to a coworker. They never got to reply'],
    ['leap-day', 'hunt', 'Этот баг бывает раз в четыре года. Засада до 29 февраля', 'This bug shows up once every four years. Staking it out until February 29'],
    ['fast-click', 'hunt', 'Баг ловится, только если очень быстро кликать. Тестировщик умеет', 'The bug only appears if you click really fast. Our tester clicks really fast'],
    ['docs-serega', 'missing', 'Документация есть. Её зовут Серёга. Серёга в отпуске', 'We do have documentation. His name is Greg. Greg is on vacation'],
    ['todo-mine', 'long', 'Оставил TODO с подробным планом. Два года висит. С моей фамилией', 'Left a TODO with a detailed plan. Two years on, it’s still there. So is my name'],
    ['old-new-new2', 'stack', 'Папки: old, new, new2. Работает old', 'Folders: old, new, new2. Production runs on old'],
    ['five-frameworks', 'kittens', 'В проекте пять фреймворков. По одному от каждого техлида', 'Five frameworks in the project. One per tech lead'],
    ['minor-update', 'push', 'Минорное обновление. Сборка упала мажорно', 'A minor update. The build failed in a major way'],
    ['lockfile', 'cable', 'Конфликт в package-lock.json. Удалил файл. Теперь конфликт с командой', 'Conflict in package-lock.json. Deleted it. Now the conflict is with the team'],
    ['five-nulls', 'kittens', 'В базе пять видов пустоты: null, "", "NULL", "-" и «нет»', 'Five kinds of nothing in the database: null, "", "NULL", "-" and "none"'],
    ['forgot-index', 'loaf', 'Запрос шёл 40 минут. Добавил индекс — 40 миллисекунд. Премию не дали', 'The query took 40 minutes. Added an index: 40 ms. No bonus'],
    ['users-tmp', 'fat', 'Таблица users_tmp. Восемь миллионов строк. Биллинг читает из неё', 'A table called users_tmp. Eight million rows. Billing reads from it'],
    ['excel-core', 'fat', 'Вся компания держится на экселе. Файл открыт у Людмилы, только чтение', 'The whole company runs on one spreadsheet. Linda has it open. Read-only'],
    ['fifty-comments', 'cone', '50 комментариев к пулреквесту. 49 про названия, один: «а зачем это?»', '50 comments on my PR. 49 about naming, one says “why do we need this?”'],
    ['quick-call', 'long', 'Созвон на пятнадцать минут. Пошёл второй час', 'Quick 15-minute call. Now entering its second hour'],
    ['share-jobs', 'panic', 'Показал экран начальнику. Соседняя вкладка: вакансии', 'Shared my screen with my boss. Next tab over: job listings'],
    ['two-jobs', 'duel', 'Две работы, два стендапа в 10:00. Микрофон включён в обоих', 'Two jobs, two stand-ups at 10:00. Unmuted in both'],
    ['muted-speech', 'stare', 'Три минуты объяснял архитектуру. Микрофон был выключен', 'Explained the architecture for three minutes. On mute'],
    ['same-standup', 'loaf', 'Вчера делал задачу. Сегодня делаю задачу. Блокеров нет, есть задача', 'Yesterday: the ticket. Today: the ticket. No blockers, just the ticket'],
    ['story-points', 'duel', '«Стори-пойнты — это не часы». — «Понял. А сколько это в часах?»', '“Story points aren’t hours.” “Got it. How many hours is that?”'],
    ['demo-effect', 'glitch', 'Месяц работало. Показал заказчику — перестало', 'Worked for a month. Showed it to the client. Stopped working'],
    ['nothing-pressed', 'stare', '«Ничего не нажимали, оно само»', '“I didn’t press anything. It just did that”'],
    ['burned-pc', 'butt', '«Компьютер сгорел!» Три этажа пешком. Нажал кнопку питания', '“The computer burned out!” Three flights of stairs. Pressed the power button'],
    ['photo-screen', 'hang', 'Прислали скриншот ошибки. Фото монитора. Боком. В ворде', 'They sent a screenshot. It’s a photo of the monitor. Sideways. In a Word file'],
    ['quarter-close', 'pray', '1С обновили. В последний день квартала. Перед сдачей отчёта', 'They updated the accounting software. On the last day of the quarter'],
    ['paid-in-ads', 'box', 'Предложили оплату рекламой. На сайте, который я им и делаю', 'They offered to pay in ad space. On the site I’m building for them', 'ВАША РЕКЛАМА|YOUR AD HERE'],
    ['version-one', 'liquid', 'Семь правок макета. Утвердили первый вариант', 'Seven rounds of changes. They approved version one'],
    ['like-avito', 'belly', '«Нужно как Авито, только проще. Бюджет 30 тысяч»', '“We need eBay, but simpler. The budget is $300”'],
    ['nda-idea', 'hide', '«Идея на миллиард. Подробности после NDA». Это доставка еды', '“It’s a billion-dollar idea. Sign the NDA first.” It’s food delivery'],
    ['greenfield', 'hide', 'На собесе: «легаси почти нет». Первый день: ветка называется php5', 'Interview: “hardly any legacy.” Day one: the branch is called php5'],
    ['six-rounds', 'liquid', 'Шесть этапов, два тестовых. Отказ прислал робот', 'Six rounds, two take-homes. A bot sent the rejection'],
    ['release-no-qa', 'cone', 'Тестировщик узнал о релизе. Из отзывов в магазине приложений', 'QA found out about the release. From the app store reviews'],
    ['german', 'long', 'Вёрстка идеальная. Потом пришёл перевод на немецкий', 'The layout was perfect. Then the German translation arrived'],
    ['barsik27', 'stack', 'Пароль меняем каждый месяц. Сейчас Barsik27!', 'We rotate passwords monthly. We’re on Whiskers27!'],
    ['admin-admin', 'hide', 'admin / admin. Подошло. Лучше бы не подошло', 'admin / admin. It worked. I wish it hadn’t'],
    ['nine-seconds', 'push', 'ИИ-агент удалил базу за девять секунд. Извинялся дольше', 'The AI agent deleted the database in nine seconds. The apology took longer'],
    ['code-freeze', 'push', 'Код-фриз. Всем сказали ничего не трогать. Агенту тоже сказали', 'Code freeze. Everyone was told not to touch anything. So was the agent'],
    ['ai-temp-files', 'missing', 'Попросил ИИ почистить временные файлы. Временным оказалось всё', 'Asked the AI to clear temp files. Turns out everything is temporary'],
    ['ai-indent', 'liquid', 'Попросил ИИ поправить отступ. Изменено 47 файлов', 'Asked the AI to fix the indentation. 47 files changed'],
    ['msdn-cd', 'senior', 'Весь интернет был на трёх дисках. Назывался MSDN', 'The whole internet came on three CDs. It was called MSDN'],
    ['pascal-dict', 'senior', 'Английский выучил по Паскалю. Знаю begin, end и runtime error', 'Learned English from Turbo Pascal. I can say “begin”, “end” and “runtime error”'],
    ['floppy-seven', 'senior', 'Проект на восьми дискетах. Седьмая не читается', 'The project is on eight floppies. Number seven won’t read'],
    ['squared-paper', 'laptop', 'Писал программу в тетрадке в клетку. Компилировал в голове', 'Wrote programs in a paper notebook. Compiled them in my head'],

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
    ['Кря. Что в логах?', 'Quack. Did you check the logs?'],
    ['Кря. Расскажи с самого начала', 'Quack. Start from the beginning'],
    ['Кря. А что менялось последним?', 'Quack. What did you change last?'],
    ['Кря. Ты точно в той ветке?', 'Quack. Are you sure that’s the right branch?'],
    ['Кря. Файл сохранён?', 'Quack. Did you save the file?'],
    ['Кря. А это точно тот сервер?', 'Quack. Is that the right server?'],
    ['Кря. Прочитай ошибку. Вслух', 'Quack. Read the error. Out loud'],
    ['Кря. Может, поспать?', 'Quack. Maybe get some sleep?']
  ];


  /* Что отвечает кот, если его ткнуть */
  var CATSAYS = {
    safari: ['Сафари? В Хроме у меня работало', 'Safari? It worked in Chrome'], firefox: ['Firefox! Ты уже второй за год', 'Firefox! You’re the second one this year'], inside: ['Меня открыли внутри другого приложения. Тут тесно', 'You opened me inside another app. It’s cramped in here'],
    any: [['мяу', 'meow'], ['мр?', 'mrp?'], ['не сейчас', 'not now'], ['я работаю', 'I’m working'], ['билд идёт, жди', 'building, wait'], ['тут тепло', 'it’s warm here'], ['а в логах что?', 'did you check the logs?'], ['заведи тикет', 'open a ticket'], ['у меня работало', 'worked for me']],
    poke: [['хватит', 'stop it'], ['ещё раз, и я уроню кружку', 'once more and the mug goes'], ['429, слишком много запросов', '429, too many requests'], ['я тебя запомнил', 'I will remember this'], ['у меня есть когти', 'I do have claws']],
    friday: [['сегодня не деплоим', 'no deploys today'], ['пятница, лапы прочь', 'it’s Friday, paws off']],
    weekend: [['сегодня выходной', 'it’s the weekend'], ['иди погуляй', 'go outside']],
    night: [['спать кто будет?', 'have you tried sleep?'], ['это подождёт до утра', 'it can wait till morning']],
    lunch: [['обед был?', 'had lunch yet?'], ['корм где?', 'where’s the food?']]
  };

  /* Клички для зала. Человек их не выбирает: имя считается из номера паспорта */
  var NAMES = {
    ru: [['Барсик', 'Мурзик', 'Пушок', 'Рыжик', 'Васька', 'Сёма', 'Тишка', 'Кузя', 'Маркиз', 'Фантик', 'Борис', 'Персик', 'Локи', 'Симба', 'Батон', 'Кекс', 'Граф', 'Тимоша', 'Филя', 'Бублик', 'Пельмень', 'Компот', 'Сырок', 'Шпрот'],
      ['Сегфолтов', 'Костылёв', 'Хотфиксов', 'Деплоев', 'Бэкапов', 'Кронов', 'Мержин', 'Нуллов', 'Таймаутов', 'Ребейзов', 'Докеров', 'Логов', 'Кэшев', 'Рекурсин', 'Легасин', 'Регуляркин', 'Дедлайнов', 'Прокрастинов', 'Скобкин', 'Байтов', 'Патчев', 'Портов', 'Релизов', 'Дампов']],
    en: [['Whiskers', 'Mittens', 'Biscuit', 'Pickles', 'Gary', 'Waffles', 'Simba', 'Loki', 'Mango', 'Noodle', 'Tofu', 'Pancake', 'Dumpling', 'Boris', 'Muffin', 'Ziggy', 'Socks', 'Pudding', 'Felix', 'Bagel', 'Sprat', 'Nugget', 'Button', 'Duke'],
      ['O’Segfault', 'McHotfix', 'von Deploy', 'Backupson', 'Cronwell', 'Mergerton', 'Nullman', 'Timeout', 'Rebaseman', 'Dockerty', 'Logsworth', 'Cacheman', 'Recursio', 'Legacy', 'Regexford', 'Deadline', 'Bracketts', 'Byteman', 'Patchett', 'Portman', 'Releaseman', 'Dumpster', 'Semicolon', 'Overflow']]
  };

  /* Темы: каждая фраза ровно в одной. FINDS — слова, по которым фразу тоже ищут */
  var TOPICS = {
    prod: { name: ['Прод', 'Prod'], ids: 'works-dont-touch friday-deploy prod-down two-am-call hotfix cron temporary uptime dont-turn-off dns rollback ftp certificate memory-leak microservices monolith wrong-label shutdown-h vacuum under-desk prod-in-readme status-green ignore-alert alert-mute new-year-duty fixed-itself disk-full cloud-bill ssh-firewall yaml 500-miles docker rm-rf'.split(' ') },
    data: { name: ['Базы и данные', 'Databases'], ids: 'drop-table no-backup two-types drop-twice backup-inside test-to-prod five-nulls forgot-index users-tmp excel-core clue mrs-null float encoding test-1'.split(' ') },
    code: { name: ['Код и баги', 'Code and bugs'], ids: 'works-on-my-machine one-line-diff not-a-bug bug-hunt heisenbug quantum-bug why-works semicolon cyrillic-c off-by-one race stack-overflow segfault bug-ticket cant-reproduce bug-born edge-case timezone regex works-first-time tests-green tests-later vim binary count-from-zero compiling udp tuesday wrong-file flaky explained-it leap-day fast-click hello-world localhost lazy ripen premature no-code'.split(' ') },
    legacy: { name: ['Легаси', 'Legacy code'], ids: 'legacy spaghetti left-pad todo-2014 here-be-dragons magic final-final naming comments-lie rewrite copy-paste psychopath docs-serega todo-mine old-new-new2 five-frameworks read-docs'.split(' ') },
    web: { name: ['Веб', 'Web'], ids: 'console-log nan null node-modules jquery css-center z-index important cache chrome minor-update german'.split(' ') },
    git: { name: ['Git и ревью', 'Git and reviews'], ids: 'git-pray force-push who-broke-it merge-conflict lgtm ten-lines-review detached-head fix-fix rebase tabs-spaces secrets open-source fifty-comments lockfile'.split(' ') },
    work: { name: ['Созвоны и сроки', 'Calls and deadlines'], ids: 'meeting can-you-hear estimate deadline urgent interview junior-5-years ten-years-swift quick-call share-jobs two-jobs muted-speech same-standup story-points greenfield six-rounds release-no-qa'.split(' ') },
    client: { name: ['Заказчики и коллеги', 'Clients and coworkers'], ids: 'five-minutes printer requirements demo-effect nothing-pressed burned-pc photo-screen quarter-close paid-in-ads version-one like-avito nda-idea barsik27 admin-admin'.split(' ') },
    ai: { name: ['Нейросети', 'AI'], ids: 'ai-almost ai-right ai-package ai-tests vibe limits who-reviews nine-seconds code-freeze ai-temp-files ai-indent'.split(' ') },
    old: { name: ['Как раньше', 'The old days'], ids: 'so-1-answer so-duplicate exam-paper book-1200 dialup no-internet hand-made msdn-cd pascal-dict floppy-seven squared-paper'.split(' ') },
    life: { name: ['Сон и кофе', 'Sleep and coffee'], ids: 'headphones context remote night-code coffee sleep-404'.split(' ') }
  };
  var FINDS = { 'lgtm': 'ревью review пулреквест мерж', 'ten-lines-review': 'ревью review', 'fifty-comments': 'ревью review', 'who-reviews': 'ревью review код', 'two-types': 'бэкап резервная', 'one-line-diff': 'фронт вёрстка css платёж', 'css-center': 'вёрстка фронт', 'z-index': 'вёрстка фронт css', 'important': 'вёрстка фронт css', 'german': 'вёрстка фронт локализация', 'jquery': 'фронт js', 'null': 'js фронт ошибка', 'nan': 'js фронт', 'friday-deploy': 'деплой релиз', 'rollback': 'деплой релиз откат', 'prod-down': 'прод упал', 'status-green': 'прод упал', 'two-am-call': 'дежурство алерт ночь', 'new-year-duty': 'новый год дежурство', 'ignore-alert': 'дежурство мониторинг', 'cron': 'легаси скрипт', 'dns': 'сеть', 'quarter-close': '1с бухгалтерия', 'barsik27': 'пароль безопасность', 'admin-admin': 'пароль безопасность', 'secrets': 'пароль безопасность env', 'interview': 'собеседование алгоритмы', 'six-rounds': 'собеседование', 'greenfield': 'собеседование легаси', 'junior-5-years': 'вакансия собеседование', 'ten-years-swift': 'вакансия собеседование', 'release-no-qa': 'тестировщик qa релиз', 'fast-click': 'тестировщик qa', 'tests-green': 'тесты qa', 'tests-later': 'тесты qa', 'flaky': 'тесты ci', 'yaml': 'ci пайплайн kubernetes', 'docker': 'контейнер', 'printer': 'принтер админ', 'burned-pc': 'поддержка админ', 'photo-screen': 'поддержка скриншот', 'excel-core': 'эксель excel', 'meeting': 'созвон митинг', 'quick-call': 'созвон митинг', 'muted-speech': 'созвон митинг', 'can-you-hear': 'созвон митинг zoom', 'same-standup': 'стендап дейлик', 'two-jobs': 'стендап созвон', 'share-jobs': 'созвон увольнение', 'estimate': 'сроки оценка', 'deadline': 'сроки', 'urgent': 'сроки менеджер', 'story-points': 'сроки оценка скрам', 'timezone': 'время дата', 'compiling': 'компиляция с++ раст', 'segfault': 'c++ си память', 'memory-leak': 'память', 'book-1200': 'с++ плюсы', 'regex': 'регулярка', 'force-push': 'гит', 'rebase': 'гит', 'merge-conflict': 'гит мерж', 'detached-head': 'гит' };

  /* Стеки для тестов: имя, метка на дискете и в паспорте, цвет */
  var STACKS = {
    js: { name: 'JavaScript', mark: 'JS', color: '#f0d13c' }, ts: { name: 'TypeScript', mark: 'TS', color: '#3f7fd0' }, react: { name: 'React', mark: 'React', color: '#5fc8dd' }, vue: { name: 'Vue', mark: 'Vue', color: '#45b483' },
    css: { name: 'HTML / CSS', mark: 'CSS', color: '#e4502f' }, node: { name: 'Node.js', mark: 'Node', color: '#6ba44c' }, php: { name: 'PHP', mark: 'PHP', color: '#7d84b8' }, py: { name: 'Python', mark: 'Py', color: '#4b86b8' },
    java: { name: 'Java', mark: 'Java', color: '#d9762b' }, kotlin: { name: 'Kotlin', mark: 'Kt', color: '#9a6be0' }, cs: { name: 'C#', mark: 'C#', color: '#8a4fb0' }, go: { name: 'Go', mark: 'Go', color: '#58c0d8' },
    rust: { name: 'Rust', mark: 'Rust', color: '#b5663a' }, cpp: { name: 'C / C++', mark: 'C++', color: '#5674a8' }, swift: { name: 'Swift / iOS', mark: 'Swift', color: '#f0733a' }, '1c': { name: ['1С', '1C'], mark: ['1С', '1C'], color: '#f2c230' },
    sql: { name: 'SQL', mark: 'SQL', color: '#c9a24b' }, algo: { name: ['Алгоритмы', 'Algorithms'], mark: 'O(n)', color: '#c86a8a' }, ds: { name: ['Данные и ML', 'Data & ML'], mark: 'ML', color: '#4aa0a0' },
    git: { name: 'Git', mark: 'Git', color: '#e0593a' }, linux: { name: 'Linux', mark: '$ _', color: '#4c5563' }, docker: { name: 'Docker / K8s', mark: 'K8s', color: '#4a9fe0' }, net: { name: ['Сеть и защита', 'Net & security'], mark: 'NET', color: '#5a9a8c' }, qa: { name: ['Тестирование', 'QA'], mark: 'QA', color: '#8cb84a' }
  };

  var UI = {
    ru: {
      title: 'DevCats: кот, который понимает твой код', next: 'Следующий кот', hit: 'В точку', unhit: 'На стене', share: 'Поделиться', md: 'В пулреквест',
      f1: 'Кот', f2: 'Игры', f3: 'Тесты', f4: 'Паспорт', f5: 'Зал', f6: 'Живые', f7: 'Стена', f0: 'Выход',
      menu: 'Меню', loading: 'Загружаем…', loadErr: 'Не загрузилось. Проверь интернет и попробуй ещё раз.', wallGo: 'К котам',
      dayTitle: 'Задачи дня', dayHint: 'Одни на всех, каждая на пару минут.', dayNext: 'Новые через {h} ч {m} мин.', daySoon: 'Новые через {m} мин.', dayInH: 'Новые через {h} ч', dayDone: 'День {n} закрыт', daySum: 'Счёт {n} из {m}.', dayDare: 'Задачи у всех одни. А у тебя сколько?', dayOf: '{n} из {m}', dayShare: 'Похвастаться', dayN: 'День {n}', dayAll: 'Сегодня у всех одинаковая', dayGoOn: 'Начато', dayFail: 'Не вышло', dayNot: 'ещё не сыграно', daySolved: 'Решено {n} из {m}', dayPlayed: 'Сыграно {n}, решено {w}', dayPlay: 'Сыграно {n} из {m}', dayGo: 'Дальше: {s}', dayEnd: 'День закрыт: {n} из {m}', dayLog: 'постмортем дня {n}', dayWas: 'Вчера было {n} из {m}. ', dayHere: 'Новые уже здесь', dayTom: 'Завтрашнее дело: «{s}»', dayLocal: 'Счёт и серию помнит только этот браузер.', streakGone: 'Было дней подряд: {n}. Потом пропуск, считаем заново.', streakTop: 'рекорд {n}', noSave: 'Браузер ничего не запоминает. Закроешь вкладку, и счёт пропадёт', back: 'Задачи сегодня новые. Я проверил', awayMin: 'Тебя не было {n} мин. Я сказал, что ты на созвоне', awayLong: 'Тебя долго не было. Я сказал, что ты на созвоне', turned: 'Кто перевернул прод?', backWas: 'Вчера у тебя {n} из {m}. Задачи уже новые',
      streak: 'Дней подряд: {n}', streakRow: 'Дней подряд', arcTitle: 'Поиграть', arcHint: 'Сколько угодно раз, рекорд запомним.', best: 'Рекорд: {n}', play: 'Играть', goOn: 'Продолжить', training: 'тренировка', quit: 'Выйти', rulesBtn: 'Правила', paused: 'Пауза', gotIt: 'Понятно', restart: 'Заново',
      rank: 'Звание', rankNext: 'Следующее: {r}, нужно {n}', result: 'Результат', newBest: 'новый рекорд', again: 'Ещё раз', trainMore: 'Тренировка', trainNext: 'Ещё одна', trainNote: 'Тренировка. В счёт дня не идёт', otherGames: 'Все игры', resCopied: 'Результат скопирован. Кидай в чат',
      firstDay: 'Раньше тебя это сегодня никто не решал.', firstArc: 'Сегодня сюда ещё никто не заходил.', topOne: 'Сегодня играли: {n}. Лучше тебя никого.', others: 'Сегодня играли: {n}. У {p}% счёт ниже.', othersLow: 'Сегодня играли: {n}. Пока все впереди, но день длинный.',
      hallGate: 'Сдай экзамен, и кот появится здесь. Кличку выдаём мы, имя и почту не спрашиваем.', hallGo: 'Сдать экзамен', hallLoad: 'Открываем зал…', hallErr: 'Зал не отвечает. Проверь интернет и попробуй ещё раз.', hallOff: 'Зал работает только на devcats.netlify.app.', hallCount: 'Котов в зале: {n}', hallTop: 'Коты недели', hallNew: 'Новенькие', hallAlone: 'Твой кот здесь первый. Позови коллег: чужие паспорта появятся тут.', hallFish: 'Рыбок осталось: {n}', pet: 'Погладить', fish: 'Рыбка', noFish: 'Рыбки кончились. Завтра дадут ещё три', already: 'На сегодня этот кот поглажен. Завтра можно ещё', hallLeave: 'Забрать кота из зала', hallLeft: 'Кота забрали. Его больше никто не видит', passHall: 'Выпустить кота в зал', duty: 'На посту: день {n}', away: 'Пока тебя не было: ♥ {p}, рыбок {f}', gift: { 3: 'Коту выдали бубенчик', 7: 'Коту выдали шарф', 14: 'Коту выдали наушники', 30: 'Коту выдали корону' }, giftNext: '{g} на {n}-й день', gifts: { 3: 'Бубенчик', 7: 'Шарф', 14: 'Наушники', 30: 'Корона' }, slow: 'Слишком быстро. Подожди минуту',
      levels: ['Котёнок', 'Джун', 'Мидл', 'Сеньор'], levelFor: ['Первые недели', 'Первый год на работе', 'Знаешь, что внутри', 'Чинишь это ночью на проде'],
      qTitle: 'Тесты по стекам', qHint: 'Возьми дискету и выбери уровень. Пять вопросов, каждый ответ сразу объясняем.', qFirst: 'Сданные уровни идут в паспорт', qPassed: 'Сдано уровней: {n} из {m}', qWeb: 'Веб', qLang: 'Языки', qData: 'Данные', qOps: 'Хозяйство',
      qPick: 'Начни с любого уровня.', qRule: '5 вопросов. Сдано, если верных 4', qNever: 'не начат', qOk: 'сдан {n}/5', qBad: '{n}/5', qOf: 'Вопрос {n} из {m}', qRight: 'Верно: {n}', qYes: 'Верно.', qNo: 'Мимо.', qNext: 'Дальше', qDone: 'Итог',
      qAce: 'Сдано без единой ошибки', qWin: 'Сдано', qLose: 'В этот раз мимо', qWinText: 'Виза уже в паспорте. Следующий уровень: {l}.', qTopText: 'Выше уровней нет. Виза уже в паспорте, можно идти учить остальных.', qLoseText: 'Для сдачи нужно {n} верных. Разбор ошибок рядом, вопросы в следующий раз будут другие.', qMiss: 'Разбор ошибок', qLine: 'Строка {n}', qOther: 'Другие стеки', qOthers: 'Этот уровень сдают {p}% (попыток: {n}).',
      qShare: 'Тест «{s}», уровень «{l}»: сдано, {n} из 5. А ты?', qShareNo: 'Тест «{s}», уровень «{l}»: завален, {n} из 5. Попробуй лучше',
      hExam: 'Экзамен', hExamNo: '50 пунктов, минуты две', hTests: 'Тесты', hTestsNo: 'ни одной визы', hGames: 'Игры', hGamesWon: 'задач решено: {n}', hGamesNo: 'ни одной решённой задачи', hHall: 'Зал', hHallNo: 'твоего кота там пока нет', hGh: 'какой ты кот, если верить коммитам',
      hOpen: 'Показать паспорт', hText: 'Паспорт растёт сам: за каждый тест по визе. Кличку выдали мы, менять нельзя.', hTextNo: 'Кличку коту уже выдали. Породу впишем после экзамена: 50 пунктов, отметь, что с тобой было.', hVs: 'У тебя {n} из 50, у друга {f}.',
      pNoBreed: 'не установлена', pNoNote: 'На осмотр не явился. Сидит под диваном, видно только глаза.', pVisas: 'Сданные тесты', examTick: 'Отметь хоть что-то', vsWin: 'У друга {f}. Ты впереди', vsLess: 'У друга {f}. Не хватает {n}', vsTie: 'Ровно как у друга: {f}',
      shareWon: '{n} против {f}, я старше. Кто следующий?', shareLost: '{n} против {f}. Признаю, у тебя больше. Кто следующий?', shareTie: 'У нас по {n} из 50. Кто следующий?',
      hallIn: 'Твой кот в зале. Заходи: на третий день дадут бубенчик', hallOut: 'Твоего кота тут нет', hallReady: 'Паспорт у тебя есть. В зале увидят кличку, породу, счёт и сданные тесты. Имя и почту не спрашиваем.', hallEmpty: 'В зале пусто. Твой кот может стать первым.', hallNeed: 'Гладить могут коты с паспортом. Выпусти сюда своего', retry: 'Ещё раз',
      bug: 'Баг. Лови', bugGot: 'Баг пойман. Всего: {n}', bugTwo: 'Один исправлен. Появилось два', laser: 'Лазерная указка',
      snowGone: 'Снежный кот растаял. Вернётся в декабре',
      ctFind: 'Искать кота', ctPlace: 'ревью, бэкап, созвон…', ctHint: 'Набери слово или выбери тему, и пойдут коты только про неё.', ctAll: 'Всё подряд', ctNone: 'Про это кота пока нет. Попробуй короче.', topicOn: '{t}: {n} из {m}',
      seen: 'Коты: {n} из {m}', today: 'Кот дня', rare: 'Редкий окрас!',
      copied: 'Ссылка скопирована', copiedMd: 'Markdown скопирован. Вставляй в ревью', copyFail: 'Не вышло скопировать. Вот ссылка: ', pinned: 'Кот на стене', unpinned: 'Снят со стены', noPin: 'Рад, что совпало. Но на стену вешают только котов', saved: 'Картинка сохранена', copiedPic: 'Картинка в буфере, вставляй в чат', asLink: 'Лучше ссылку', asFile: 'Файлом', seenAll: 'Коты кончились. Дальше по второму кругу',
      examTitle: 'Экзамен для тех, кто кодил до нейросетей', examHint: 'Отметь, что было. Ответы остаются у тебя, в паспорт идёт только счёт.', examDone: 'Выдать паспорт', examReset: 'Сброс', examFriend: 'Тебе бросили вызов: {n} из 50. Отметь, что было у тебя.', of: 'из',
      ghTitle: 'Какой ты кот, если верить коммитам', ghHint: 'Смотрим последние 100 публичных коммитов: сообщения и время. Запрос идёт из твоего браузера прямо в GitHub.', ghPlace: 'ник на GitHub', ghGo: 'Осмотреть', ghLoad: 'Щупаем коммиты…',
      gh404: 'Такого ника на GitHub нет. Проверь, как пишется.', ghNone: 'Публичных коммитов не нашлось. Кот домашний, наружу не ходит.', ghLimit: 'GitHub просит подождать: слишком много запросов. Попробуй через минуту.', ghErr: 'GitHub не отвечает. Проверь интернет и попробуй ещё раз.',
      liveNone: 'Фотографии ещё не проявили', liveSeen: 'Живой кот {n} из {m}', liveWord: 'Другая подпись', livePhoto: 'Фото: ', liveCrop: ', кадрировано',
      wallEmpty: 'Пока пусто. Когда кот попадёт в точку, нажми клавишу с сердечком, и он окажется здесь.', wallTitle: 'Твоя стена', remove: 'Снять',
      exit: ['Отсюда не выходят. Попробуй :q!', 'E37: Есть несохранённый кот (добавь ! чтобы выйти)', 'Процесс кот.exe не отвечает. Он вас игнорирует', 'Выход там же, где вход. Вход не найден', 'Ладно. Но кот запомнил'],
      pass: 'Ветеринарный паспорт', passSub: 'разработчика', pName: 'Кличка', pBreed: 'Порода', pScore: 'Пережил', pMarks: 'Особые приметы', pConcl: 'Заключение', pVac: 'Привит от', pNight: 'Ночных коммитов', pFix: 'Сообщений «fix»', pWeekend: 'По выходным', pPeak: 'Пик активности', noname: 'Безымянный', stamp: 'ГОДЕН К ПРОДУ', stampNo: 'К ПРОДУ НЕ ПОДПУСКАТЬ',
      passShare: 'Поделиться паспортом', passClose: 'Закрыть', marksNone: 'не обнаружены', vac: 'PHP 4, IE6, вайб-кодинга', vacNo: 'пока ни от чего',
      shareText: 'Этот кот про меня', shareExam: 'Пережито {n} из 50. А у тебя?', light: 'Выключатель света', power: 'Питание монитора', duck: 'Резиновая утка', petCat: 'Кот. Можно гладить', calendar: 'Кот дня', lang: 'Switch to English', sound: 'Звук', keys: 'Клавиатура', off: 'Монитор выключен. Коту стало холодно.', note: 'НЕ ВЫКЛЮЧАТЬ!', star: 'Исходники', starS: 'Код', author: 'Автор'
    },
    en: {
      title: 'DevCats: a cat that gets your code', next: 'Next cat', hit: 'Too real', unhit: 'On the wall', share: 'Share', md: 'For a PR',
      f1: 'Cat', f2: 'Games', f3: 'Tests', f4: 'Passport', f5: 'Hall', f6: 'Live', f7: 'Wall', f0: 'Quit',
      menu: 'Menu', loading: 'Loading…', loadErr: 'That didn’t load. Check your connection and try again.', wallGo: 'Back to the cats',
      dayTitle: 'Today’s puzzles', dayHint: 'Same for everyone, a couple of minutes each.', dayNext: 'New ones in {h} h {m} min.', daySoon: 'New ones in {m} min.', dayInH: 'New ones in {h} h', dayDone: 'Day {n} done', daySum: 'Score {n} of {m}.', dayDare: 'Same puzzles for everyone. How did you do?', dayOf: '{n} of {m}', dayShare: 'Brag about it', dayN: 'Day {n}', dayAll: 'Same for everyone', dayGoOn: 'Started', dayFail: 'Failed', dayNot: 'not played yet', daySolved: 'Solved today: {n} of {m}', dayPlayed: 'Played {n} of {m}, solved {w}', dayPlay: 'Played {n} of {m}', dayGo: 'Next: {s}', dayEnd: 'Day done: {n} of {m}', dayLog: 'post-mortem, day {n}', dayWas: 'Yesterday you got {n} of {m}. ', dayHere: 'New ones are in', dayTom: 'Tomorrow’s case: “{s}”', dayLocal: 'Only this browser remembers your score and streak.', streakGone: 'You had {n} days in a row, then a gap. Counting from one.', streakTop: 'best {n}', noSave: 'This browser won’t save anything. Close the tab and the score is gone', back: 'New puzzles today. I checked', awayMin: 'You were gone {n} min. I said you were in a meeting', awayLong: 'You were gone a while. I said you were in a meeting', turned: 'Who flipped prod?', backWas: 'You got {n} of {m} yesterday. New puzzles are in',
      streak: 'Streak: {n}', streakRow: 'Streak', arcTitle: 'Just play', arcHint: 'As many times as you like. We keep your best score.', best: 'Best: {n}', play: 'Play', goOn: 'Continue', training: 'practice', quit: 'Quit', rulesBtn: 'Rules', paused: 'Paused', gotIt: 'Got it', restart: 'Restart',
      rank: 'Rank', rankNext: 'Next: {r}, at {n}', result: 'Score', newBest: 'new best', again: 'Play again', trainMore: 'Practice', trainNext: 'One more', trainNote: 'Practice. It doesn’t count towards today', otherGames: 'All games', resCopied: 'Result copied. Paste it in a chat',
      firstDay: 'You solved this one before anybody else today.', firstArc: 'Nobody has been here today. You’re the first.', topOne: 'Played today: {n}. Nobody beat you.', others: 'Played today: {n}. You beat {p}% of them.', othersLow: 'Played today: {n}. They’re all ahead for now, but the day is long.',
      hallGate: 'Take the exam and it will show up here. We pick the name and never ask for yours or your email.', hallGo: 'Take the exam', hallLoad: 'Opening the hall…', hallErr: 'The hall isn’t answering. Check your connection and try again.', hallOff: 'The hall only works on devcats.netlify.app.', hallCount: 'Cats in the hall: {n}', hallTop: 'Cats of the week', hallNew: 'Newcomers', hallAlone: 'Your cat is the first one here. Invite your team and their passports will show up.', hallFish: 'Fish left: {n}', pet: 'Pet', fish: 'Fish', noFish: 'Out of fish. You get three more tomorrow', already: 'You already petted this cat today', hallLeave: 'Take my cat out of the hall', hallLeft: 'Your cat is out. Nobody can see it anymore', passHall: 'Let the cat into the hall', duty: 'On duty: day {n}', away: 'While you were away: {p} pets, {f} fish', gift: { 3: 'Your cat got a bell', 7: 'Your cat got a scarf', 14: 'Your cat got headphones', 30: 'Your cat got a crown' }, giftNext: '{g} on day {n}', gifts: { 3: 'Bell', 7: 'Scarf', 14: 'Headphones', 30: 'Crown' }, slow: 'Too fast. Wait a minute',
      levels: ['Kitten', 'Junior', 'Mid', 'Senior'], levelFor: ['First weeks with it', 'First year on the job', 'You know what’s inside', 'You’ve fixed it in prod at night'],
      qTitle: 'Tests by stack', qHint: 'Grab a floppy and pick a level. Five questions, every answer explained right away.', qFirst: 'Passed levels go on your passport', qPassed: 'Levels passed: {n} of {m}', qWeb: 'Web', qLang: 'Languages', qData: 'Data', qOps: 'Housekeeping',
      qPick: 'Start anywhere.', qRule: 'Five questions. Four right to pass', qNever: 'not taken', qOk: 'passed {n}/5', qBad: '{n}/5', qOf: 'Question {n} of {m}', qRight: 'Right: {n}', qYes: 'Right.', qNo: 'Nope.', qNext: 'Next', qDone: 'Results',
      qAce: 'Passed without a single miss', qWin: 'Passed', qLose: 'Not this time', qWinText: 'The visa is in your passport. Next level: {l}.', qTopText: 'There’s no higher level. The visa is in your passport. Go teach the others.', qLoseText: 'You need {n} right to pass. Your misses are explained here, and next time the questions will differ.', qMiss: 'What you missed', qLine: 'Line {n}', qOther: 'Other stacks', qOthers: '{p}% pass this level (attempts: {n}).',
      qShare: 'Passed “{s}” at {l} level, {n} of 5. You?', qShareNo: 'Failed “{s}” at {l} level, {n} of 5. Do better',
      hExam: 'Exam', hExamNo: '50 things, about two minutes', hTests: 'Tests', hTestsNo: 'no visas yet', hGames: 'Games', hGamesWon: 'puzzles solved: {n}', hGamesNo: 'no puzzles solved yet', hHall: 'Hall', hHallNo: 'your cat isn’t there yet', hGh: 'what your commits say about you',
      hOpen: 'Show passport', hText: 'It grows on its own: pass a test, get a visa. We picked the name and it can’t be changed.', hTextNo: 'Your cat already has a name. The breed comes after the exam: 50 things, tick what you’ve been through.', hVs: 'You have {n} of 50, your friend has {f}.',
      pNoBreed: 'unknown', pNoNote: 'Missed the examination. Under the sofa, only the eyes are visible.', pVisas: 'Tests passed', examTick: 'Tick a box', vsWin: 'Your friend has {f}. You’re ahead', vsLess: 'Your friend has {f}. {n} to go', vsTie: 'Same as your friend: {f}',
      shareWon: '{n} to {f}, I’m older. Who’s next?', shareLost: '{n} to {f}. Fine, you’ve seen more. Who’s next?', shareTie: 'We both have {n} out of 50. Who’s next?',
      hallIn: 'Your cat is in the hall. It gets a bell the third day you visit', hallOut: 'Your cat isn’t here', hallReady: 'You already have a passport. The hall will show the name, the breed, the score and the tests you passed. We don’t ask for your name or email.', hallEmpty: 'The hall is empty. Your cat could be the first.', hallNeed: 'Only cats with a passport can pet. Let yours in first', retry: 'Try again',
      bug: 'A bug. Catch it', bugGot: 'Bug caught. Total: {n}', bugTwo: 'Fixed one. Two appeared', laser: 'Laser pointer',
      snowGone: 'The snow cat has melted. Back in December',
      ctFind: 'Find a cat', ctPlace: 'review, backup, call…', ctHint: 'Type a word or pick a topic to get cats about just that.', ctAll: 'Everything', ctNone: 'No cat about that yet. Try a shorter word.', topicOn: '{t}: {n} of {m}',
      seen: 'Seen {n} of {m}', today: 'Cat of the day', rare: 'Rare coat!',
      copied: 'Link copied', copiedMd: 'Markdown copied. Paste it in a review', copyFail: 'Couldn’t copy. Here’s the link: ', pinned: 'Pinned to the wall', unpinned: 'Taken off the wall', noPin: 'Glad it fits. But only cats go on the wall', saved: 'Picture saved', copiedPic: 'Picture copied. Paste it in a chat', asLink: 'Copy link', asFile: 'Download', seenAll: 'That’s it, you’ve seen them all. Second lap starts now',
      examTitle: 'An exam for people who coded before AI', examHint: 'Tick what you’ve done. Answers stay with you, only the score goes on the passport.', examDone: 'Get my passport', examReset: 'Reset', examFriend: 'You’ve been challenged: {n} out of 50. Tick what you’ve done.', of: 'of',
      ghTitle: 'What cat are you, judging by your commits', ghHint: 'We look at your last 100 public commits: messages and times. Your browser asks GitHub directly.', ghPlace: 'GitHub username', ghGo: 'Examine', ghLoad: 'Palpating the commits…',
      gh404: 'No such user on GitHub. Check the spelling.', ghNone: 'No public commits found. An indoor cat.', ghLimit: 'GitHub says too many requests. Try again in a minute.', ghErr: 'GitHub isn’t answering. Check your connection and try again.',
      liveNone: 'The photos aren’t developed yet', liveSeen: 'Live cat {n} of {m}', liveWord: 'Another line', livePhoto: 'Photo: ', liveCrop: ', cropped',
      wallEmpty: 'Nothing here yet. When a cat hits home, press the heart key and it will hang here.', wallTitle: 'Your wall', remove: 'Take down',
      exit: ['There is no exit. Try :q!', 'E37: No write since last cat (add ! to override)', 'cat.exe is not responding. It is ignoring you', 'The exit is where the entrance was. Entrance not found', 'Fine. But the cat will remember'],
      pass: 'Veterinary passport', passSub: 'domestic developer', pName: 'Name', pBreed: 'Breed', pScore: 'Survived', pMarks: 'Distinguishing marks', pConcl: 'Findings', pVac: 'Vaccinated against', pNight: 'Night commits', pFix: '“fix” messages', pWeekend: 'On weekends', pPeak: 'Most active', noname: 'Unnamed', stamp: 'FIT FOR PROD', stampNo: 'KEEP AWAY FROM PROD',
      passShare: 'Share passport', passClose: 'Close', marksNone: 'none found', vac: 'PHP 4, IE6, vibe coding', vacNo: 'nothing yet',
      shareText: 'This cat is me', shareExam: 'I survived {n} out of 50. You?', light: 'Light switch', power: 'Monitor power', duck: 'Rubber duck', petCat: 'Cat. You may pet it', calendar: 'Cat of the day', lang: 'Переключить на русский', sound: 'Sound', keys: 'Keyboard', off: 'The monitor is off. The cat got cold.', note: 'DO NOT TURN OFF!', star: 'Source', starS: 'Code', author: 'Author'
    }
  };

  /* Игры в том порядке, в каком стоят в списке. Файл игры: js/games/<id>.js */
  var GAMES = { daily: ['case', 'word', 'mines', 'regex', 'wires'], arcade: ['oncall', 'tree', 'merge', 'lgtm', 'snake', 'stack'] };
  /* в двух словах, о чём игра: на телефоне описание в список не влезает */
  var KIND = {
    case: ['Логика', 'Logic'], word: ['Угадай слово', 'Guess the word'], mines: ['Сапёр с котами', 'Minesweeper'], regex: ['Регулярки', 'Regex'], wires: ['Поверни провода', 'Turn the wires'],
    oncall: ['Решай за дежурного', 'Tough choices'], tree: ['Лезь и замирай', 'Climb and freeze'], merge: ['2048 с котами', '2048 with cats'], lgtm: ['Найди баг в коде', 'Spot the bug'], snake: ['Змейка', 'Snake'], stack: ['Башня из котов', 'Tower of cats']
  };

  root.Content = { GAMES: GAMES, KIND: KIND, CATSAYS: CATSAYS, PHRASES: PHRASES, EXAM: EXAM, RANKS: RANKS, MARKS: MARKS, DUCK: DUCK, NAMES: NAMES, STACKS: STACKS, TOPICS: TOPICS, FINDS: FINDS, UI: UI };
})(window);
