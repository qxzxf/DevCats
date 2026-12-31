/* Ревью. Дифф на карточке: есть баг, верни; нет бага, LGTM. Задумался надолго, апрув поставится сам */
(function () {
  'use strict';
  var D = window.DevCats, INK = Cat.INK;
  /* трудность, заголовок ru/en, дифф, строка с багом (0: всё в порядке), что тут на самом деле ru/en */
  var P = [
    [1, 'Мелкая правка условия', 'Tiny condition tweak', " function isAdmin(user) {\n-  return user.role === 'admin';\n+  return user.role = 'admin';\n }", 3, 'Одно «=» присваивает. Теперь все админы.', 'A single = assigns. Now everyone is an admin.'],
    [1, 'Чистим старые заказы', 'Clean up old orders', "-DELETE FROM orders\n-WHERE created < '2020-01-01';\n+DELETE FROM orders;", 3, 'DELETE без WHERE. Чисто стало везде.', 'DELETE with no WHERE. Very clean indeed.'],
    [1, 'Починил цикл', 'Fixed the loop', "-for (let i = 0; i < n; i++) {\n+for (let i = 0; i <= n; i++) {\n   total += prices[i];\n }", 2, 'prices[n] не существует, сумма станет NaN.', 'prices[n] doesn’t exist, so the total is NaN.'],
    [1, 'Подключил базу', 'Hooked up the database', "+const db = connect({\n+  user: 'root',\n+  password: 'qwerty123',\n+});", 3, 'Пароль в коде. Его уже видели все форки.', 'A password in the code. Every fork has it now.'],
    [1, 'Дебаг на минутку', 'Debugging, one minute', " function pay(cart) {\n+  return true; // TODO remove\n   return bank.charge(cart.total);\n }", 2, 'Оплата всегда «прошла». Банк об этом не знает.', 'Every payment “succeeds”. The bank has no idea.'],
    [1, 'Переименовал переменную', 'Renamed a variable', "-const d = getDays(start, end);\n-return d * price;\n+const days = getDays(start, end);\n+return days * price;", 0, 'Просто понятное имя. Подвоха нет.', 'Just a better name. No catch.'],
    [1, 'Опечатка на кнопке', 'Typo on a button', "-<button>Sned</button>\n+<button>Send</button>", 0, 'Опечатку исправили. Бывает и так.', 'A typo got fixed. It happens.'],
    [1, 'Увеличил таймаут', 'Longer timeout', " // milliseconds\n-const TIMEOUT = 5000;\n+const TIMEOUT = 5000 * 1000;", 3, 'Пять тысяч секунд. Ждать почти полтора часа.', 'Five thousand seconds. Nearly an hour and a half.'],
    [1, 'Увеличил таймаут', 'Longer timeout', " // milliseconds\n-const TIMEOUT = 5000;\n+const TIMEOUT = 8000;", 0, 'Восемь секунд. Терпимо.', 'Eight seconds. Tolerable.'],
    [1, 'Заглушка для пустого списка', 'Empty list placeholder', "-if (items.length === 0) {\n+if (items.length > 0) {\n   showEmptyState();\n }", 2, 'Условие перевернули: «пусто» покажут тем, у кого есть товары.', 'The check is flipped: people with items will see “empty”.'],
    [1, 'Ждём пользователя', 'Waiting for the user', " async function load() {\n-  const user = await getUser();\n+  const user = getUser();\n   return user.name;\n }", 3, 'Потеряли await: user теперь Promise, имени у него нет.', 'The await is gone: user is a Promise and has no name.'],
    [1, 'Скидка для всех', 'A discount for everyone', "-const sum = price - discount;\n+const sum = price + discount;", 2, 'Скидку прибавили. Бухгалтерия довольна, клиенты нет.', 'The discount gets added. Accounting is thrilled.'],
    [1, 'Число в константу', 'Named the number', "+const VAT = 0.2;\n-return price * 1.2;\n+return price * (1 + VAT);", 0, 'То же самое, только теперь видно, что это налог.', 'Same maths, but now you can see it’s tax.'],
    [1, 'Убрал лишние скобки', 'Removed extra brackets', "-return (a + b) * rate;\n+return a + b * rate;", 2, 'Скобки были не лишние: умножение теперь раньше сложения.', 'They weren’t extra: now it multiplies before it adds.'],
    [1, 'Убрал лишние скобки', 'Removed extra brackets', "-return (a * rate) + b;\n+return a * rate + b;", 0, 'Эти и правда были лишние.', 'These ones really were extra.'],
    [1, 'Логи для отладки', 'Logs for debugging', " function login(email, pass) {\n+  console.log('login', email, pass);\n   return api.login(email, pass);\n }", 2, 'Пароли пользователей поехали в логи.', 'User passwords now go to the logs.'],
    [1, 'Права на папку', 'Folder permissions', "-chmod 755 uploads\n+chmod -R 777 /", 2, '777 на корень. Сервер стал общим в прямом смысле.', '777 on the root. The server is truly shared now.'],
    [1, 'Срочно, пятница', 'Urgent, it’s Friday', "-git push origin feature\n+git push --force origin main", 2, 'Force в main: чужие коммиты исчезнут.', 'Force to main: other people’s commits vanish.'],
    [1, 'Убрал мёртвый код', 'Removed dead code', " return total;\n-total = 0;\n-log('done');", 0, 'После return это всё равно не выполнялось.', 'Nothing after return ever ran anyway.'],
    [1, 'Перешли на HTTPS', 'Moved to HTTPS', "-const API = 'http://example.com';\n+const API = 'https://example.com';", 0, 'Одна буква, а приятно.', 'One letter. Feels good.'],
    [1, 'Временно, до понедельника', 'Temporary, until Monday', "-verifyCertificate: true,\n+verifyCertificate: false,", 2, 'Чинить надо сертификат, а не выключать проверку.', 'Fix the certificate, don’t switch off the check.'],
    [1, 'Проверил рассылку', 'Tested the newsletter', " // subject: \"test test 123\"\n-send(mail, testers);\n+send(mail, everyone);", 3, '«test test 123» сейчас получат все клиенты.', '“test test 123” is about to reach every customer.'],
    [1, 'Лишний комментарий', 'Pointless comment', "-// increments i\n i++;", 0, 'Комментарий пересказывал код. Не жалко.', 'The comment just repeated the code. No loss.'],

    [2, 'Сортируем по возрасту', 'Sort by age', "+const ages = [8, 10, 9];\n+ages.sort();\n+return ages[0]; // youngest", 2, 'sort() в JS сравнивает как строки: первым станет 10.', 'JS sort() compares as strings, so 10 comes first.'],
    [2, 'Сортируем по возрасту, дубль два', 'Sort by age, take two', "-ages.sort();\n+ages.sort((a, b) => a - b);", 0, 'Теперь числа сортируются как числа.', 'Now the numbers sort like numbers.'],
    [2, 'Кэш профиля', 'Profile cache', " function getUser(id) {\n+  if (cache.user) return cache.user;\n+  cache.user = db.find(id);\n+  return cache.user;\n }", 2, 'Кэш без id: все увидят профиль того, кто зашёл первым.', 'No id in the key: everyone gets the first visitor’s profile.'],
    [2, 'Кэш профиля', 'Profile cache', " function getUser(id) {\n+  if (cache[id]) return cache[id];\n+  cache[id] = db.find(id);\n+  return cache[id];\n }", 0, 'Ключ по id. Правильный кэш, редкий зверь.', 'Keyed by id. A correct cache is a rare beast.'],
    [2, 'Поправил расписание бэкапа', 'Backup schedule fix', " # every day at 03:00\n-0 3 * * * backup.sh\n+* 3 * * * backup.sh", 3, 'Звёздочка в минутах: 60 бэкапов подряд с трёх до четырёх.', 'A star in the minutes: sixty backups between three and four.'],
    [2, 'Продажа с 18 лет', 'Sales from 18', "-if (age >= 18) {\n+if (age > 18) {\n   allow();\n }", 2, 'Тем, кому ровно 18, теперь нельзя.', 'Anyone who is exactly 18 is locked out.'],
    [2, 'Лимит по умолчанию', 'Default limit', "-const limit = opts.limit ?? 20;\n+const limit = opts.limit || 20;", 2, 'limit: 0 станет двадцатью. Просили ничего, выдали 20.', 'limit: 0 becomes 20. They asked for none and got twenty.'],
    [2, 'Поиск в списке', 'List lookup', "-if (list.indexOf(id) !== -1) {\n+if (list.includes(id)) {\n   open(id);\n }", 0, 'То же самое, только читается вслух.', 'Same thing, but you can read it aloud.'],
    [2, 'Python: кладём в коробку', 'Python: put it in the box', "+def add(item, box=[]):\n+    box.append(item)\n+    return box", 1, 'Список по умолчанию один на все вызовы. Вещи копятся.', 'One default list for every call. Things pile up.'],
    [2, 'Поиск кота по имени', 'Find a cat by name', "+q = \"SELECT * FROM cats \" \\\n+    \"WHERE name = '\" + name + \"'\"\n+db.execute(q)", 2, 'Имя вклеили в запрос. Ждём кота по имени DROP TABLE.', 'The name is glued into the query. Meet a cat called DROP TABLE.'],
    [2, 'Поиск кота по имени', 'Find a cat by name', "+db.execute(\n+  \"SELECT * FROM cats \"\n+  \"WHERE name = ?\", (name,))", 0, 'Параметр вместо склейки. Можно спать.', 'A parameter instead of glue. Sleep well.'],
    [2, 'Python: убираем пустые строки', 'Python: drop empty rows', "+for i in range(len(rows)):\n+    if rows[i] == '':\n+        rows.pop(i)", 3, 'Список короче, а счётчик прежний: дойдёт до конца и упадёт.', 'The list shrinks, the counter doesn’t: it runs off the end.'],
    [2, 'Python: убираем пустые строки', 'Python: drop empty rows', "+rows = [r for r in rows if r != '']", 0, 'Собрали новый список, старый никто не дёргал.', 'A new list, nobody pulled at the old one.'],
    [2, 'Чтобы не падало', 'So it stops crashing', " try:\n     migrate()\n-except DBError:\n-    rollback()\n+except:\n+    pass", 6, 'Ошибку проглотили. База наполовину новая, и никто не узнает.', 'The error is swallowed. The database is half migrated and nobody knows.'],
    [2, 'Упростил таймер', 'Simplified the timer', " useEffect(() => {\n-  const id = setInterval(tick, 1000);\n-  return () => clearInterval(id);\n+  setInterval(tick, 1000);\n }, []);", 4, 'Ушёл со страницы, а таймер тикает дальше.', 'You leave the page and the timer keeps ticking.'],
    [2, 'React ругался на key', 'React wanted a key', " {cats.map(c => (\n-  <Cat {...c} />\n+  <Cat key={Math.random()} {...c} />\n ))}", 3, 'Новый ключ на каждый рендер: список всякий раз строится с нуля.', 'A new key every render: the whole list is rebuilt each time.'],
    [2, 'React ругался на key', 'React wanted a key', " {cats.map(c => (\n-  <Cat {...c} />\n+  <Cat key={c.id} {...c} />\n ))}", 0, 'Ключ постоянный и у каждого свой. Так и надо.', 'Stable, and one per cat. That’s how you do it.'],
    [2, 'Сравниваем версии', 'Compare versions', "-if (semver.gt(v, '9.0.0')) {\n+if (v > '9.0.0') {\n   useNewApi();\n }", 2, 'Это строки: «10.0.0» меньше, чем «9.0.0».', 'These are strings: “10.0.0” is less than “9.0.0”.'],
    [2, 'Меньше вложенности', 'Less nesting', "-if (user) {\n-  return render(user);\n-}\n-return null;\n+if (!user) return null;\n+return render(user);", 0, 'Логика та же, лесенки нет.', 'Same logic, no staircase.'],
    [2, 'Дата релиза: 1 марта', 'Release date: 1 March', "-const d = new Date(2027, 2, 1);\n+const d = new Date(2027, 3, 1);", 2, 'Месяцы в JS с нуля: это первое апреля. Не шутка.', 'JS months start at zero: that’s April 1. Not a joke.'],
    [2, 'Копия настроек', 'Copy the settings', "-const opts = { ...defaults };\n+const opts = defaults;\n opts.debug = true;", 2, 'Это не копия, а та же коробка: debug включится у всех.', 'Not a copy but the same box: debug goes on for everyone.'],
    [2, 'Копия настроек', 'Copy the settings', "-const opts = defaults;\n+const opts = { ...defaults };\n opts.debug = true;", 0, 'Теперь это копия, общие настройки целы.', 'Now it’s a copy and the defaults survive.'],
    [2, 'Чистим временную папку', 'Clean the temp folder', "-rm -rf \"${TMP_DIR:?}/cache\"\n+rm -rf $TMP_DIR/*", 2, 'Если переменная пустая, это rm -rf /*.', 'If the variable is empty, this is rm -rf /*.'],
    [2, 'Закрепил версию', 'Pinned the version', "-FROM node:latest\n+FROM node:22-alpine", 0, 'Сборка перестанет удивлять по утрам.', 'No more surprise builds in the morning.'],
    [2, 'Секреты в контейнер', 'Secrets for the container', " # Dockerfile\n+COPY .env /app/.env\n RUN npm run build", 2, 'Секреты запекли в образ. Скачал образ, скачал и пароли.', 'Secrets baked into the image. Pull it and you have them.'],
    [2, 'Повтор при ошибке', 'Retry on failure', "+while (true) {\n+  try { return await send(mail); }\n+  catch { /* once more */ }\n+}", 3, 'Без паузы и без предела. Почтовый сервер ляжет первым.', 'No pause, no limit. The mail server goes down first.'],
    [2, 'Повтор при ошибке', 'Retry on failure', "+for (let i = 1; i <= 3; i++) {\n+  try { return await send(mail); }\n+  catch { await sleep(i * 1000); }\n+}\n+throw new Error('not sent');", 0, 'Три попытки с паузой, потом честная ошибка.', 'Three tries with a pause, then an honest error.'],
    [2, 'Скидка от суммы', 'Discount by total', "+if (sum > 1000) return 5;\n+if (sum > 5000) return 10;\n+return 0;", 2, 'До второй строки не дойдёт никто: 5001 уже больше 1000.', 'Nobody reaches line two: 5001 is already over 1000.'],
    [2, 'Поправил страницы', 'Pagination fix', "-LIMIT 20 OFFSET :page * 20\n+LIMIT 20 OFFSET :page * 10", 2, 'Страницы по 20, шаг 10: половина строк повторится.', 'Pages of 20, steps of 10: half the rows repeat.'],
    [2, 'Проверка прав', 'Access check', "-if (!user.isAdmin) return deny();\n+if (!user.isAdmin == false) deny();", 2, 'Двойное отрицание: теперь не пускают как раз админов.', 'A double negative: now it’s the admins who get denied.'],
    [2, 'Случайный приз', 'Random prize', " // rnd(min, max), max included\n-const i = rnd(0, prizes.length - 1);\n+const i = rnd(0, prizes.length);\n return prizes[i];", 3, 'Верхнее число тоже выпадает: иногда приза просто нет.', 'The top number can come up too: sometimes there’s no prize.'],
    [2, 'Отформатировал return', 'Formatted a return', "-return { ok: true };\n+return\n+  { ok: true };", 2, 'После return перенос строки. JS вернёт undefined.', 'A line break after return. JS gives back undefined.'],
    [2, 'Python: сравнение', 'Python: comparison', "-if count == 1000:\n+if count is 1000:\n     celebrate()", 2, '«is» сравнивает объекты, а не числа. Работает по настроению.', '“is” compares objects, not numbers. Works when it feels like it.'],
    [2, 'Python: сравнение', 'Python: comparison', "-if result == None:\n+if result is None:\n     return", 0, 'А вот для None «is» как раз и нужен.', 'For None, “is” is exactly right.'],
    [2, 'Токен для запроса', 'Token for the request', "-fetch('/me', { headers: auth });\n+fetch('/me?token=' + token);", 2, 'Токен в адресе останется в логах и в истории браузера.', 'A token in the URL stays in logs and browser history.'],
    [2, 'Java: делим пополам', 'Java: split in half', " int total = 7;\n+double half = total / 2;", 2, 'Целые делятся нацело: выйдет 3.0, а не 3.5.', 'Integer division: you get 3.0, not 3.5.'],
    [2, 'Java: упростил сравнение', 'Java: simpler comparison', "-if (name.equals(\"cat\")) {\n+if (name == \"cat\") {\n   purr();\n }", 2, 'В Java «==» сравнивает ссылки, а не буквы.', 'In Java == compares references, not letters.'],
    [2, 'Убрал мёртвый код', 'Removed dead code', " function save(doc) {\n-  validate(doc); // throws\n   return db.put(doc);\n }", 2, 'Он был живой: кидал ошибку на кривых данных.', 'It was alive: it threw on bad data.'],
    [2, 'Восстановил бэкап', 'Backup routine', " // copy(from, to)\n-copy(prod, backup);\n+copy(backup, prod);", 3, 'Поменяли местами: старый бэкап ляжет поверх прода.', 'Swapped: an old backup is about to overwrite prod.'],
    [2, 'Бэкап в папку', 'Backup folder', " // copy(from, to)\n-copy(prod, tmp);\n+copy(prod, backup);", 0, 'Откуда, потом куда. Всё по порядку.', 'From, then to. In the right order.'],
    [2, 'Свежие зависимости', 'Fresh dependencies', "-\"left-pad\": \"1.3.0\"\n+\"left-pad\": \"*\"", 2, 'Любая версия, даже завтрашняя. Сборку сломает чужой релиз.', 'Any version, even tomorrow’s. Someone else’s release breaks your build.'],
    [2, 'Кнопка стала кнопкой', 'A real button', "-<a href=\"#\" onclick=\"go()\">Go</a>\n+<button onclick=\"go()\">Go</button>", 0, 'Теперь её найдут клавиатура и скринридер.', 'Keyboards and screen readers can find it now.'],

    [3, 'Оптовая скидка', 'Bulk discount', " if (qty > 10) rate = 0.9;\n+if (qty > 100) rate = 0.8;\n+else rate = 1;", 3, 'else достался последнему if: от 11 до 100 скидка пропала.', 'That else belongs to the last if: 11 to 100 lose the discount.'],
    [3, 'Сохраняем всё', 'Save them all', "-await Promise.all(ids.map(save));\n+ids.forEach(async id => {\n+  await save(id);\n+});\n console.log('all saved');", 2, 'forEach не ждёт: «all saved» напечатают раньше, чем сохранят.', 'forEach doesn’t wait: “all saved” prints before anything is.'],
    [3, 'Сохраняем всё', 'Save them all', "+for (const id of ids) {\n+  await save(id);\n+}\n console.log('all saved');", 0, 'for…of ждёт каждый шаг. Медленно, зато честно.', 'for…of waits for each step. Slow but honest.'],
    [3, 'Добавил Томск в отчёт', 'Added Tomsk to the report', " WHERE deleted = 0\n   AND city = 'Omsk'\n+  OR city = 'Tomsk'", 3, 'AND сильнее OR: удалённые из Томска вернулись в отчёт.', 'AND binds tighter than OR: deleted rows from Tomsk are back.'],
    [3, 'Добавил Томск в отчёт', 'Added Tomsk to the report', " WHERE deleted = 0\n-  AND city = 'Omsk'\n+  AND city IN ('Omsk', 'Tomsk')", 0, 'IN, и никаких сюрпризов со скобками.', 'IN, and no surprises with brackets.'],
    [3, 'Коты без котят', 'Cats without kittens', " SELECT name FROM cats\n+WHERE id NOT IN (\n+  SELECT mother_id FROM cats);", 3, 'У подобрышей mother_id NULL, и NOT IN не вернёт никого.', 'Strays have a NULL mother_id, so NOT IN returns nobody.'],
    [3, 'Счётчик лайков', 'Like counter', "+const n = await db.get('likes');\n+await db.set('likes', n + 1);", 2, 'Двое нажали разом, засчитали одного. Нужен атомарный INCR.', 'Two people click at once, one counts. It needs an atomic INCR.'],
    [3, 'Счётчик лайков', 'Like counter', "-const n = await db.get('likes');\n-await db.set('likes', n + 1);\n+await db.incr('likes');", 0, 'Атомарно. Лайки больше не теряются.', 'Atomic. No more lost likes.'],
    [3, 'Ускорил сайт', 'Made the site faster', " location = /index.html {\n+  expires 1y;\n }", 2, 'index.html в кэше на год. Новую версию увидят к следующей ёлке.', 'index.html cached for a year. The new version arrives next Christmas.'],
    [3, 'Ускорил сайт', 'Made the site faster', " # app.3f9c1a.js, hash in the name\n location /assets/ {\n+  expires 1y;\n }", 0, 'Имена с хешем: такое можно кэшировать хоть навсегда.', 'Hashed names: you can cache those for as long as you like.'],
    [3, 'Почистил код оплаты', 'Tidied up payments', " if (seen.has(order)) return;\n charge(order);\n-seen.add(order);", 3, 'Заказ больше не запоминают. Спишут дважды.', 'The order is no longer remembered. They’ll be charged twice.'],
    [3, 'Проверка почты', 'Email check', "+const ok = /^.+@.+$/.test(email);", 0, 'Проще некуда, зато никого не прогонит зря.', 'As simple as it gets, and it turns nobody away by mistake.'],
    [3, 'Проверка цены', 'Price check', "-/^\\d+\\.\\d\\d$/.test(price)\n+/^\\d+.\\d\\d$/.test(price)", 2, 'Точка без слеша значит «любой символ»: цена 10x99 пройдёт.', 'An unescaped dot matches anything: 10x99 is now a price.'],
    [3, 'Меньше кода в запросе', 'Shorter query', "-cats = Cat.with('owner').all()\n+cats = Cat.all()\n for c in cats: print(c.owner)", 2, 'Теперь за хозяином каждого кота идёт отдельный запрос.', 'Now every cat makes its own trip to the database for its owner.'],
    [3, 'Считаем страницы', 'Count the pages', "-pages = total // 20\n+pages = (total + 19) // 20", 0, 'Последняя неполная страница больше не теряется.', 'The last half-empty page is no longer lost.'],
    [3, 'Считаем страницы', 'Count the pages', "-pages = ceil(total / 20)\n+pages = total // 20 + 1", 2, 'Строк ровно 20, а страниц две. Вторая пустая.', 'Exactly 20 rows give two pages. The second one is empty.'],
    [3, 'Одного & хватит', 'One & is enough', "-if (ready() && pay()) done();\n+if (ready() & pay()) done();", 2, 'Один & зовёт обе функции: спишет, даже если не готово.', 'A single & calls both: it charges even when not ready.'],
    [3, 'Переставил условия', 'Reordered the checks', "-if (list[0].id && list.length) {\n+if (list.length && list[0].id) {\n   open(list[0]);\n }", 0, 'Сначала убедились, что список не пуст. Так и надо.', 'Check the list isn’t empty first. As it should be.'],
    [3, 'Деньги без Decimal', 'Money without Decimal', "-total = Decimal('0.10') * 3\n+total = 0.10 * 3\n assert total == Decimal('0.30')", 2, 'Деньги во float: выйдет 0.30000000000000004.', 'Money in floats: you get 0.30000000000000004.'],
    [3, 'Go: ошибки потом', 'Go: errors later', "-f, err := os.Open(path)\n-if err != nil { return err }\n+f, _ := os.Open(path)\n defer f.Close()", 3, 'Ошибку выбросили. Нет файла, а код об этом не знает.', 'The error goes in the bin. No file, and the code has no idea.'],
    [3, 'Скрыл кнопку от чужих', 'Hid the button from others', "+if (user.isAdmin) {\n+  show(deleteButton);\n+}\n // server: DELETE /cats/:id, no auth", 4, 'Кнопку спрятали, а сервер всё так же слушает любого.', 'The button is hidden, the server still obeys anyone.']
  ];

  Play.add({
    id: 'lgtm', name: ['Ревью', 'Code Review'],
    about: ['Найди баг в диффе или жми LGTM.', 'Spot the bug in the diff, or hit LGTM.'],
    rules: [['Баг в диффе? Верни автору. Всё чисто? Жми LGTM, «по мне, норм».', 'Bug in the diff? Send it back. Clean? Hit LGTM, “looks good to me”.'], ['Задумался надолго, LGTM нажмётся сам. Как в жизни.', 'Think too long and LGTM presses itself. Like in real life.'], ['Три ошибки, и ревью у тебя забирают.', 'Three mistakes and reviews are taken off you.']],
    pose: 'judge',
    ranks: [[0, ['Жмёт LGTM не глядя', 'Blind approver']], [6, ['Второй апрувер', 'Second approver']], [12, ['Читает дифф', 'Actually reads the diff']], [20, ['Гроза джунов', 'Terror of juniors']], [32, ['Последняя линия обороны', 'Last line of defence']], [50, ['Линтер с усами', 'Linter with whiskers']]],
    format: function (n) { return [n + ' ' + D.plural(n, ['пулреквест', 'пулреквеста', 'пулреквестов']), n + (n === 1 ? ' pull request' : ' pull requests')]; },
    cover: function () {
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0H240V150H0z" fill="#3b6f86"/><g transform="rotate(-5 110 80)"><path d="M44 26H176V130H44z" fill="#fffdf4" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M52 40h70" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M47 54H173V72H47z" fill="#f6b3a8"/><path d="M47 74H173V92H47z" fill="#a9dcae"/><path d="M56 63h64M56 83h42M56 104h76M56 117h50" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" opacity=".75"/><g transform="translate(142 98) rotate(-12)"><path d="M-44 -17H44V17H-44z" fill="none" stroke="#d4223c" stroke-width="6" stroke-linejoin="round"/><path d="M-32 -8v16h11M-2 -7q-13 -3 -13 7t13 8v-8h-6M5 -8h16M13 -8v16M26 8v-16l6 9 6 -9v16" transform="translate(-3 0)" fill="none" stroke="#d4223c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g></g>' +
        '<g transform="translate(200 66) scale(.52)">' + Cat.face('tux', 'half', 'glasses') + '</g><path d="M186 150Q176 116 160 104" fill="none" stroke="' + INK + '" stroke-width="27" stroke-linecap="round"/><path d="M186 150Q176 116 160 104" fill="none" stroke="#39333f" stroke-width="18" stroke-linecap="round"/><ellipse cx="158" cy="102" rx="15" ry="12" fill="#fbf7ef" stroke="' + INK + '" stroke-width="5"/></svg>';
    },

    start: function (api) {
      var box = api.box, L = api.L, esc = api.esc, coats = Object.keys(Cat.COATS), deck = { 1: [], 2: [], 3: [] }, last = [], q = null, n = 0, good = 0, bugs = 0, sent = 0, lives = 3, left = 0, full = 0, phase = 'read', miss = [], run = 0, beat = 0, rest = 0, said = 0, next = null, drag = null;
      box.innerHTML = '<div class="lg-card" tabindex="-1"><div class="lg-head"><i></i><b></b><span></span></div><div class="lg-code"></div><div class="lg-stamp" aria-hidden="true"></div></div><div class="lg-side"><p class="lg-why" role="status"></p><div class="lg-time"><i></i></div><div class="lg-btns"><button type="button" class="lg-no" data-v="0"></button><button type="button" class="lg-yes" data-v="1"></button></div></div>';
      var $ = function (s) { return box.querySelector(s); }, card = $('.lg-card'), code = $('.lg-code'), why = $('.lg-why'), bar = $('.lg-time i'), stamp = $('.lg-stamp'), no = $('.lg-no'), yes = $('.lg-yes');

      function hud() { api.hud(L(['Верно: ', 'Right: ']) + good + (run > 2 ? L([', подряд ', ', in a row ']) + run : ''), '♥♥♥'.slice(0, lives) + '···'.slice(0, 3 - lives)); }
      function level() { return n < 4 ? 1 : n < 12 ? api.rnd() < .4 ? 1 : 2 : n < 22 ? api.rnd() < .7 ? 2 : 3 : api.rnd() < .4 ? 2 : 3; }
      function draw() { // не больше трёх одинаковых ответов подряд и без двух похожих карточек рядом
        var l = level(); if (!deck[l].length) deck[l] = api.shuffle(P.filter(function (p) { return p[0] === l; }).slice(), api.rnd);
        for (var i = deck[l].length - 1; i >= 0; i--) { var p = deck[l][i], k = p[4] ? 1 : 0; if (q && p[1] === q[1]) continue; if (last.length > 2 && last.slice(-3).every(function (x) { return x === k; })) continue; deck[l].splice(i, 1); last.push(k); return p; }
        last = []; return deck[l].pop();
      }
      function show() {
        q = draw(); n++; phase = 'read'; full = left = Math.max(9, 24 - n * .5); paint(); card.className = 'lg-card in'; stamp.textContent = ''; why.textContent = n < 2 ? L(['На первом пулреквесте таймер стоит. Читай спокойно.', 'No timer on the first pull request. Take your time.']) : ''; D.sound.noise(.05, 1800, .2);
      }
      function paint() {
        var lines = q[3].split('\n'), done = phase !== 'read', add = lines.filter(function (l) { return l[0] === '+'; }).length, del = lines.filter(function (l) { return l[0] === '-'; }).length, h = D.hash(q[1] + q[3].length);
        $('.lg-head i').innerHTML = '<svg viewBox="-80 -84 160 146" aria-hidden="true">' + Cat.face(coats[h % 8], h % 3 ? 'open' : 'half') + '</svg>'; $('.lg-head b').textContent = L([q[1], q[2]]); $('.lg-head span').innerHTML = '<em>+' + add + '</em> <s>−' + del + '</s>';
        code.innerHTML = lines.map(function (l, i) { return '<div class="' + (l[0] === '+' ? 'p' : l[0] === '-' ? 'm' : '') + (done && q[4] === i + 1 ? ' bug' : '') + '"><u>' + (l[0] === '-' ? '−' : l[0] === '+' ? '+' : ' ') + '</u>' + (esc(l.slice(1)) || ' ') + '</div>'; }).join('');
        var w = Math.max.apply(null, lines.map(function (l) { return l.length; })); code.style.setProperty('--n', Math.max(26, w + 2.5)); no.textContent = L(['◄ Вернуть', '◄ Send back']); yes.textContent = 'LGTM ►';
      }
      function answer(v, auto) {
        if (phase !== 'read') return; var ok = v ? !q[4] : !!q[4]; phase = 'told'; paint(); card.style.transform = ''; said = 0; beat = rest = ok ? 1.4 + L([q[5], q[6]]).length / 17 : 0; // верный ответ листается сам, но прочитать успеешь
        
        card.className = 'lg-card ' + (v ? 'yes' : 'no'); stamp.textContent = v ? 'LGTM' : L(['ВЕРНУТЬ', 'CHANGES']); D.sound.noise(.06, 300, .8);
        if (ok) { good++; run++; D.sound.tone(560 + Math.min(8, run) * 40, .07, { at: .06 }); D.sound.tone(840 + Math.min(8, run) * 60, .09, { at: .13 }); api.buzz(12); }
        else { lives--; run = 0; if (v) { bugs++; miss.push(P.indexOf(q)); } else sent++; api.after(80, api.sfx.bad); api.buzz([50, 40, 50]); }
        var head = ok ? v ? L(['Верно, чисто.', 'Right, it’s clean.']) : L(['Баг пойман.', 'Caught it.']) : v ? auto ? L(['LGTM нажался сам, баг уехал в прод.', 'LGTM pressed itself, the bug is in prod.']) : L(['Баг уехал в прод.', 'The bug is in prod.']) : L(['Зря, код чистый. Автор обиделся.', 'Nothing wrong here. The author is hurt.']);
        why.innerHTML = '<b class="' + (ok ? 'ok' : 'bad') + '">' + esc(head) + '</b> ' + esc(L([q[5], q[6]])); hud(); no.hidden = true; yes.textContent = lives ? L(['Дальше ►', 'Next ►']) : L(['Итог ►', 'Results ►']);
        api.cat(ok ? v ? 'loaf' : 'stare' : v ? 'panic' : 'butt'); if (!ok) yes.focus({ preventScroll: true });
      }
      function go() { if (phase !== 'told' || said < .25) return; // двойной тап не съедает объяснение
         if (!lives) return done(); no.hidden = false; if (n % 5 === 0) api.cat('judge'); show(); }
      function done() {
        var g = good, ru = D.plural, bg = ['баг', 'бага', 'багов'];
        api.end({
          score: g, pose: bugs > 1 ? 'panic' : bugs ? 'judge' : 'butt', coat: 'tux',
          title: bugs ? ['В прод ' + (bugs === 1 ? 'уехал один баг' : 'уехало ' + (bugs === 2 ? 'два бага' : 'три бага')), bugs === 1 ? 'One bug made it to prod' : (bugs === 2 ? 'Two' : 'Three') + ' bugs made it to prod'] : ['Багов нет, друзей тоже', 'No bugs. No friends either'],
          text: bugs ? ['До этого было ' + g + ' ' + ru(g, ['верное решение', 'верных решения', 'верных решений']) + '. Ниже то, что будут чинить ночью.', 'Before that you got ' + g + (g === 1 ? ' pull request' : ' pull requests') + ' right. Below is what someone will fix tonight.'] : ['Все три раза вернулся хороший код. Авторы пишут о тебе в общий чат.', 'All three times you sent back good code. The authors are typing in the team chat.'],
          rows: [[['Уехало в прод', 'Bugs in prod'], [bugs + ' ' + ru(bugs, bg), bugs + (bugs === 1 ? ' bug' : ' bugs')]], [['Возвращено зря', 'Rejected for nothing'], sent]],
          share: ['Верных решений на ревью: ' + g + ', багов ушло в прод: ' + bugs + '. LGTM', 'Got ' + g + (g === 1 ? ' pull request' : ' pull requests') + ' right, let ' + bugs + (bugs === 1 ? ' bug' : ' bugs') + ' through. LGTM'], miss: miss
        });
      }

      box.addEventListener('click', function (e) { var b = e.target.closest('.lg-btns button'); if (b) { if (phase === 'read') answer(+b.dataset.v); else go(); } else if (phase === 'told' && lives && e.target.closest('.lg-card, .lg-why')) go(); });
      card.addEventListener('pointerdown', function (e) { if (phase === 'read' && e.isPrimary) drag = { x: e.clientX, id: e.pointerId, d: 0 }; });
      box.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; drag.d = e.clientX - drag.x; if (Math.abs(drag.d) > 8) { card.classList.remove('in'); card.classList.add('held'); card.style.transform = 'translateX(' + drag.d + 'px) rotate(' + drag.d * .04 + 'deg)'; card.dataset.to = drag.d > 40 ? 'yes' : drag.d < -40 ? 'no' : ''; } });
      ['pointerup', 'pointercancel'].forEach(function (ev) { box.addEventListener(ev, function (e) { if (!drag || e.pointerId !== drag.id) return; var d = drag.d; drag = null; card.classList.remove('held'); card.dataset.to = ''; card.style.transform = ''; if (ev === 'pointerup' && Math.abs(d) > 70) answer(d > 0 ? 1 : 0); }); });
      hud(); show();
      api.loop(function (dt) {
        if (phase === 'read') { if (!drag && n > 1) left -= dt; bar.style.transform = 'scaleX(' + Math.max(0, left / full).toFixed(3) + ')'; bar.className = left < 5 ? 'hot' : ''; if (left < 5 && Math.floor(left * 2) !== next) { next = Math.floor(left * 2); if (left > 0) D.sound.tone(next % 2 ? 500 : 620, .03, { vol: .03 }); } if (left <= 0) answer(1, true); }
        else { said += dt; bar.className = 'rest'; bar.style.transform = 'scaleX(' + (rest ? Math.max(0, beat / rest) : 0).toFixed(3) + ')'; if (beat > 0) { beat -= dt; if (beat <= 0) go(); } }
      });
      return {
        key: function (e) {
          if (phase === 'read') { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (!e.repeat) answer(e.key === 'ArrowRight' ? 1 : 0); return true; } return false; }
          if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') && !e.repeat) { go(); return true; } return false;
        },
        lang: function () { var a = why.innerHTML; paint(); hud(); if (phase === 'told') { why.innerHTML = a.replace(/<\/b>[\s\S]*$/, '</b> ' + esc(L([q[5], q[6]]))); no.hidden = true; yes.textContent = L(['Дальше ►', 'Next ►']); } }, peek: function () { return { bug: q[4], phase: phase, lives: lives, n: n }; }
      };
    },

    detail: function (o) {
      if (!o.miss || !o.miss.length) return '';
      return '<h3>' + D.L(['Что чинить ночью', 'Tonight’s fixes']) + '</h3>' + o.miss.map(function (i) { var p = P[i]; if (!p) return ''; var l = p[3].split('\n')[p[4] - 1]; return '<div class="lg-miss"><b>' + D.esc(D.L([p[1], p[2]])) + '</b><code class="' + (l[0] === '-' ? 'm' : 'p') + '">' + D.esc(l) + '</code><span>' + D.esc(D.L([p[5], p[6]])) + '</span></div>'; }).join('');
    }
  });
})();
