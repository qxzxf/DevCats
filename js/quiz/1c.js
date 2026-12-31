Quiz.add({
  id: '1c',
  name: ['1С', '1C'],
  mark: '1С',
  color: '#f2c230',
  levels: [

    // 0. Котёнок
    [
      { q: ['Кличку, породу и хозяина вводят один раз, а потом выбирают кота из списка. Где в 1С держать котов?', 'Name, breed and owner are entered once, then the cat is picked from a list. Where does 1C keep the cats?'],
        a: [['В справочнике', 'In a catalog'], ['В документе', 'In a document'], ['В регистре накопления', 'In an accumulation register'], ['В константе', 'In a constant']],
        why: ['Справочник хранит то, что просто есть: котов, товары, контрагентов. Документ записывает событие с датой и номером: прививку, покупку корма. Константа держит одно значение на всю базу.',
          'A catalog holds things that simply exist: cats, goods, customers. A document records an event with a date and a number: a vaccination, a food purchase. A constant holds one value for the whole database.'] },

      { q: ['Код показал обоих котов и упал: индекс за границами массива. Какую строку чинить?', 'Both cats were shown, then the code crashed: index out of bounds. Which line needs fixing?'],
        code: 'М = Новый Массив;\nМ.Добавить("Мурзик");\nМ.Добавить("Барсик");\nДля Н = 0 По М.Количество() Цикл\n  Сообщить(М[Н]);\nКонецЦикла;',
        line: 4,
        why: ['Индексы идут с нуля, а цикл доходит до верхней границы включительно и просит М[2]. Нужно М.Количество() - 1 или М.ВГраница(). Ещё проще Для Каждого Кот Из М.',
          'Indexes start at zero, and the loop runs up to its upper bound inclusive, so it asks for element 2. The bound has to be the count minus one. Simpler still: a For Each loop with no index at all.'] },

      { q: ['Кот написан тремя способами. Что покажет код?', 'One word, three spellings. The last line shows a message. What does it say?'],
        code: 'Кот = "Мурзик";\nКОТ = "Барсик";\nСообщить(кот);',
        a: [['Барсик', 'Barsik'], ['Мурзик', 'Murzik'], ['Ошибку: нет переменной «кот»', 'An error: no such variable'], ['Пустую строку', 'An empty line']],
        why: ['Регистр букв 1С не различает, все три написания ведут к одной переменной, и второе присваивание затёрло Мурзика. То же со словами языка: Если, ЕСЛИ и если равны.',
          '1C ignores letter case in names, so all three spellings are one variable, and the second line overwrote Murzik. The same goes for the keywords of the language.'] },

      { q: ['Кота взвесили. На какой строке код упадёт?', 'The cat has been weighed. On which line does the code crash?'],
        code: 'Кот = "Мурзик";\nВес = 5;\nСообщить(Кот + " на весах");\nСообщить("Вес: " + Вес);\nСообщить(Вес + " кг");',
        line: 5,
        why: ['Тип суммы задаёт первое слагаемое. К строке число приклеится само, а к числу 1С пытается прибавить число, и « кг» в него не превращается. Помогает Строка(Вес) + " кг".',
          'The first operand decides the type of the sum. A number glues onto a string by itself, but with the number first 1C tries to add numbers, and “ kg” isn’t one. Convert the weight to a string first.'] },

      { q: ['Есть ссылка на кота из справочника. Как поменять ему кличку из кода?', 'You hold a reference to a cat in a catalog. How do you change its name in code?'],
        a: [['Получить объект, поменять и записать', 'Get the object, change it, write it'], ['Присвоить новую кличку прямо через ссылку', 'Assign the new name right through the reference'], ['Выполнить запрос с командой ОБНОВИТЬ', 'Run a query with an UPDATE command'], ['Создать нового кота с той же ссылкой', 'Create a new cat with the same reference']],
        why: ['Ссылка указывает на элемент и даёт читать. Менять умеет объект: ПолучитьОбъект(), новая кличка, Записать(). А язык запросов 1С базу только читает, команды ОБНОВИТЬ в нём нет.',
          'A reference points at the item and lets you read it. Changing is the object’s job: get it, set the new name, write it. The 1C query language only reads the database, it has no UPDATE.'] },

      { q: ['Три кота по 4 кг. Какие сообщения увидит пользователь?', 'Three cats, 4 kg each. Which messages does the user see?'],
        code: 'Итого = 0;\nДля Каждого Кот Из Коты Цикл\n  Итого = Итого + Кот.Вес;\n  Сообщить(Итого);\nКонецЦикла;',
        a: ['4, 8, 12', ['Только 12', 'Just 12'], '4, 4, 4', '0, 4, 8, 12'],
        why: ['Сообщить стоит внутри цикла и срабатывает на каждом коте, уже после сложения. Нужен только итог, перенеси строку ниже КонецЦикла.',
          'The message line sits inside the loop, so it runs for every cat, right after the addition. If you only want the total, move it below the end of the loop.'] },

      { q: ['В справочнике десять котов, а показался один. В какой строке ошибка?', 'There are ten cats in the catalog, but only one is shown. Which line has the bug?'],
        code: 'З = Новый Запрос;\nЗ.Текст = "ВЫБРАТЬ Кличка\n  |ИЗ Справочник.Коты";\nКоты = З.Выполнить().Выбрать();\nЕсли Коты.Следующий() Тогда\n  Сообщить(Коты.Кличка);\nКонецЕсли;',
        line: 5,
        why: ['Следующий() делает один шаг по результату, а Если спрашивает только раз. Чтобы пройти всех, нужен цикл: Пока Коты.Следующий() Цикл … КонецЦикла.',
          'Each call to the next-row method moves one row down the result, and an if asks just once. To visit everyone you need a while loop around it.'] },

      { q: ['Добавили реквизит «Кличка», сохранили конфигурацию, а в программе его нет. Что забыли?', 'You added a Nickname attribute and saved the configuration, but the app doesn’t show it. What did you forget?'],
        a: [['Обновить конфигурацию базы данных', 'To update the database configuration'], ['Перепровести документы за весь год', 'To repost all documents for the year'], ['Перезагрузить компьютер', 'To reboot the computer'], ['Пересчитать итоги регистров', 'To recalculate the register totals']],
        why: ['Сохранение записывает только рабочую копию разработчика. База живёт со своей, и её меняет команда «Обновить конфигурацию базы данных», она же F7. Тогда же в таблице появится и колонка.',
          'Saving only stores the developer’s working copy. The app runs on the database configuration, and that changes when you update it in Designer with F7. That’s also when the new column appears in the table.'] }
    ],

    // 1. Джун
    [
      { q: ['В цикле ни одного запроса, а база получает по запросу на каждую строку. Какая строка их шлёт?', 'There’s no query in this loop, yet the database gets one per row. Which line sends them?'],
        code: 'Для Каждого Стр Из Корм Цикл\n  Сумма = Стр.Вес * Стр.Цена;\n  Итого = Итого + Сумма;\n  Тел = Стр.Поставщик.Телефон;\n  Сообщить(Тел);\nКонецЦикла;',
        line: 4,
        why: ['Точка после ссылки ведёт в базу, и объект читается целиком, вместе с табличными частями. Кэш выручит, только если поставщик повторился. Нужные реквизиты получают заранее, одним запросом на все строки.',
          'A dot after a reference is a trip to the database, and it reads the whole object, tabular sections included. The cache only helps when a supplier repeats. Fetch the attributes you need up front, with one query for all the rows.'] },

      { q: ['Для Барсика в ВТОстатки нет ни одной строки. Что будет у него в колонке ВесОстаток?', 'Barsik has no row in the balances table on the right. What does he get in the balance column?'],
        code: 'ВЫБРАТЬ\n  К.Кличка,\n  О.ВесОстаток\nИЗ Справочник.Коты КАК К\nЛЕВОЕ СОЕДИНЕНИЕ ВТОстатки КАК О\nПО О.Кот = К.Ссылка',
        a: ['NULL', '0', ['Неопределено', 'Undefined'], ['Барсик не попадёт в результат', 'Barsik won’t be in the result']],
        why: ['Левое соединение оставляет Барсика, а дыру заполняет NULL. Любая арифметика с ним снова даёт NULL, и итог пропадает. Поэтому пишут ЕСТЬNULL(О.ВесОстаток, 0).',
          'The left join keeps Barsik and plugs the hole with NULL. Any arithmetic with it gives NULL again, and the total is gone. That’s why people wrap the column in ISNULL with 0 as the fallback.'] },

      { q: ['Котам выдали корм, а на складе его прибавилось. Какая строка в обработке проведения виновата?', 'The cats were fed, yet the stock went up. Which line in the posting handler is to blame?'],
        code: 'Рег = Движения.Корм;\nРег.Записывать = Истина;\nДля Каждого Стр Из Миски Цикл\n  Дв = Рег.ДобавитьПриход();\n  Дв.Период = Дата;\n  Дв.Сорт = Стр.Сорт;\n  Дв.Граммы = Стр.Граммы;\nКонецЦикла;',
        line: 4,
        why: ['Приход прибавляет остаток, расход отнимает. Выдачу корма пишут расходом: ДобавитьРасход(). Документ провёлся без единой ошибки, поэтому такое обычно находит инвентаризация.',
          'A receipt record adds to the balance, an expense record takes away. Feeding is an expense, so the line should add an expense record. The document posts without an error, so it’s usually the stocktake that finds out.'] },

      { q: ['Проверку хозяина поставили в модуль формы, а ночная загрузка всё равно пишет котов без хозяина. Куда её перенести?', 'The owner check lives in the form module, but the nightly import still writes cats without owners. Where should it go?'],
        a: [['В модуль объекта', 'To the object module'], ['В модуль менеджера', 'To the manager module'], ['В модуль команды', 'To the command module'], ['В модуль приложения', 'To the application module']],
        why: ['ПередЗаписью в модуле объекта срабатывает при любой записи: из формы, из загрузки, из чужой обработки. Форма есть только у человека за экраном. ОбработкаПроверкиЗаполнения тоже в модуле объекта, но при записи из кода её никто не зовёт.',
          'The before-write event in the object module fires on every write: from a form, an import, somebody’s script. A form exists only for a person at a screen. The fill check event lives in the object module too, but nothing calls it when code does the writing.'] },

      { q: ['Коды котов идут от 1 до 6, седьмого нет. Что покажет код?', 'Codes run from 1 to 6, so there is no cat 7. The branches say “No such cat” and “Found”. Which one runs?'],
        code: 'Коты = Справочники.Коты;\nКот = Коты.НайтиПоКоду(7);\nЕсли Кот = Неопределено Тогда\n  Сообщить("Нет такого кота");\nИначе\n  Сообщить("Нашёлся");\nКонецЕсли;',
        a: [['Нашёлся', '“Found”'], ['Нет такого кота', '“No such cat”'], ['Ничего: код упадёт с ошибкой', 'Neither: the code crashes'], ['Сначала одно, потом другое', 'First one, then the other']],
        why: ['НайтиПоКоду вернёт пустую ссылку, а она не равна Неопределено: тип есть, кота нет. Проверяют Кот.Пустая() или сравнивают с Справочники.Коты.ПустаяСсылка().',
          'The search returns an empty reference, and that isn’t equal to Undefined: it has a type, just no cat. Ask the reference whether it’s empty, or compare it with the catalog’s empty reference.'] },

      { q: ['Напомнить хотели на следующий день. На сколько сдвинулась дата?', 'The reminder was meant for the next day. How far did the date move?'],
        code: 'Прививка = \'20260301\';\nНапомнить = Прививка + 1;\nСообщить(Напомнить);',
        a: [['На секунду', 'One second'], ['На сутки', 'One day'], ['На месяц', 'One month'], ['Ни на сколько: код упадёт', 'Not at all: the code crashes']],
        why: ['Дата в 1С хранит и время, а прибавляют к ней секунды. В сутках их 86400: Прививка + 24 * 60 * 60. В языке запросов для этого есть ДОБАВИТЬКДАТЕ.',
          'A 1C date carries the time too, and what you add to it is seconds. A day is 86400 of them: 24 * 60 * 60. The query language has DATEADD for this.'] },

      { q: ['Процедура поработала со своим параметром. Что покажет код?', 'The procedure worked on its own parameter. What does this show?'],
        code: 'Процедура Съесть(Корм)\n  Корм = Корм - 1;\nКонецПроцедуры\n\nОсталось = 5;\nСъесть(Осталось);\nСообщить(Осталось);',
        a: ['4', '5', '1', ['Ошибку: параметр менять нельзя', 'An error: parameters are read-only']],
        why: ['Параметры в 1С по умолчанию передаются по ссылке, и процедура изменила саму переменную Осталось. Чтобы работать с копией, пишут Знач: Процедура Съесть(Знач Корм).',
          'By default 1C passes parameters by reference, so the procedure changed the caller’s own variable. To work on a copy, declare the parameter with the Val keyword.'] },

      { q: ['Котов трое, мисок четыре. Сколько строк вернёт запрос?', 'Three cats, four bowls. How many rows does this query return?'],
        code: 'ВЫБРАТЬ\n  К.Кличка,\n  М.Цвет\nИЗ\n  Справочник.Коты КАК К,\n  Справочник.Миски КАК М',
        a: ['12', '4', '7', '3'],
        why: ['Таблицы через запятую, без условия связи, дают все пары: каждый кот с каждой миской. На справочниках по десять тысяч строк выйдет сто миллионов. Связь пишут через СОЕДИНЕНИЕ … ПО.',
          'Tables listed with a comma and no link give every pair: each cat with each bowl. With ten thousand rows on each side that’s a hundred million. Join them on a condition.'] }
    ],

    // 2. Мидл
    [
      { q: ['Цену корма записали в регистр накопления приходом: сначала 100, потом 120. Что покажет остаток?', 'Food prices went into an accumulation register as receipts: 100, later 120. What does the balance show?'],
        a: ['220', '120', '100', '110'],
        why: ['Регистр накопления всё складывает, он для количеств и сумм. Цене нужен периодический регистр сведений: там новая запись действует вместо старой, и СрезПоследних вернёт 120.',
          'An accumulation register adds everything up: it’s for quantities and sums. Prices belong in a periodic information register: there the newer record takes over, and the latest slice returns 120.'] },

      { q: ['Кот весил 6 кг, а со вчерашнего дня 4. Что вернёт запрос?', 'The cat weighed 6 kg, and since yesterday it’s 4. What does this slice of the latest weights return?'],
        code: 'ВЫБРАТЬ В.Кот, В.Кг ИЗ\nРегистрСведений.Вес.СрезПоследних(\n  , Кг > 5) КАК В',
        a: [['Строку с весом 6', 'A row with the weight 6'], ['Строку с весом 4', 'A row with the weight 4'], ['Обе строки: 6 и 4', 'Both rows: 6 and 4'], ['Ни одной строки', 'No rows at all']],
        why: ['Условие в параметрах отбирает записи до среза: 4 отброшена, последней осталась 6. В ГДЕ оно сработало бы после среза, и запрос вернул бы пустоту. Кто тяжелее 5 кг сейчас, спрашивают именно через ГДЕ.',
          'A condition in the parameters filters records before the slice is taken: 4 is dropped, so 6 becomes the latest. In WHERE it would run after the slice and return nothing. To ask who is over 5 kg right now, use WHERE.'] },

      { q: ['Процедура в модуле формы, тонкий клиент. На какой строке она упадёт?', 'A procedure in a form module, running in the thin client. On which line does it crash?'],
        code: '&НаКлиенте\nПроцедура Пересчитать()\n  Корм = Объект.Корм;\n  Цена = ЦенаНаСервере(Корм);\n  Сумма = Объект.Вес * Цена;\n  Артикул = Корм.Артикул;\nКонецПроцедуры',
        line: 6,
        why: ['Ссылка на клиенте только указывает на элемент: базы под рукой нет, и реквизит через точку не прочитать. За ним ходят на сервер, как за ценой в строке 4, и лучше за один вызов.',
          'On the client a reference is just a pointer: there’s no database at hand, so its attributes can’t be read through a dot. Ask the server, as line 4 does for the price, ideally in a single call.'] },

      { q: ['Серверу нужна одна ссылка на кота. Зачем писать &НаСервереБезКонтекста вместо &НаСервере?', 'The server needs one reference to a cat. Why mark the method “at server, no context” and not just “at server”?'],
        a: [['Данные формы не поедут на сервер и обратно', 'Form data won’t travel to the server and back'], ['Код выполнится прямо на клиенте, без похода на сервер', 'The code will run right on the client, with no server trip'], ['Права пользователя не будут проверяться', 'User rights won’t be checked'], ['Сервер запомнит ответ до конца сеанса', 'The server will cache the answer for the session']],
        why: ['&НаСервере везёт с собой изменённые данные формы и поднимает её копию на сервере. Без контекста едут только параметры. На медленном канале с большой таблицей разницу видно сразу.',
          'A contextual call carries the changed form data and sets up a copy of the form on the server. Without context only the parameters travel. On a slow link with a big table you notice right away.'] },

      { q: ['Второй запрос не находит временную таблицу, которую создал первый. Какая строка её убила?', 'The second query can’t find the temporary table the first one made. Which line killed it?'],
        code: 'М = Новый\n  МенеджерВременныхТаблиц;\nЗ1 = Новый Запрос(СоздатьВТ);\nЗ1.МенеджерВременныхТаблиц = М;\nЗ1.Выполнить();\nМ.Закрыть();\nЗ2 = Новый Запрос(ТекстИзВТ);\nЗ2.МенеджерВременныхТаблиц = М;\nКоты = З2.Выполнить().Выбрать();',
        line: 6,
        why: ['Временные таблицы живут, пока жив их менеджер, и Закрыть() уничтожил их все разом. Закрывают его после последнего запроса. А без общего менеджера второй запрос таблицу не увидел бы вовсе.',
          'Temporary tables live as long as their manager, and closing it destroyed them all at once. Close it after the last query. Without a shared manager the second query wouldn’t see the table at all.'] },

      { q: ['Два документа списали корм в одну и ту же секунду. Зачем брать остатки на МоментВремени(), если есть Дата?', 'Two documents used up food in the same second. Why ask for balances at the point in time and not at the date?'],
        a: [['Он различает документы внутри одной секунды', 'It tells documents apart within one second'], ['Он хранит время с точностью до миллисекунды', 'It stores the time down to the millisecond'], ['Он блокирует остатки до самого конца проведения', 'It locks the balances until posting is finished'], ['Он учитывает часовой пояс базы', 'It takes the database time zone into account']],
        why: ['Дата в 1С точна до секунды. Момент времени добавляет к ней ссылку на документ, и по ней платформа решает, кто был раньше. С одной датой второй документ не увидел бы первого: таблица Остатки берёт движения строго до неё.',
          'A 1C date only goes down to seconds. A point in time is the date plus the document reference, and that settles who came first. With the date alone the second document wouldn’t see the first: the balance table takes only records strictly before it.'] },

      { q: ['Из ста котов один не записался: ошибка базы. Сколько котов окажется в базе?', 'One cat out of a hundred failed to write: a database error. How many cats end up in the database?'],
        code: 'НачатьТранзакцию();\nДля Каждого Кот Из НовыеКоты Цикл\n  Попытка\n    Кот.Записать();\n  Исключение\n    Сообщить("Пропускаем кота");\n  КонецПопытки;\nКонецЦикла;\nЗафиксироватьТранзакцию();',
        a: ['0', '99', '100', ['Те, кого успели записать до сбоя', 'Those written before the failure']],
        why: ['Ошибка базы ломает всю транзакцию. Попытка прячет исключение, но дальше 1С отвечает «в данной транзакции уже происходили ошибки» и зафиксировать её не даст. Отменяй всё или пиши каждого кота в своей транзакции.',
          'A database error breaks the whole transaction. The try block hides the exception, but 1C then refuses to go on or commit, and everything rolls back. Cancel the lot, or give each cat its own transaction.'] },

      { q: ['К запросу по регистру добавили Регистратор.Номер, и в SQL выросли десятки соединений. Откуда?', 'The recorder’s number was added to a register query, and the SQL grew dozens of joins. Why?'],
        code: 'ВЫБРАТЬ\n  Д.Граммы,\n  Д.Регистратор.Номер\nИЗ РегистрНакопления.Корм КАК Д',
        a: [['Соединяются все виды документов-регистраторов', 'Every document type that can be a recorder is joined'], ['Номер собирается по частям из разных таблиц базы', 'The number is assembled from parts in different tables'], ['Платформа проверяет права на каждую строку', 'The platform checks rights for every single row'], ['Регистр заново пересчитывает итоги', 'The register recalculates its totals']],
        why: ['Регистратор составного типа: за ним может стоять любой из этих документов, и платформа соединяется с таблицей каждого. Нужен один вид, так и скажи: ВЫРАЗИТЬ(Д.Регистратор КАК Документ.Кормление).Номер.',
          'The recorder has a composite type: any of those documents may be behind it, so the platform joins every table. If you need one type, CAST the field to that document first and then take its number.'] }
    ],

    // 3. Сеньор
    [
      { q: ['Два сеанса в своих транзакциях взяли разделяемую управляемую блокировку на карточку кота, прочитали её и пишут. Что дальше?', 'Two sessions, each in its own transaction, take a shared managed lock on one cat card, read it and write it. What happens?'],
        a: [['Взаимоблокировка: каждый ждёт другого', 'A deadlock: each waits for the other'], ['Второй дождётся первого и запишет', 'The second waits for the first, then writes'], ['Останется запись того, кто успел последним', 'The last one to write wins'], ['Оба получат ошибку ещё при чтении', 'Both get an error while still reading']],
        why: ['Разделяемая пускает обоих, но для записи каждому нужна исключительная, а её не даёт блокировка соседа. 1С заметит круг и одному ответит ошибкой. Собираешься менять прочитанное, сразу бери РежимБлокировкиДанных.Исключительный, до чтения.',
          'A shared lock lets both in, but writing takes an exclusive one, and the neighbor’s shared lock stands in the way. 1C spots the circle and gives one of them an error. If you’re going to change what you read, take an exclusive lock before reading.'] },

      { q: ['Роль с RLS показывает менеджеру только его клиентов. Ему дали ещё роль, где чтение клиентов без ограничений. Кого он увидит?', 'A role with RLS shows a manager only his clients. He gets one more role that reads clients unrestricted. Whom does he see?'],
        a: [['Всех клиентов', 'All clients'], ['Только своих', 'Only his own'], ['Никого: роли противоречат друг другу', 'Nobody: the roles contradict each other'], ['Своих, а чужих без контактов', 'His own, and the rest without contact details']],
        why: ['Права ролей складываются: достаточно, чтобы пустила одна. Так «безобидная» роль и открывает всю базу. А если ограничения есть в обеих, их условия соединяются через ИЛИ, и запросы начинают тормозить.',
          'Rights from roles add up: one role letting you in is enough. That’s how a “harmless” role opens the whole database. When both roles carry restrictions, the conditions are joined with OR, and queries start to crawl.'] },

      { q: ['Справочник соединили прямо с виртуальной таблицей Остатки(). На тестовой базе летает, на рабочей план ужасный. Почему?', 'A catalog is joined straight to the balance virtual table. Fast on the test database, a dreadful plan in production. Why?'],
        a: [['СУБД не угадывает, сколько строк даст подзапрос', 'The DBMS misjudges how many rows the subquery gives'], ['Остатки() считает сервер 1С, по одной строке за раз', 'The 1C server computes balances one row at a time'], ['Справочник на время запроса блокируется целиком', 'The whole catalog is locked while the query runs'], ['Индексы виртуальной таблицы каждый раз строятся заново', 'Indexes on the virtual table are rebuilt on every run']],
        why: ['В SQL на месте Остатки() стоит вложенный запрос, и статистики по нему нет. Оценка промахнулась, и вместо хеша пошли вложенные циклы. Положи остатки во временную таблицу с индексом и соединяй уже с ней.',
          'In SQL the balance table is a subquery with no statistics. The estimate misses, and nested loops run where a hash join should. Put the balances into an indexed temporary table and join that.'] },

      { q: ['Поставщик изменил расчёт нормы. Какая строка расширения теперь расходится с его кодом, хотя обязана совпадать?', 'The vendor changed the calculation. Which line of the extension now differs from the vendor’s code, though it has to match?'],
        code: '&ИзменениеИКонтроль("Норма")\nФункция Кот_Норма(Вес)\n  #Удаление\n  Возврат Вес * 15;\n  #КонецУдаления\n  #Вставка\n  Возврат Вес * 12;\n  #КонецВставки\nКонецФункции',
        line: 4,
        why: ['&ИзменениеИКонтроль держит копию чужого метода, и строки в #Удаление тоже часть копии. Сверяют всё, кроме своего кода в #Вставка. Как громко скажут о расхождении, зависит от версии платформы. С &Вместо не скажут вовсе: правка поставщика молча пропадёт.',
          'This annotation (ChangeAndValidate) keeps a copy of the vendor’s method, and the deleted lines belong to that copy. Only your inserted code isn’t compared. How loudly you’re told depends on the platform version. The Around kind never tells: the vendor’s fix is lost.'] },

      { q: ['Клиент-сервер, управляемые блокировки. Сто касс продают один корм без проверки остатка и ждут друг друга. За что дерутся?', 'Client-server, managed locks. A hundred tills sell one food, skip the stock check, yet wait on write. What are they fighting over?'],
        a: [['За одну строку в таблице итогов', 'One row in the totals table'], ['За всю таблицу движений целиком', 'The entire table of records'], ['За карточку корма в справочнике', 'The food’s card in the catalog'], ['За свободное соединение с базой', 'A free database connection']],
        why: ['Движения у всех свои, а итог по корму общий: каждая продажа меняет одну и ту же строку и держит её до конца транзакции. Включи у регистра «Разрешить разделение итогов»: кассы разойдутся по разным строкам, а при чтении те сложатся.',
          'Every sale adds its own records, but the total for that food is shared: each one updates the same row and holds it until commit. Turn on totals splitting for the register: writers get rows of their own, and reads add them up.'] },

      { q: ['Управляемые блокировки. Фоновое задание иногда не находит заказ, который только что записали. Какая строка стоит не на месте?', 'Managed locks. The background job sometimes can’t find the order that was just written. Which line is in the wrong place?'],
        code: 'Метод = "Почта.ОтправитьНовые";\nНачатьТранзакцию();\nЗаказ.Записать();\nФоновыеЗадания.Выполнить(Метод);\nЗаписатьОстатки(Заказ);\nЗафиксироватьТранзакцию();',
        line: 4,
        why: ['Задание живёт в своём сеансе и чужую незавершённую транзакцию не видит. Успела она закончиться, заказ есть, не успела, заказа нет. Запускай задание после ЗафиксироватьТранзакцию().',
          'The job runs in a session of its own and can’t see somebody else’s open transaction. If the commit got there first, the order exists, if not, it doesn’t. Start the job after the commit.'] },

      { q: ['Распределённая база. Карточку кота поправили и в центре, и в филиале. Чья правка по умолчанию останется после обмена?', 'A distributed infobase. One cat card was edited both at head office and in a branch. Whose edit survives by default?'],
        a: [['Центра: главный узел важнее', 'Head office: the master node wins'], ['Филиала: его сообщение пришло последним', 'The branch: its message arrived last'], ['Та, что сделана позже по часам', 'Whichever was made later by the clock'], ['Обе: реквизиты сольются в одну карточку', 'Both: the attributes merge into one card']],
        why: ['При встречных изменениях 1С принимает правку главного узла, а правку подчинённого отбрасывает. Молча. Часы никто не сверяет. Решить иначе можно в обработчиках плана обмена при получении данных.',
          'When both sides changed, 1C accepts the master node’s version and drops the subordinate one. Quietly. Nobody compares clocks. To decide otherwise, use the exchange plan’s handlers for receiving data.'] },

      { q: ['PostgreSQL. Две временные таблицы по 100 000 строк, индексов нет, соединение по ИЛИ. Почему запрос еле ползёт?', 'PostgreSQL. Two temp tables, 100,000 rows each, no indexes, joined with OR. Why does the query crawl?'],
        code: 'ВЫБРАТЬ А.Кот, Б.Миска\nИЗ ВТКоты КАК А\nВНУТРЕННЕЕ СОЕДИНЕНИЕ\n  ВТМиски КАК Б\nПО А.Чип = Б.Чип\n  ИЛИ А.Кличка = Б.Кличка',
        a: [['С ИЛИ остаётся только перебор всех пар', 'With OR the only way left is to try every pair'], ['Условие с ИЛИ считает сервер 1С, строки едут по сети', 'The 1C server checks the OR, rows travel the network'], ['Временные таблицы читаются с диска по одной строке', 'Temp tables are read from disk row by row'], ['Обе таблицы сортируются заново для каждой строки', 'Both tables get sorted again for every row']],
        why: ['Хешу и слиянию нужно равенство, обязательное для всех строк. С ИЛИ остаются вложенные циклы: десять миллиардов сравнений. Раздели на два запроса, каждый со своим равенством, и склей через ОБЪЕДИНИТЬ.',
          'Hash and merge joins need an equality that always holds. With OR only nested loops remain: ten billion comparisons. Split it into two queries, one equality each, and glue them together with UNION.'] }
    ]
  ]
});
