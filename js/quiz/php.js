Quiz.add({
  id: 'php',
  name: 'PHP 8',
  mark: 'PHP',
  color: '#777bb3',
  levels: [

    // 0. Котёнок
    [
      { q: ['Что выведет код?', 'What does this print?'],
        code: "$cat = 'Murzik';\necho 'Hi, $cat';",
        a: ['Hi, $cat', 'Hi, Murzik', 'Hi, cat', ['Ошибку', 'An error']],
        why: ['Одинарные кавычки печатают всё как есть, вместе со знаком доллара. Чтобы подставилась кличка, нужны двойные: "Hi, $cat".',
          'Single quotes print everything as it is, dollar sign included. To get the name in there, use double quotes: "Hi, $cat".'] },

      { q: ['PHP 8 падает с TypeError. В какой строке ошибка?', 'PHP 8 stops with a TypeError. Which line is wrong?'],
        code: "$cat = 'Murzik';\n$food = 5;\necho 'Cat: ' + $cat;\necho ' ate ' . $food;",
        line: 3,
        why: ['Строки склеивает точка, а плюс складывает числа. PHP 7 на такой строке ворчал и печатал 0, PHP 8 сразу останавливается. Привычка из JavaScript, бывает у всех.',
          'A dot glues strings together, a plus adds numbers. PHP 7 grumbled here and printed 0, PHP 8 stops right away. A habit from JavaScript, it happens to everyone.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: "$cats = ['Murzik', 'Barsik'];\n$cats[] = 'Ryzhik';\necho $cats[2];",
        a: ['Ryzhik', 'Barsik', 'Array', ['Ошибку: кота с номером 2 нет', 'An error: there is no cat number 2']],
        why: ['Пустые скобки добавляют элемент в конец. Нумерация с нуля: Murzik 0, Barsik 1, Ryzhik 2.',
          'Empty brackets add an item to the end. Numbering starts at zero: Murzik is 0, Barsik is 1, Ryzhik is 2.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: "$fish = [\n  'murzik' => 3,\n  'barsik' => 5,\n];\nforeach ($fish as $cat => $n) {\n  echo $cat, ' ';\n}",
        a: ['murzik barsik', '3 5', '0 1', 'murzik 3 barsik 5'],
        why: ['Слева от стрелки ключ, справа значение. В $cat попадает кличка, в $n число рыбок, а печатают здесь только кличку.',
          'The key is on the left of the arrow, the value on the right. $cat gets the name, $n gets the number of fish, and only the name is printed.'] },

      { q: ['Миска пустая, а скрипт уверяет, что кот сыт. В какой строке ошибка?', 'The bowl is empty, but the script says the cat is full. Which line is wrong?'],
        code: "$food = 0;\nif ($food = 0) {\n  echo 'Feed the cat';\n} else {\n  echo 'The cat is full';\n}",
        line: 2,
        why: ['Один знак = кладёт 0 в $food, и условие видит этот 0. Ноль для PHP значит «нет», поэтому скрипт уходит в else. Сравнивают двумя или тремя знаками: == или ===.',
          'A single = puts 0 into $food, and the condition sees that 0. Zero means “no” to PHP, so the script goes to else. To compare, use two or three signs: == or ===.'] },

      { q: ['Форму отправили. Где в PHP лежит введённая кличка?', 'The form was sent. Where does PHP keep the typed name?'],
        code: '<form method="post">\n  <input id="catname" name="nick">\n  <button>Save</button>\n</form>',
        a: ["$_POST['nick']", "$_POST['catname']", "$_GET['nick']", '$nick'],
        why: ['На сервер уходит атрибут name, он и становится ключом. id нужен стилям и скриптам в браузере. method="post" кладёт данные в $_POST, а $_GET собирают из адреса страницы.',
          'The name attribute is what travels to the server, and it becomes the key. id is for styles and scripts in the browser. method="post" fills $_POST, while $_GET comes from the page address.'] },

      { q: ['Файла ad.php нет, показ ошибок выключен. Что выведет скрипт?', 'There is no ad.php, and error display is off. What does the script print?'],
        code: "echo 'head ';\ninclude 'ad.php';\necho 'body ';\nrequire 'ad.php';\necho 'foot';",
        a: ['head body', 'head', 'head body foot', ['Ничего', 'Nothing']],
        why: ['include без файла ворчит предупреждением и идёт дальше. require без файла останавливает скрипт, поэтому до foot дело не дошло. То, без чего страница не живёт, подключают через require.',
          'When the file is missing, include mutters a warning and moves on. require stops the script, so foot never happens. Use require for whatever the page cannot live without.'] },

      { q: ['Открыл index.php двойным щелчком, а вместо страницы виден сам код. Почему?', 'You double-click index.php and see the code itself instead of a page. Why?'],
        a: [['Файл открыт в обход сервера с PHP', 'It was opened without a PHP server'], ['В конце файла забыли закрыть тег ?>', 'The closing ?> is missing at the end'], ['В браузере не установлен плагин PHP', 'The browser has no PHP plugin installed'], ['Код написан за пределами <body>', 'The code sits outside <body>']],
        why: ['PHP выполняется на сервере и отдаёт браузеру готовую страницу. Двойной щелчок просто открыл файл с диска. Запусти php -S localhost:8000 и открой этот адрес.',
          'PHP runs on the server and hands the browser a finished page. The double-click simply opened a file from disk. Run php -S localhost:8000 and open that address.'] }
    ],

    // 1. Джун
    [
      { q: ['Код запустили на PHP 7.4, потом на PHP 8. Что он выведет?', 'The code runs on PHP 7.4, then on PHP 8. What does it print?'],
        code: "var_dump('murzik' == 0);",
        a: ['7.4: true, 8: false', '7.4: false, 8: true', '7.4: true, 8: true', '7.4: false, 8: false'],
        why: ['PHP 7 превращал слово в число 0 и находил равенство. PHP 8 превращает в строку число, а "0" и "murzik" разные. С === гадать не приходится: разные типы никогда не равны.',
          'PHP 7 turned the word into the number 0 and called them equal. PHP 8 turns the number into a string, and "0" is not "murzik". With === there is nothing to guess: different types are never equal.'] },

      { q: ['В форму ввели 0 грамм, а она просит заполнить поле. Какая строка виновата?', 'Someone typed 0 grams, and the form asks to fill in the field. Which line is to blame?'],
        code: "$g = trim($_POST['food'] ?? '');\nif (empty($g)) {\n  exit('How many grams?');\n}\nsavePortion((int) $g);",
        line: 2,
        why: ['Для empty() пустое всё, что похоже на «нет»: "", null, [], 0 и даже строка "0". Если ноль тут законный ответ, сравнивай прямо: $g === \'\'.',
          'empty() calls anything that smells like “no” empty: "", null, [], 0 and even the string "0". When zero is a legal answer, compare directly: $g === \'\'.'] },

      { q: ['Цены удвоили, потом напечатали. Что на экране?', 'The prices were doubled, then printed. What is on the screen?'],
        code: "$prices = [10, 20, 30];\nforeach ($prices as &$p) {\n  $p = $p * 2;\n}\nforeach ($prices as $p) {\n  echo $p, ' ';\n}",
        a: ['20 40 40', '20 40 60', '60 60 60', '10 20 30'],
        why: ['После первого цикла $p осталась ссылкой на последнюю цену. Второй цикл пишет через неё 20, потом 40, и к третьему шагу от 60 ничего не осталось. После цикла с & ставь unset($p).',
          'After the first loop $p is still a reference to the last price. The second loop writes 20 through it, then 40, and by step three the 60 is gone. After a loop with & call unset($p).'] },

      { q: ['prepare() есть, а инъекция всё равно проходит. В какой строке дыра?', 'There is a prepare(), but the injection still gets through. Which line has the hole?'],
        code: "$name = $_GET['name'];\n$st = $pdo->prepare(\n  \"SELECT * FROM cats\n   WHERE name = '$name'\"\n);\n$st->execute();\n$cat = $st->fetch();",
        line: 4,
        why: ['prepare() бережёт только то, что передали отдельно от запроса. Здесь чужой текст вклеили в SQL ещё до него. Нужно WHERE name = ? в запросе и execute([$name]).',
          'prepare() only protects what you pass separately from the query. Here a stranger’s text was pasted into the SQL before prepare() saw it. Write WHERE name = ? and execute([$name]).'] },

      { q: ['Ошибка: headers already sent, output started at config.php:9. В файле 8 строк кода без echo. Что попало в вывод?', 'Error: headers already sent, output started at config.php:9. The file has 8 lines of code and no echo. What got printed?'],
        a: [['Пустые строки после ?> в конце файла', 'Blank lines after the closing ?>'], ['Комментарии: они уходят в HTML', 'The comments: they go into the HTML'], ['Имя файла: его печатает require', 'The file name: require prints it'], ['Номер сессии: его печатает session_start()', 'The session id: session_start() prints it']],
        why: ['Всё, что стоит вне <?php и ?>, уходит в браузер, даже пустая строка. А заголовки должны уйти раньше страницы. Поэтому в файлах с чистым PHP закрывающий ?> не пишут вовсе.',
          'Anything outside <?php and ?> goes to the browser, even a blank line, and headers have to leave before the page does. That is why pure PHP files skip the closing ?> altogether.'] },

      { q: ['Всё это ввели посетители. В какой строке они могут подсунуть странице свой скрипт?', 'Visitors typed all of this. Which line lets them slip their own script into the page?'],
        code: '<?= htmlspecialchars($cat) ?>\n<p>Age: <?= (int) $age ?></p>\n<p>Food: <?= $food ?></p>\n<p>Toys: <?= count($toys) ?></p>',
        line: 3,
        why: ['Если в $food написать <script>…</script>, он выполнится у каждого, кто откроет страницу. Текст от людей выводят через htmlspecialchars(). (int) и count() дают только числа.',
          'Put <script>…</script> into $food and it runs for everyone who opens the page. Text from people goes through htmlspecialchars(). (int) and count() can only give numbers.'] },

      { q: ['Пароль верный, а войти нельзя. Почему хеши не совпадают?', 'The password is right, but nobody can log in. Why don’t the hashes match?'],
        code: "$h = password_hash($pass, $algo);\nif ($h === $user['hash']) {\n  login($user);\n}",
        a: [['В каждом новом хеше своя случайная соль', 'Every new hash gets its own random salt'], ['password_hash() подмешивает текущее время', 'password_hash() mixes in the current time'], ['Строки нельзя сравнивать через ===', 'Strings cannot be compared with ==='], ['Перед хешем нужен base64_encode()', 'It needs base64_encode() first']],
        why: ["Один и тот же пароль каждый раз даёт новый хеш, и это задумано: утёкшую базу труднее перебрать. Сверяет password_verify($pass, $user['hash']), соль она берёт из сохранённого хеша.",
          "The same password gives a new hash every time, on purpose: a leaked table is harder to crack. Check it with password_verify($pass, $user['hash']), which reads the salt from the stored hash."] },

      { q: ['Пустые клички убрали. Что получит фронтенд?', 'The empty names are filtered out. What does the frontend get?'],
        code: "$cats = ['Murzik', '', 'Barsik'];\n$cats = array_filter($cats);\necho json_encode($cats);",
        a: ['{"0":"Murzik","2":"Barsik"}', '["Murzik","Barsik"]', '{"0":"Murzik","1":"Barsik"}', '["Murzik",null,"Barsik"]'],
        why: ['array_filter() оставляет старые номера: 0 и 2. С дыркой в нумерации json_encode() отдаёт объект, и cats.map() на фронтенде падает. Перенумеровать помогает array_values().',
          'array_filter() keeps the old keys, 0 and 2. With a gap in the numbering json_encode() sends an object, and cats.map() on the frontend blows up. array_values() renumbers them.'] }
    ],

    // 2. Мидл
    [
      { q: ['Страница шлёт четыре таких запроса разом. Сессии лежат в файлах. Когда придёт последний ответ?', 'The page fires four of these at once. Sessions are stored in files. When does the last reply arrive?'],
        code: "session_start();\n$id = $_SESSION['user_id'];\nsleep(1); // slow report\necho json_encode(['user' => $id]);",
        a: [['Примерно через 4 секунды', 'After about 4 seconds'], ['Примерно через 1 секунду', 'After about 1 second'], ['Через 2 секунды: пойдут парами', 'After 2 seconds: they run in pairs'], ['Никогда: они заблокируют друг друга', 'Never: they will deadlock']],
        why: ['session_start() запирает файл сессии до конца скрипта, и запросы одного человека идут гуськом. Если сессию только читают, открывай с [\'read_and_close\' => true] или зови session_write_close().',
          'session_start() locks the session file until the script ends, so one person’s requests go single file. If you only read the session, pass [\'read_and_close\' => true] or call session_write_close().'] },

      { q: ['Eloquent, котов сто. with() есть, а запросов к базе 102. Какая строка виновата?', 'Eloquent, a hundred cats. with() is there, yet the database gets 102 queries. Which line is to blame?'],
        code: "$all = Cat::with('toys')->get();\nforeach ($all as $cat) {\n  echo $cat->name, ': ';\n  echo $cat->toys()->count();\n}",
        line: 4,
        why: ["toys() со скобками строит новый запрос на каждого кота, а toys без скобок берёт уже загруженное. Здесь хватит $cat->toys->count(), а для одних чисел есть withCount('toys').",
          "toys() with parentheses builds a new query for every cat. toys without them uses what is already loaded. Here $cat->toys->count() will do, and withCount('toys') is there when you only need numbers."] },

      { q: ['Считаем рыбу. Что выведет код?', 'Counting the fish. What does this print?'],
        code: '$total = 0;\narray_map(\n  fn ($n) => $total += $n,\n  [3, 5, 2]\n);\necho $total;',
        a: ['0', '10', '2', ['Ошибку: $total внутри не видна', 'An error: $total is not visible inside']],
        why: ['Стрелочная функция видит внешние переменные, но получает их копии. Каждый вызов прибавлял к собственному нулю, и всё пропадало. Снаружи сумму меняет function ($n) use (&$total), а здесь хватит array_sum().',
          'An arrow function sees outer variables but gets copies of them. Each call added to a zero of its own and lost it. To change the real one, use function ($n) use (&$total), or just array_sum() here.'] },

      { q: ['Класса App\\Fedder нет, это опечатка. Кот голоден. На какой строке PHP её заметит?', 'There is no class App\\Fedder, it’s a typo. The cat is hungry. On which line does PHP notice?'],
        code: "use App\\Cat;\nuse App\\Fedder;\n\n$cat = new Cat('Murzik');\nif ($cat->hungry) {\n  (new Fedder)->feed($cat);\n}",
        line: 6,
        why: ['use только даёт короткое имя, файл он не ищет. Автозагрузка сработает на new, при первом обращении к классу. Так опечатка может месяцами лежать в редкой ветке, пока кот не проголодается.',
          'use only sets up a short name and never looks for the file. Autoloading kicks in at new, the first time the class is needed. A typo can sit in a rare branch for months, until the cat gets hungry.'] },

      { q: ['loadPage() возвращает список из 100 котов. Что выведет код?', 'loadPage() returns a list of 100 cats. What does this print?'],
        code: 'function cats() {\n  for ($p = 1; $p <= 3; $p++) {\n    yield from loadPage($p);\n  }\n}\n$all = iterator_to_array(cats());\necho count($all);',
        a: ['100', '300', '3', ['Ошибку: ключи повторяются', 'An error: duplicate keys']],
        why: ['yield from отдаёт ключи массива как есть, на каждой странице они от 0 до 99. iterator_to_array() кладёт страницы друг на друга, и остаётся последняя. Спасает второй аргумент: false.',
          'yield from passes the array keys through, and every page has 0 to 99. iterator_to_array() stacks the pages on top of each other, and only the last one survives. Pass false as the second argument.'] },

      { q: ['Что выведет index.php?', 'What does index.php print?'],
        code: "// feed.php\ndeclare(strict_types=1);\nfunction feed(int $g) {\n  return $g;\n}\n\n// index.php\nrequire 'feed.php';\nvar_dump(feed('50'));",
        a: ['int(50)', 'string(2) "50"', ['Ошибку TypeError', 'A TypeError'], 'NULL'],
        why: ['Строгость зависит от файла, из которого вызывают. В index.php объявления нет, и "50" тихо стала числом. Поэтому declare ставят в каждый файл, одной библиотеки мало.',
          'Strictness depends on the file that makes the call. index.php has no declare, so "50" quietly became a number. That is why declare goes into every file. The library alone is not enough.'] },

      { q: ['Что выведет PHP 8.1 и новее?', 'What does PHP 8.1 or newer print?'],
        code: "class Cat {\n  public function __construct(\n    public readonly DateTime $dob,\n  ) {}\n}\n$day = new DateTime('2024-05-01');\n$cat = new Cat($day);\n$cat->dob->modify('+1 day');\necho $cat->dob->format('d.m');",
        a: ['02.05', '01.05', ['Ошибку: свойство только для чтения', 'An error: the property is read-only'], ['Ошибку: у Cat нет свойства dob', 'An error: Cat has no dob property']],
        why: ['readonly не даёт положить в свойство другой объект, но тот, что внутри, меняется свободно. Для дат бери DateTimeImmutable: его modify() возвращает новую дату, а старую не трогает.',
          'readonly stops you from putting another object into the property, but the one inside can still change. For dates use DateTimeImmutable: its modify() returns a new date and leaves the old one alone.'] },

      { q: ['Хозяина хотели стереть и прислали {"owner": null}, а он остался. Какая строка виновата?', 'Someone sent {"owner": null} to clear the owner, but the owner stayed. Which line is to blame?'],
        code: "$in = json_decode($body, true);\n$keys = ['name', 'owner'];\n$new = [];\nforeach ($keys as $k) {\n  if (isset($in[$k])) {\n    $new[$k] = $in[$k];\n  }\n}\nupdateCat($id, $new);",
        line: 5,
        why: ['isset() отвечает «нет», если ключа нет, и точно так же, если в нём null. А здесь «не прислали» и «прислали null» означают разное. Различает их array_key_exists($k, $in).',
          'isset() says “no” when the key is missing, and also when it holds null. Here “not sent” and “sent as null” mean different things. array_key_exists($k, $in) can tell them apart.'] }
    ],

    // 3. Сеньор
    [
      { q: ['validate_timestamps=0. Деплой вызывает php -r "opcache_reset();", но сайт живёт на старом коде. Почему?', 'validate_timestamps=0. The deploy runs php -r "opcache_reset();", yet the site still runs the old code. Why?'],
        a: [['Консоль это другой процесс, памяти FPM она не видит', 'The CLI is a separate process and can’t see FPM’s memory'], ['Сброс подождёт, пока истечёт revalidate_freq', 'The reset waits for revalidate_freq to run out'], ['opcache_reset() не трогает занятые файлы', 'opcache_reset() skips files that are in use'], ['Старые файлы сначала надо удалить с диска', 'The old files must be deleted from disk first']],
        why: ['OPcache сайта лежит в памяти, которую делят процессы FPM. У консоли свой кеш, да и тот по умолчанию выключен. После выкладки делают reload php-fpm, но сперва задай process_control_timeout: по умолчанию там 0, и reload рвёт текущие запросы.',
          'The site’s OPcache lives in memory shared by the FPM processes. The CLI has a cache of its own, off by default. After a deploy, reload php-fpm, but set process_control_timeout first: the default is 0, and then a reload cuts off running requests.'] },

      { q: ['На весь сайт 50 воркеров FPM. Одну страницу открывают 20 раз в секунду, и она по 5 секунд ждёт чужой API. Что с остальными?', 'The whole site shares 50 FPM workers. One page gets 20 hits a second and waits 5 seconds for an outside API. What about the rest?'],
        a: [['Встанут: свободных воркеров не останется', 'They stall: no free workers are left'], ['Работают: ждёт только одна страница', 'They work: only that one page waits'], ['Работают: на время ожидания воркер свободен', 'They work: a waiting worker is free for others'], ['Станут медленнее раза в два', 'They get about twice as slow']],
        why: ['20 запросов в секунду по 5 секунд занимают 100 воркеров, а их 50. Воркер ведёт один запрос и ждёт вместе с ним, пусть процессор и скучает. Лечат короткий таймаут и отдельный пул.',
          '20 requests a second times 5 seconds needs 100 workers, and there are 50. A worker handles one request and waits along with it, even while the CPU idles. The cure: a short timeout and a separate pool.'] },

      { q: ['Под FPM код жил годами. Перешли на долгоживущие воркеры, и люди видят чужие корзины. Почему?', 'This ran under FPM for years. With long-lived workers, people now see each other’s carts. Why?'],
        code: 'class Cart {\n  private static $cart = null;\n\n  static function items(): array {\n    return self::$cart\n      ??= loadCart(userId());\n  }\n}',
        a: [['Статическое поле пережило запрос и досталось следующему', 'The static outlived its request and went to the next one'], ['Воркеры делят память и пишут в одно поле', 'Workers share memory and write to one field'], ['OPcache запомнил корзину первого покупателя', 'OPcache remembered the first buyer’s cart'], ['Здесь нужно static::, а self:: путает классы', 'It needs static::, because self:: mixes up classes']],
        why: ['FPM после каждого запроса выбрасывает все переменные, и статические поля тоже. Живущий процесс этого не делает, и корзина первого посетителя достаётся следующему. Данные запроса держи в объекте запроса.',
          'FPM throws away every variable after each request, static fields included. A long-lived process does not, so the first visitor’s cart goes to the next one. Keep request data in an object that belongs to the request.'] },

      { q: ['Чужое отбрасывают сразу после unserialize(). Почему это всё равно дыра?', 'Anything foreign is thrown out right after unserialize(). Why is it still a hole?'],
        code: "$raw = $_COOKIE['cart'];\n$cart = unserialize($raw);\nif (!$cart instanceof Cart) {\n  http_response_code(400);\n  exit;\n}",
        a: [['Объект уже создан, и его __destruct() всё равно сработает', 'The object already exists, so its __destruct() will still run'], ['unserialize() выполнит PHP-код из строки', 'unserialize() runs PHP code found in the string'], ['instanceof не видит объекты из unserialize()', 'instanceof cannot see unserialized objects'], ['Ответ 400 выдаёт, какой класс ожидали', 'The 400 reply reveals which class was expected']],
        why: ['Строка из cookie сама выбирает, какой из классов приложения создать и с какими полями. Проверка опоздала: деструктор сработает и после exit, а он может удалить файл. Для cookie бери JSON и проверяй, что внутри.',
          'The cookie picks which of your classes to create and what goes in its fields. The check comes too late: the destructor runs even after exit, and it may well delete a file. For cookies use JSON and check what’s inside.'] },

      { q: ['LOCK_EX стоит, но последний пакет корма иногда продают дважды. Почему?', 'LOCK_EX is there, but the last bag of food sometimes sells twice. Why?'],
        code: '$n = (int) file_get_contents($f);\nif ($n > 0) {\n  file_put_contents(\n    $f, $n - 1, LOCK_EX\n  );\n  ship($order);\n}',
        a: [['Оба успели прочитать остаток до блокировки', 'Both had read the stock before the lock was taken'], ['LOCK_EX действует внутри одного процесса', 'LOCK_EX only works inside one process'], ['file_put_contents() пишет с задержкой', 'file_put_contents() writes with a delay'], ['Блокировку снимают до конца записи', 'The lock is released before the write ends']],
        why: ['Заперта только запись, а чтение и проверка остались снаружи. Открой файл, возьми flock() и уже под ним читай, решай и пиши. В базе хватит одного UPDATE с условием n > 0, но заказ отправляй, только если он изменил строку.',
          'Only the write is locked, while the read and the check stay outside. Open the file, take flock(), then read, decide and write under it. In a database one UPDATE with WHERE n > 0 is enough, but ship only if it changed a row.'] },

      { q: ['MySQL, на строке 4 случился дедлок. Барсик получил деньги, у Мурзика не списали. Какая строка виновата?', 'MySQL, a deadlock hits line 4. Barsik gets the money, Murzik isn’t charged. Which line is to blame?'],
        code: '$db->beginTransaction();\n$db->exec($takeFromMurzik);\ntry {\n  $db->exec($giveToBarsik);\n} catch (PDOException $e) {\n  $db->exec($giveToBarsik);\n}\n$db->commit();',
        line: 6,
        why: ['При дедлоке InnoDB откатывает всю транзакцию, и списание тоже. Строка 6 работает уже вне её и сохраняется сразу. Повторять нужно целиком, начиная с beginTransaction(), и не больше нескольких раз.',
          'On a deadlock InnoDB rolls back the whole transaction, the charge included. Line 6 then runs outside of it and is saved at once. Retry everything, starting from beginTransaction(), and only a few times.'] },

      { q: ['В какой строке PHP впервые скопирует весь массив?', 'Which line is the first to make PHP copy the whole array?'],
        code: '$all = range(1, 1000000);\n$copy = $all;\n$sum = array_sum($copy);\n$copy[] = 7;\necho count($copy);',
        line: 4,
        why: ['До строки 4 обе переменные смотрят на один массив. Копия появляется при первой записи: плюс 16 МБ разом, а до PHP 8.2 вдвое больше. Поэтому большой массив спокойно передают в функцию: пока она читает, это бесплатно.',
          'Until line 4 both variables look at the same array. The copy appears on the first write: 16 MB in one go, twice that before PHP 8.2. So feel free to pass a big array to a function: as long as it only reads, it costs nothing.'] },

      { q: ['Включили PDO::ATTR_PERSISTENT, и время в отчётах изредка уезжает на три часа. Откуда сдвиг?', 'PDO::ATTR_PERSISTENT is on, and now and then report times are three hours off. Where does it come from?'],
        a: [['Соединение помнит чужой SET time_zone', 'The connection remembers someone’s SET time_zone'], ['У каждого воркера FPM свой часовой пояс', 'Each FPM worker has a time zone of its own'], ['База сбрасывает пояс у простаивающих соединений', 'The database resets the zone on idle connections'], ['OPcache отдаёт прошлый результат запроса', 'OPcache returns an earlier query result']],
        why: ['Постоянное соединение не закрывают, его отдают следующему запросу со всем, что настроил прошлый: поясом, переменными, временными таблицами. Задавай пояс запросом сразу после new PDO: INIT_COMMAND сработает только при настоящем подключении.',
          'A persistent connection is not closed. The next request gets it with everything the last one set up: time zone, variables, temporary tables. Set the zone with a query right after new PDO: INIT_COMMAND runs only on a real connect.'] }
    ]
  ]
});
