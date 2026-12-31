/* Дежурство. С пятницы 18:00 до понедельника 10:00: на каждую карточку два ответа, каждый двигает шкалы.
   Прод, сон, начальник и кот держатся, пока шкала не упёрлась в край. Плохи оба края */
(function () {
  'use strict';
  var D = window.DevCats, INK = Cat.INK, WEEK = 64;                  // часов от вечера пятницы до утра понедельника
  var WHO = {
    boss: ['Начальник', 'The boss', 'british', 'half'], jun: ['Джун', 'The junior', 'ginger', 'wide'], pm: ['Менеджер', 'The PM', 'siam', 'big', 'bow'], ops: ['Админ', 'Sysadmin', 'tux', 'half', 'glasses'],
    cli: ['Клиент', 'A client', 'norton', 'angry'], cat: ['Твой кот', 'Your cat', 'white', 'big', 'bell'], mom: ['Мама', 'Mum', 'calico', 'happy', 'scarf'], hr: ['Рекрутер', 'A recruiter', 'sphynx', 'happy'],
    fri: ['Друзья', 'Friends', 'norton', 'happy', 'phones'], sup: ['Поддержка', 'Support', 'tabby', 'open', 'phones'], you: ['Внутренний голос', 'Your inner voice', 'black', 'squint'],
    mon: ['Мониторинг', 'Monitoring'], bot: ['Бот', 'The bot']
  };
  /* кто, когда (n ночь, d день, e вечер; 5 6 0 1: день недели), вопрос ru/en, ответ влево, ответ вправо, условия
     ответ: ru, en, прод, сон, начальник, кот, чем это потом аукнется
     need: карточка-последствие, wait: через сколько часов; hi: только когда шкала высоко; ny: только в праздники */
  var P = [
    ['boss', '!', 'Ты дежуришь до понедельника. Телефон не выключай.', 'You’re on call until Monday. Keep your phone on.', ['Хорошо', 'OK', 0, 0, 7, 0], ['А доплата?', 'Is it paid?', 0, 5, -9, 0]],
    ['boss', 'n', 'Не спишь?', 'You up?', ['Уже нет', 'I am now', 0, -14, 12, 0], ['Ответить утром', 'Answer in the morning', 0, 8, -13, 0]],
    ['boss', 'd', 'Всё зелёное. Ты там точно работаешь?', 'Everything’s green. Are you actually working?', ['Показать графики', 'Show the charts', 0, -8, 12, 0], ['Поэтому и зелёное', 'That’s why it’s green', 4, 0, -10, 0], { hi: 0 }],
    ['boss', '', 'Нужен отчёт: сколько раз тебя будили и почему.', 'I need a report: how many times you were woken up, and why.', ['Написать', 'Write it', 0, -10, 12, 0], ['«Всё в норме»', '“All fine”', -4, 6, -8, 0]],
    ['boss', '0', 'Зайди в понедельник. Есть разговор.', 'Come and see me on Monday. We need to talk.', ['О чём?', 'About what?', 0, -12, -4, 0], ['Хорошо', 'Will do', 0, -6, 8, 0]],
    ['boss', '', 'Кто-то удалил ветку main. Я не говорю, что это ты.', 'Someone deleted the main branch. I’m not saying it was you.', ['Тихо вернуть', 'Quietly restore it', 12, -10, 0, 0], ['Это джун', 'It was the junior', -10, 4, -8, 0]],
    ['boss', 'd', 'Почему облако столько стоит? Там же вода.', 'Why does the cloud cost so much? It’s just water.', ['Урезать', 'Cut it down', -13, 0, 12, 0], ['Это другое облако', 'Different cloud', 0, -5, -9, 0]],

    ['jun', '5', 'Я тут кое-что задеплоил. Маленькое. Пятничное.', 'I deployed a little something. Friday-sized.', ['Откатывай', 'Roll it back', 12, 0, -8, 0], ['Смело', 'Brave of you', -12, 0, 6, 0, 'fri']],
    ['mon', '', 'Пятничный деплой проснулся. И тебя разбудил.', 'Friday’s deploy has woken up. And woken you too.', ['Откатить сейчас', 'Roll it back now', 8, -14, 0, 0], ['До утра доживёт', 'It’ll last till morning', -20, 8, 0, 0], { need: 'fri', wait: 7 }],
    ['jun', '', 'А где у нас бэкапы? Просто интересно.', 'Where do we keep the backups? Just curious.', ['Что сломалось?', 'What did you break?', 10, -10, 0, 0], ['Спокойной ночи', 'Good night', -16, 8, 0, 0]],
    ['jun', '', 'Тесты падали. Больше не падают, я их выключил.', 'The tests were failing. They aren’t any more. I turned them off.', ['Включить', 'Turn them on', 12, -8, -4, 0], ['Гениально', 'Genius', -7, 4, 6, 0, 'tst']],
    ['mon', '', 'Сломалось ровно то, что проверяли те тесты.', 'What broke is exactly what those tests checked.', ['Чинить', 'Fix it', -6, -12, 0, 0], ['Совпадение', 'A coincidence', -20, 4, -6, 0], { need: 'tst', wait: 7 }],
    ['jun', '', 'Как выйти из vim? Я тут с обеда.', 'How do I quit vim? I’ve been in here since lunch.', [':q!', ':q!', 6, -5, 4, 0], ['Никак', 'You don’t', -10, 6, 0, 0]],
    ['jun', '', 'Я нашёл баг! Можно сам исправлю?', 'I found a bug! Can I fix it myself?', ['Через ревью', 'With a review', 8, -8, 0, 0], ['Можно', 'Go ahead', -10, 8, 4, 0]],
    ['jun', 'd', 'Я всё понял! Можно перепишу на новом фреймворке?', 'I get it now! Can I rewrite it in a new framework?', ['Дома можно', 'At home, sure', 7, -6, 0, 0], ['Давай', 'Go on then', -13, 6, 5, 0]],

    ['mon', 'n', 'Процессор на 99%. Уже час. Решил сказать сейчас.', 'CPU at 99%. For an hour now. Thought I’d mention it.', ['Встать', 'Get up', 14, -16, 0, 0], ['Само пройдёт', 'It’ll pass', -16, 8, 0, 0]],
    ['mon', '', 'Диск полон на 97%. В основном логами о том, что он полон.', 'Disk 97% full. Mostly logs saying the disk is full.', ['Почистить логи', 'Clear the logs', 14, -8, 0, 0], ['Целых 3%', 'A whole 3% left', -14, 5, 0, 0]],
    ['mon', '', 'Ошибка 500. Ровно в пятисотый раз. Красиво.', 'Error 500. For exactly the 500th time. Beautiful.', ['Чинить', 'Fix it', 13, -12, 0, 0], ['Сделать скриншот', 'Take a screenshot', -13, 0, 5, 0]],
    ['mon', '', 'Алертов нет. Проверь, я вообще живой?', 'No alerts. Can you check I’m still alive?', ['Проверить', 'Check', 9, -8, 0, 0], ['Не трогать', 'Don’t touch it', -11, 10, 0, 0]],
    ['mon', '', 'Память кончается. Сначала у сервера, потом у всех.', 'We’re running out of memory. The server first, then everyone.', ['Перезапустить', 'Restart it', 10, -6, -5, 0], ['Докупить', 'Buy more', 13, 0, -14, 0]],
    ['mon', 'n', 'Сервер упал. Поднялся. Упал. Кажется, ему нравится.', 'The server went down. Came up. Went down. I think it likes it.', ['Сидеть рядом', 'Sit with it', 14, -16, 0, 0], ['Пусть играет', 'Let it play', -15, 7, 0, 0]],

    ['cat', 'n', 'Миска пустая. Видно дно.', 'The bowl is empty. I can see the bottom.', ['Насыпать', 'Fill it', 0, -6, 0, 14], ['Утром', 'In the morning', 0, 8, 0, -15]],
    ['cat', 'd', 'Я лягу на клавиатуру. Это не обсуждается.', 'I’m going to lie on the keyboard. This isn’t a discussion.', ['Лежи', 'Stay there', -10, 5, 0, 14], ['Снять', 'Lift him off', 7, 0, 0, -14]],
    ['cat', 'n', 'Ночь. Тишина. Бегаем.', 'Night. Silence. Time to run.', ['Бегаем', 'Run', 0, -14, 0, 14], ['Спим', 'Sleep', 0, 8, 0, -12]],
    ['cat', '', 'Вот тебе мышь. Беспроводная.', 'I brought you a mouse. A wireless one.', ['Похвалить', 'Praise him', -5, 0, 0, 12], ['Это моя мышь', 'That’s my mouse', 5, 0, 0, -10]],
    ['cat', 'd', 'Коробка. Мне всё равно, что в ней было.', 'A box. I don’t care what was in it.', ['Отдать', 'Let him have it', -7, 0, 0, 13], ['Там роутер', 'The router’s in it', 8, 0, 0, -12]],
    ['cat', 'n', 'Смотрю в угол. Там никого. Вроде бы.', 'I’m staring into the corner. Nobody’s there. I think.', ['Проверить угол', 'Check the corner', 0, -10, 0, 9], ['Под одеяло', 'Under the blanket', 0, 8, 0, -8]],
    ['cat', 'd', 'Гладь. Не там. Не так. Всё, хватит.', 'Pet me. Not there. Not like that. OK, enough.', ['Ещё чуть-чуть', 'A bit more', 0, 6, 0, -12], ['Убрать руку', 'Hands off', 0, 0, 0, 8]],

    ['pm', '6d', 'Созвон на пять минут. В субботу. С камерами.', 'Five-minute call. On a Saturday. Cameras on.', ['Подключиться', 'Join', 0, -10, 12, -4, 'call'], ['«Связь пропала»', '“Lost connection”', 0, 8, -12, 0]],
    ['boss', '', 'На созвоне все смотрели только на твоего кота.', 'Everyone on that call was only watching your cat.', ['Он ведущий', 'He’s the host now', 0, 0, 8, 10], ['Закрою дверь', 'I’ll shut the door', 0, 0, 6, -12], { need: 'call', wait: 2 }],
    ['pm', '', 'Клиент хочет кнопку к понедельнику. Она уже в презентации.', 'The client wants a button by Monday. It’s already in the slides.', ['Сделать', 'Build it', -6, -12, 14, 0], ['В бэклог', 'To the backlog', 0, 5, -13, 0]],
    ['pm', '60', 'Давай выкатим релиз сегодня. Никого же нет.', 'Let’s release today. There’s nobody around.', ['Давай', 'Sure', -14, -8, 12, 0], ['Меня тоже нет', 'I’m not around either', 4, 6, -13, 0]],
    ['pm', '', 'Сколько займёт? Просто назови число.', 'How long will it take? Just give me a number.', ['Два дня', 'Two days', 0, -12, 10, 0], ['Сорок два', 'Forty-two', 0, 5, -10, 0]],
    ['pm', '', 'Переименуй «ОК» в «Хорошо». Срочно.', 'Rename “OK” to “Okay”. Urgent.', ['Срочно так срочно', 'Urgent it is', -5, -7, 10, 0], ['Хорошо', 'OK', 0, 5, -7, 0]],

    ['ops', '56', 'Сертификат протухнет в воскресенье. А я в отпуске.', 'The certificate expires on Sunday. And I’m on holiday.', ['Продлить сейчас', 'Renew it now', 13, -9, 0, 0], ['Напомни потом', 'Remind me later', 0, 6, 0, 0, 'cert']],
    ['mon', '0', 'Сертификат протух. Напоминаю, как просили.', 'The certificate has expired. A reminder, as requested.', ['Продлить', 'Renew it', -8, -10, -6, 0], ['«Так безопаснее»', '“It’s safer this way”', -20, 0, -10, 0], { need: 'cert', wait: 6 }],
    ['ops', '', 'Я перезагрузил сервер. Кажется, не тот.', 'I restarted a server. The wrong one, I think.', ['Поднимать вместе', 'Bring it back together', 8, -12, 0, 0], ['А какой?', 'Which one was it?', -13, 5, 0, 0]],
    ['ops', '', 'В серверной тепло. Пришёл кот и лёг на сервер.', 'It’s warm in the server room. A cat came in and lay on the server.', ['Пусть лежит', 'Let him lie', -9, 0, 0, 11], ['Включить холод', 'Turn the cooling on', 11, 0, 0, -11]],
    ['ops', '', 'Пароль от прода на стикере. Стикер под котом.', 'The prod password is on a sticky note. The note is under the cat.', ['Подвинуть кота', 'Move the cat', 12, 0, 0, -13], ['Подождать', 'Wait', -12, 6, 0, 8]],
    ['ops', 'n', 'Интернет пропал во всём городе. Но спросят с тебя.', 'The whole city lost its internet. They’ll still ask you.', ['Раздать с телефона', 'Share it from the phone', 10, -10, 6, 0], ['Спать, пока тихо', 'Sleep while it’s quiet', -11, 14, -5, 0]],
    ['ops', '', 'Кабель в океане перегрызли. Акула. Наверное.', 'Something bit through the undersea cable. A shark. Probably.', ['Пустить в обход', 'Reroute it', 11, -9, 0, 0], ['Подождать акулу', 'Wait for the shark', -13, 5, 0, 0]],

    ['cli', '', 'Ничего не работает!!! Во вложении фото монитора.', 'NOTHING WORKS!!! Attached: a photo of the monitor.', ['Расспросить', 'Ask questions', 5, -9, 8, 0], ['У меня работает', 'Works for me', -5, 5, -12, 0]],
    ['cli', 'd', 'Верните как было. Как в 2014-м.', 'Put it back the way it was. In 2014.', ['Вернуть', 'Put it back', -12, 0, 10, 0], ['Объяснить', 'Explain', 0, -7, -8, 0]],
    ['cli', '', 'Я случайно всё удалил. Это вы виноваты.', 'I deleted everything by accident. This is your fault.', ['Восстановить', 'Restore it', -5, -9, 11, 0], ['Спросить, как', 'Ask how', 0, 0, -11, 0]],
    ['cli', 'd', 'Мне снился ваш сайт. Перекрасьте.', 'I had a dream about your website. Repaint it.', ['В какой?', 'What colour?', 0, -8, 9, 0], ['Мне он тоже снится', 'I dream about it too', 0, 6, -9, 0]],

    ['sup', '', 'Деньги списывает дважды. Людям не очень нравится.', 'We charge people twice. They’re not thrilled.', ['Выключить оплату', 'Turn payments off', 8, 0, -14, 0], ['Чинить на живом', 'Fix it live', -9, -10, 8, 0]],
    ['sup', '', 'Сайт открывается, если держать F5.', 'The site works if you keep holding F5.', ['Разобраться', 'Look into it', 14, -12, 0, 0], ['Дописать в инструкцию', 'Add it to the manual', -13, 5, -5, 0]],
    ['sup', 'd', 'С главной пропал кот. Звонят и плачут.', 'The cat is gone from the home page. People call in tears.', ['Вернуть кота', 'Bring him back', 5, -7, 5, 9], ['Поставить собаку', 'Use a dog instead', 0, 0, -5, -16]],
    ['sup', '', 'Пишут, что сайт лежит. Или у них интернет.', 'People say the site is down. Or their internet is.', ['Проверить', 'Check', 10, -8, 0, 0], ['Это у них', 'It’s them', -11, 6, -5, 0]],

    ['bot', '56', 'Могу чинить алерты сам. Доверяешь?', 'I can fix the alerts myself. Do you trust me?', ['Давай', 'Go ahead', 6, 12, 0, 0, 'bot'], ['Лучше вручную', 'I’ll do it by hand', 5, -10, 0, 0]],
    ['bot', '', 'Починил. Удалил сервис, который слал ошибки.', 'Fixed. I deleted the service that was sending errors.', ['Вернуть из бэкапа', 'Restore the backup', -7, -13, 0, 0], ['Зато тихо', 'At least it’s quiet', -20, 10, 0, 0], { need: 'bot', wait: 5 }],
    ['bot', '', 'В чате поддержки двое. Оба я.', 'There are two of us in the support chat. Both are me.', ['Пусть общаются', 'Let them talk', -6, 8, 0, 0], ['Разнять', 'Break it up', 5, -8, 5, 0]],

    ['mom', 'd', 'У меня интернет сломался. Ты же программист.', 'My internet is broken. You’re a programmer, aren’t you?', ['Выключи и включи', 'Turn it off and on', 0, -6, 0, 0], ['Еду', 'On my way', -9, 8, 0, -8]],
    ['mom', '0d', 'Приезжай, пирог стынет.', 'Come over, the pie is getting cold.', ['Еду', 'On my way', -10, 12, 0, -6], ['Я на дежурстве', 'I’m on call', 6, -6, 0, 5]],
    ['fri', '56e', 'Мы в баре. Ты где?', 'We’re at the bar. Where are you?', ['Еду с ноутбуком', 'Coming, with a laptop', -10, -10, 0, -7], ['На дежурстве', 'On call', 6, 5, 0, 6]],
    ['fri', 'd', 'Помоги выбрать ноутбук. Это на минуту.', 'Help me pick a laptop. One minute, tops.', ['Помочь', 'Help', -6, -10, 0, 0], ['Бери любой', 'Any will do', 0, 6, 0, 0]],
    ['hr', 'd', 'Видим, у вас Java! Есть вакансия на JavaScript.', 'We see you know Java! We have a JavaScript role.', ['Поговорить', 'Have a chat', 0, -5, -12, 0], ['Это разное', 'Not the same thing', 0, 0, 6, 0]],
    ['hr', 'd', 'Удалёнка, две зарплаты, без дежурств.', 'Remote, double pay, no on-call.', ['Где подвох?', 'What’s the catch?', 0, -5, -13, 0], ['Мне и тут хорошо', 'I’m happy here', 0, 0, 10, 0]],
    ['you', 'n', 'Можно выключить звук. На одну ночь.', 'You could mute the phone. Just tonight.', ['Выключить', 'Mute it', -18, 18, 0, 0], ['Терпеть', 'Hold on', 5, -10, 0, 0]],
    ['you', 'n', 'Ты помнишь, как закрывать глаза. Попробуй.', 'You remember how to close your eyes. Try it.', ['Закрыть', 'Close them', -10, 16, -5, 0], ['Ещё один график', 'One more chart', 8, -12, 5, 0]],
    ['you', 'd', 'Можно выйти на улицу. Говорят, там солнце.', 'You could go outside. They say there’s a sun.', ['Выйти', 'Go out', -9, 13, 0, -5], ['Потом', 'Later', 5, -7, 0, 6]],
    ['you', 'd', 'Кофе кончился. Корм тоже. Магазин через дорогу.', 'We’re out of coffee. And cat food. The shop is across the road.', ['Сбегать', 'Run over', -10, 9, 0, 10], ['Обойдёмся', 'We’ll manage', 5, -9, 0, -9]],

    ['boss', 'd', 'С наступающим. Прод не роняй, дед всё видит.', 'Happy holidays. Keep prod up, Santa reads the logs.', ['И вас', 'You too', 0, 0, 9, 0], ['Дед на удалёнке', 'Santa works remotely', 0, 5, -8, 0], { ny: 1 }],
    ['cat', '', 'Я на ёлке. Снимать не надо.', 'I’m up the tree. Don’t get me down.', ['Снять', 'Get him down', 0, -5, 0, -11], ['Теперь он звезда', 'He’s the star now', -5, 0, 0, 13], { ny: 1 }],
    ['mon', 'n', 'За окном салют. Или это дата-центр.', 'Fireworks outside. Or it’s the data centre.', ['Проверить', 'Check', 13, -11, 0, 0], ['Загадать желание', 'Make a wish', -13, 8, 0, 0], { ny: 1 }],
    ['mom', 'd', 'Оливье готов. За стол без ноутбука.', 'Dinner’s ready. No laptop at the table.', ['Без ноутбука', 'No laptop', -12, 11, 0, 5], ['Он под столом', 'It’s under the table', 8, -7, 0, -5], { ny: 1 }]
  ];
  var MONDAY = ['boss', '', 'Понедельник, десять утра. Все живы. Возьмёшь и следующие выходные?', 'Monday, ten in the morning. Everyone’s alive. Take next weekend too?', ['Нет, спасибо', 'No, thanks', 0, 0, 0, 0], ['Беру', 'I’ll take it', 0, 0, 0, 0]];

  var WEIGHT = [1.14, 1.14, 1.42, 1.5];
  var NAME = [['Прод', 'Prod'], ['Сон', 'Sleep'], ['Босс', 'Boss'], ['Кот', 'Cat']];
  var SHORT = [['пт', 'Fri'], ['сб', 'Sat'], ['вс', 'Sun'], ['пн', 'Mon']], DAY = [['Пятница', 'Friday'], ['Суббота', 'Saturday'], ['Воскресенье', 'Sunday'], ['Понедельник', 'Monday']];
  /* края шкал: [что случилось, почему это конец], сначала пустая, потом полная */
  var END = [
    [[['Прод лёг', 'Prod went down'], ['Лёг прод, лёг сайт, лёг чат поддержки. Не лёг только ты.', 'Prod is down, the site is down, the support chat is down. You’re the only one still up.'], 'panic', 'ginger'],
     [['Всё работает без тебя', 'It all runs without you'], ['Ни одной ошибки за выходные. Начальник подумал и решил, что дежурный больше не нужен.', 'Not one error all weekend. The boss had a think and decided they don’t need anyone on call.'], 'loaf', 'british']],
    [[['Лицом в клавиатуру', 'Face down on the keyboard'], ['Сон кончился, и в общий чат ушло «ллллллллл». Коллеги поставили сердечки.', 'You ran out of sleep, and the team chat got “llllllllll”. Everyone reacted with hearts.'], 'sleep', 'tabby'],
     [['Выспался до среды', 'Slept until Wednesday'], ['Подушка победила. 214 пропущенных, и все от мониторинга.', 'The pillow won. 214 missed calls, all of them from monitoring.'], 'belly', 'white']],
    [[['Начальник нашёл другого', 'The boss found someone else'], ['Теперь дежурит его племянник. Он разбирается в компьютерах, у него даже есть мышка.', 'His nephew is on call now. He’s good with computers, he even owns a mouse.'], 'judge', 'british'],
     [['Тебя повысили', 'You got promoted'], ['Начальник в восторге. Теперь ты дежуришь каждые выходные, а про деньги поговорим потом.', 'The boss is delighted. You’re on call every weekend now, and we’ll talk about money later.'], 'hide', 'siam']],
    [[['Кот ушёл', 'The cat walked out'], ['Сидит на лестнице спиной к двери. Прод подождёт, надо мириться.', 'He’s sitting on the stairs with his back to the door. Prod can wait, go and make up.'], 'butt', 'white'],
     [['Кот занял рабочее место', 'The cat took your desk'], ['Лёг на ноутбук целиком и замурчал. Прод теперь на нём, во всех смыслах.', 'He lay down on the whole laptop and started purring. Prod is on him now, in every sense.'], 'laptop', 'white']]
  ];
  var ICON = [
    '<path d="M2 3h16v6H2zM2 11h16v6H2z" fill="currentColor"/><path d="M5 6h1M5 14h1M9 6h6M9 14h6" stroke="var(--oc-hole)" stroke-width="2" stroke-linecap="round"/>',
    '<path d="M11 1.500A8.600 8.600 0 1 0 18.500 13 7.400 7.400 0 0 1 11 1.500z" fill="currentColor"/>',
    '<path d="M6.500 1.500h7L12 6l2.500 8.500L10 19l-4.500-4.500L8 6z" fill="currentColor"/>',
    '<path d="M2.500 2.500L7 6h6l4.500-3.500V12a7.500 6.200 0 0 1-15 0z" fill="currentColor"/><path d="M7 11h.1M13 11h.1" stroke="var(--oc-hole)" stroke-width="2.600" stroke-linecap="round"/>'
  ];
  function icon(i) { return '<svg viewBox="0 0 20 20" aria-hidden="true">' + ICON[i] + '</svg>'; }
  function head(w) {
    var q = WHO[w];
    if (w === 'mon') return '<svg viewBox="-80 -84 160 146" aria-hidden="true"><path d="M-46 34V-6A46 46 0 0 1 46 -6V34z" fill="#ff5a4d" stroke="' + INK + '" stroke-width="6"/><path d="M-62 34H62V54H-62z" fill="#4c5563" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M-26 -2A26 26 0 0 1 0 -28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/><path d="M-68 -30l-10 -6M-46 -58l-7 -10M0 -66v-12M46 -58l7 -10M68 -30l10 -6" stroke="#d4223c" stroke-width="7" stroke-linecap="round"/></svg>';
    if (w === 'bot') return '<svg viewBox="-80 -84 160 146" aria-hidden="true"><path d="M0 -48V-68" stroke="' + INK + '" stroke-width="6"/><circle cy="-72" r="8" fill="#54fc54" stroke="' + INK + '" stroke-width="5"/><path d="M-54 -46L-40 -62 -26 -48H26L40 -62 54 -46V48H-54z" fill="#b9c6cf" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M-38 -26H38V10H-38z" fill="#12303a" stroke="' + INK + '" stroke-width="5"/><path d="M-20 -8h.1M20 -8h.1" stroke="#54fc54" stroke-width="15" stroke-linecap="round"/><path d="M-20 30H20M-8 24v12M8 24v12" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></svg>';
    return '<svg viewBox="-80 -84 160 146" aria-hidden="true">' + Cat.face(q[2], q[3], q[4]) + '</svg>';
  }
  function hours(n) { return [n + ' ' + D.plural(n, ['час', 'часа', 'часов']), n + (n === 1 ? ' hour' : ' hours')]; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  /* время смены T → день и часы. Смена начинается в пятницу в 18:00 */
  function at(T) { var h = 18 + T % WEEK; return { d: Math.floor(h / 24), h: h % 24, s: two(Math.floor(h % 24)) + ':' + two(Math.floor(h % 1 * 6) * 10) }; }
  function when(T, full) { var a = at(T), n = (full ? DAY : SHORT)[a.d]; return [n[0] + (full ? ', ' : ' ') + a.s, n[1] + (full ? ', ' : ' ') + a.s]; }

  Play.add({
    id: 'oncall', name: ['Дежурство', 'On Call'],
    about: ['Продержись с пятницы до понедельника.', 'Make it from Friday to Monday.'],
    rules: [['{Жми на ответ или смахни карточку в его сторону|Выбери ответ мышкой или стрелкой}.', '{Tap an answer, or swipe the card its way|Pick an answer with the mouse or an arrow key}.'], ['Значки на ответе: какие шкалы сдвинутся. А куда, догадайся.', 'Icons on an answer: which gauges move. Which way is up to you to guess.'], ['Упёрлась шкала в край, и дежурство кончилось. Плохи оба края.', 'If a gauge hits an edge, your shift is over. Both edges are bad.']],
    pose: 'laptop',
    ranks: [[0, ['Телефон в холодильнике', 'Phone in the fridge']], [13, ['Дожил до утра', 'Saw the sunrise']], [30, ['Дотянул до воскресенья', 'Made it to Sunday']], [48, ['Понедельник уже видно', 'Monday in sight']], [64, ['Сдал смену', 'Shift done']], [128, ['Незаменимый', 'Irreplaceable']]],
    format: hours,
    cover: function () {
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0H240V150H0z" fill="#2b2f58"/><circle cx="52" cy="40" r="19" fill="#ffe9a8"/><circle cx="61" cy="34" r="17" fill="#2b2f58"/><path d="M100 26h2M22 74h2M134 48h2M88 60h2" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M0 118Q34 96 78 104T150 100Q170 98 178 112V150H0z" fill="#8a94d8" stroke="' + INK + '" stroke-width="5"/><g transform="translate(92 88) scale(.6) rotate(-8)">' + Cat.face('white', 'half', 'bell') + '</g><path d="M0 130Q50 108 100 118T178 124V150H0z" fill="#5c68b8" stroke="' + INK + '" stroke-width="5"/>' +
        '<g transform="translate(200 82) rotate(12)"><path d="M-21 -42H21Q25 -42 25 -38V38Q25 42 21 42H-21Q-25 42 -25 38V-38Q-25 -42 -21 -42z" fill="#211b28" stroke="' + INK + '" stroke-width="4"/><path d="M-19 -34H19V32H-19z" fill="#d4223c"/><path d="M0 -20V6" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cy="19" r="5" fill="#fff"/></g><path d="M160 46q-8 12 -4 26M150 36q-14 20 -8 44M228 34q8 6 10 16" fill="none" stroke="#ffd12e" stroke-width="5" stroke-linecap="round"/></svg>';
    },

    start: function (api) {
      var box = api.box, L = api.L, esc = api.esc, ny = !!(window.Season && window.Season.on), G = [50, 50, 50, 50], T = 0, week = 0, used = {}, flags = {}, log = [], cur = null, ci = 0, phase = 'ask', drag = null, was = '', wild = null, warned = false;
      box.innerHTML = '<div class="oc-top"><div class="oc-gs">' + NAME.map(function (n, i) { return '<div class="oc-g" role="img"><span>' + icon(i) + '<em></em><b></b></span><div class="oc-tr"><s></s><u></u></div></div>'; }).join('') + '</div><div class="oc-line" aria-hidden="true"><b></b><b></b><b></b><b></b><i>' + icon(3) + '</i></div></div>' +
        '<div class="oc-card" tabindex="-1"><div class="oc-who"><i></i><b></b><time></time></div><p role="status"></p></div><div class="oc-btns"><button type="button" data-k="0"></button><button type="button" data-k="1"></button></div>';
      var $ = function (s) { return box.querySelector(s); }, $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); }, gs = $$('.oc-g'), card = $('.oc-card'), bt = $$('.oc-btns button'), line = $('.oc-line');

      function level(v) { return L(v < 12 ? ['почти на нуле', 'almost empty'] : v < 32 ? ['мало', 'low'] : v < 69 ? ['в порядке', 'fine'] : v < 89 ? ['много', 'high'] : ['почти через край', 'almost full']); }
      /* что сдвинул прошлый ответ: след и стрелка живут до следующего. К середине зелёная, к краю красная */
      var moved = [0, 0, 0, 0];
      function gauges(d) {
        if (d) moved = d;
        gs.forEach(function (g, i) {
          var v = G[i], m = moved[i], old = Math.max(0, Math.min(100, v - m)), far = Math.abs(v - 50), worse = far > Math.abs(old - 50) && far > 14, tr = g.querySelector('s').style;
          g.querySelector('u').style.left = v.toFixed(1) + '%'; g.classList.toggle('low', v < 22); g.classList.toggle('high', v > 78); g.querySelector('em').textContent = L(NAME[i]);
          g.setAttribute('aria-label', L(NAME[i]) + ': ' + level(v) + (m ? L(m > 0 ? [', стало больше', ', went up'] : [', стало меньше', ', went down']) : ''));
          g.querySelector('b').textContent = m ? m > 0 ? '►' : '◄' : ''; g.classList.toggle('worse', !!m && worse); tr.left = Math.min(v, old) + '%'; tr.width = Math.abs(v - old) + '%'; g.classList.toggle('mv', !!m); g.classList.remove('jump'); if (d && m) { void g.offsetWidth; g.classList.add('jump'); }
        });
      }
      function clock() {
        var t = T % WEEK; line.querySelector('i').style.left = (Math.min(1, t / WEEK) * 100).toFixed(1) + '%'; [].forEach.call(line.querySelectorAll('b'), function (b, i) { b.textContent = L(SHORT[i]); });
        var left = Math.max(0, Math.ceil(WEEK - t)); api.hud(L(when(T, true)), cur === MONDAY ? '' : L(['до понедельника ' + hours(left)[0], hours(left)[1] + ' to Monday']));
        var h = at(T).h; card.classList.toggle('dark', h < 7 || h >= 22);
      }
      /* подходит ли карточка: час, день недели, праздник, есть ли чему аукнуться */
      function fits(c, i) {
        var o = c[6] || {}, w = c[1], a = at(T), h = a.h, days = w.replace(/\D/g, '');
        if (used[i] || w === '!' || o.ny && !ny) return false;
        if (o.need && !(flags[o.need] != null && T - flags[o.need] >= o.wait)) return false;
        if (o.hi != null && G[o.hi] < 66) return false;
        if (days && days.indexOf('5601'[a.d]) < 0) return false;
        if (w.indexOf('n') >= 0 && h >= 7 && h < 23) return false; if (w.indexOf('d') >= 0 && (h < 8 || h >= 21)) return false; if (w.indexOf('e') >= 0 && h < 18) return false;
        return true;
      }
      function pull(c) { // карточка, которая может вытащить шкалу с края, приходит чаще
        var k = 1; G.forEach(function (v, i) { var a = c[4][i + 2], b = c[5][i + 2]; if (v < 30 && (a > 0 || b > 0)) k += 1.5; if (v > 70 && (a < 0 || b < 0)) k += 1.5; if ((v < 16 && a < 0 && b < 0) || (v > 84 && a > 0 && b > 0)) k *= .1; });
        return k * (c[0] === was ? .15 : 1) * (/[nde]/.test(c[1]) ? 1.3 : 1) * (c[6] && c[6].ny ? 1.6 : 1);
      }
      function pick() {
        if (!log.length && !week) return 0;
        var all = P.map(function (c, i) { return i; }).filter(function (i) { return fits(P[i], i); }), due = all.filter(function (i) { return (P[i][6] || {}).need; });
        if (due.length && api.rnd() < .7) return due[0];
        if (!all.length) { used = {}; all = P.map(function (c, i) { return i; }).filter(function (i) { return fits(P[i], i); }); if (!all.length) return 1; }
        var w = all.map(function (i) { return pull(P[i]); }), sum = w.reduce(function (a, b) { return a + b; }, 0), r = api.rnd() * sum, k = 0; while (k < all.length - 1 && (r -= w[k]) > 0) k++;
        return all[k];
      }
      function paint() {
        var q = WHO[cur[0]]; $('.oc-who i').innerHTML = head(cur[0]); $('.oc-who b').textContent = L(q); $('.oc-who time').textContent = at(T).s; $('.oc-card p').textContent = L([cur[2], cur[3]]);
        bt.forEach(function (b, k) {
          var a = cur[4 + k], hit = [0, 1, 2, 3].filter(function (i) { return a[i + 2]; });
          b.innerHTML = '<span>' + esc(L(a)) + '</span>' + (hit.length ? '<small aria-hidden="true">' + hit.map(function (i) { return '<i class="' + (Math.abs(a[i + 2]) >= 11 ? 'big' : '') + '">' + icon(i) + '</i>'; }).join('') + '</small>' : '');
          b.setAttribute('aria-label', L(a) + (hit.length ? '. ' + L(['Сдвинет: ', 'Moves: ']) + hit.map(function (i) { return L(NAME[i]).toLowerCase(); }).join(', ') : ''));
        });
        clock(); gauges();
      }
      function next(keep) {
        if (keep) cur = ci < 0 ? MONDAY : P[ci]; else if (T >= WEEK * (week + 1) && cur !== MONDAY) { cur = MONDAY; ci = -1; T = WEEK * (week + 1); } else { ci = pick(); cur = P[ci]; used[ci] = 1; }
        api.save({ g: G, t: T, w: week, u: used, f: flags, l: log, c: ci, m: moved });
        phase = 'ask'; paint(); if (cur === MONDAY) { api.hud(L(['Понедельник, 10:00', 'Monday, 10:00']), ''); line.querySelector('i').style.left = '100%'; card.classList.remove('dark'); $('.oc-who time').textContent = '10:00'; api.cat('stare'); }
        card.style.transform = ''; card.className = card.className.replace(/ ?(outl|outr|in|held)\b/g, ''); void card.offsetWidth; card.classList.add('in'); was = cur[0]; peekAt(-1);
        if (cur[0] === 'mon') { D.sound.tone(880, .07, { vol: .05 }); D.sound.tone(660, .09, { at: .09, vol: .05 }); } else if (cur[0] === 'cat') api.sfx.meow(); else D.sound.noise(.05, 1700, .2);
      }
      function peekAt(k) { gs.forEach(function (g, i) { var v = k < 0 ? 0 : Math.abs(cur[4 + k][i + 2]); g.classList.toggle('hot', !!v); g.classList.toggle('big', v >= 11); }); bt.forEach(function (b, i) { b.classList.toggle('on', i === k); }); }

      function choose(k) {
        if (phase !== 'ask') return; phase = 'told'; var a = cur[4 + k], hard = 1 + week * .22, d = [0, 0, 0, 0], dead = -1; // начальник и кот в карточках реже, поэтому бьют сильнее
        card.style.transform = ''; card.classList.remove('in', 'held'); card.classList.add(k ? 'outr' : 'outl'); D.sound.noise(.05, 500, .6); api.buzz(10); peekAt(-1);
        if (cur === MONDAY) return k ? again() : done(-1);
        for (var i = 0; i < 4; i++) if (a[i + 2]) { d[i] = a[i + 2] * hard * WEIGHT[i] * (.86 + api.rnd() * .28); G[i] = Math.max(0, Math.min(100, G[i] + d[i])); if (G[i] <= 0 || G[i] >= 100) dead = i; }
        if (a[6]) flags[a[6]] = T;
        log.push([ci, k, +T.toFixed(2)]); gauges(d); if (dead >= 0) { gs[dead].classList.add('dead'); api.sfx.bad(); api.buzz([60, 50, 90]); api.cat('panic'); api.after(1150, function () { done(dead); }); return; }
        var edge = G.some(function (v) { return v < 16 || v > 84; }), h; if (edge && !warned) { api.after(180, function () { D.sound.tone(230, .12, { type: 'square', vol: .04 }); }); api.buzz([30, 40, 30]); } warned = edge;
        T += 1.55 + api.rnd() * 1.7; h = at(T).h; var pose = edge ? 'panic' : h < 7 || h >= 23 ? 'sleep' : ['laptop', 'loaf', 'judge', 'long'][log.length % 4]; if (pose !== wild) { wild = pose; api.cat(pose); }
        api.after(api.reduced ? 120 : 300, function () { next(); });
      }
      function again() { // следующие выходные: шкалы подотдохнули, но ответы бьют сильнее
        week++; used = { 0: 1 }; flags = {}; moved = [0, 0, 0, 0]; G = G.map(function (v) { return 50 + (v - 50) * .45; }); T = WEEK * week; api.toast(L([(['Вторые', 'Третьи', 'Четвёртые'][week - 1] || 'Очередные') + ' выходные подряд. Теперь всё серьёзнее', (['Second', 'Third', 'Fourth'][week - 1] || 'Another') + ' weekend in a row. It gets rougher'])); api.sfx.win(); api.cat('laptop'); api.after(420, next);
      }
      function done(i) {
        var n = Math.floor(T), last = log.slice(-6), h = hours(n);
        if (i < 0) return api.end({
          score: n, pose: 'belly', coat: 'white', log: last, title: ['Смена сдана', 'Shift over'], text: [week ? 'И так ' + (week + 1) + ' ' + D.plural(week + 1, ['выходные', 'выходных', 'выходных']) + ' подряд. Прод жив, кот сыт, а серверы узнают тебя по шагам.' : 'Прод жив, кот сыт, начальник не звонит. Телефон можно убрать подальше.', week ? (week + 1) + ' weekends in a row. Prod is up, the cat is fed, and the servers know your footsteps.' : 'Prod is up, the cat is fed, the boss isn’t calling. You can put the phone away.'],
          rows: [[['Решений принято', 'Decisions made'], log.length]], share: ['Дежурство: ' + h[0] + ', смена сдана, прод жив', 'On call for ' + h[1] + '. Shift over, prod is up']
        });
        var e = END[i][G[i] >= 100 ? 1 : 0], w = when(T, true), left = hours(Math.max(1, Math.ceil(WEEK * (week + 1) - T)));
        api.end({
          score: n, pose: e[2], coat: e[3], log: last, fatal: 1, title: e[0], text: e[1],
          rows: [[['Когда это случилось', 'When it happened'], w], [['Шкала', 'Gauge'], [NAME[i][0] + (G[i] >= 100 ? ', через край' : ', до нуля'), NAME[i][1] + (G[i] >= 100 ? ', too much' : ', all gone')]], [['До сдачи смены оставалось', 'Left in the shift'], left], [['Решений принято', 'Decisions made'], log.length]],
          share: ['Дежурство: ' + h[0] + '. ' + e[0][0] + ', ' + w[0].toLowerCase(), 'On call for ' + h[1] + '. ' + e[0][1] + ', ' + w[1]]
        });
      }

      bt.forEach(function (b, k) {
        b.addEventListener('click', function () { choose(k); });
        b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && phase === 'ask') peekAt(k); }); b.addEventListener('pointerleave', function () { if (phase === 'ask' && !drag) peekAt(-1); }); b.addEventListener('focus', function () { if (phase === 'ask' && b.matches(':focus-visible')) peekAt(k); });
      });
      card.addEventListener('pointerdown', function (e) { if (phase === 'ask' && e.isPrimary) drag = { x: e.clientX, id: e.pointerId, d: 0 }; });
      box.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return; drag.d = e.clientX - drag.x; if (Math.abs(drag.d) < 6 && !card.classList.contains('held')) return;
        card.classList.remove('in'); card.classList.add('held'); card.style.transform = 'translateX(' + drag.d + 'px) rotate(' + (drag.d * .045).toFixed(2) + 'deg)'; peekAt(drag.d > 26 ? 1 : drag.d < -26 ? 0 : -1);
      });
      ['pointerup', 'pointercancel'].forEach(function (ev) { box.addEventListener(ev, function (e) { if (!drag || e.pointerId !== drag.id) return; var d = drag.d; drag = null; card.classList.remove('held'); if (ev === 'pointerup' && Math.abs(d) > 64) choose(d > 0 ? 1 : 0); else { card.style.transform = ''; peekAt(-1); } }); });
      api.loop(function () {});                // выходные долгие: перед выходом спросим, а смена сохранится
      var sv = api.saved, ok = sv && sv.g && (sv.c < 0 || P[sv.c]); if (ok) { G = sv.g; T = sv.t; week = sv.w; used = sv.u; flags = sv.f; log = sv.l; ci = sv.c; moved = sv.m || moved; } next(ok);
      return {
        key: function (e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return false; if (!e.repeat) choose(e.key === 'ArrowRight' ? 1 : 0); return true; },
        lang: function () { paint(); }, peek: function () { return { g: G.slice(), t: T, week: week, phase: phase, card: ci, a: [cur[4].slice(2, 6), cur[5].slice(2, 6)], monday: cur === MONDAY }; }
      };
    },

    detail: function (o) {
      if (!o.log || !o.log.length) return '';
      return '<h3>' + D.L(['Журнал дежурства', 'On-call log']) + '</h3>' + o.log.map(function (q, i) {
        var c = P[q[0]]; if (!c) return ''; var end = o.fatal && i === o.log.length - 1;
        return '<div class="oc-log' + (end ? ' bad' : '') + '"><b>' + D.esc(D.L(when(q[2]))) + ' ' + D.esc(D.L(WHO[c[0]])) + '</b><span>' + D.esc(D.L([c[2], c[3]])) + '</span><em>' + D.esc(D.L(c[4 + q[1]])) + (end ? ' <i>' + D.L(['и тут всё кончилось', 'and that was it']) + '</i>' : '') + '</em></div>';
      }).join('');
    }
  });
})();
