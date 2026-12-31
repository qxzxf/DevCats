/* Вышибала. Правильный ответ всегда считает настоящий RegExp.
   Свой разбор ниже нужен только для объяснения: какой кусок правила и на каком знаке не сошёлся. */
(function () {
  'use strict';
  var D = window.DevCats;

  /* ---------- банк ----------
     Правило: [выражение, по-человечески, годятся, не годятся, почему не годятся (если сломалось не на знаке)].
     Строки в списках идут от простых к коварным. Строка с пояснением: [строка, ключ, ru, en, кусок правила, место в строке],
     всё после ключа можно опустить.
     Берём только то, что одинаково понимают JS, Python и PCRE. В списках 31, 32 и 33 правила: смены не совпадут парами. */
  var EASY = [
    [/cat\d/, ['cat и одна цифра', 'cat and one digit'], ['cat1', 'cat9', 'cat7', 'cat0'], ['cat', 'dog1', 'cat12', 'Cat1', 'cat 1', 'cat1 ']],
    [/v\d\.\d/, ['v, цифра, точка, цифра', 'v, a digit, a dot, a digit'], ['v1.0', 'v3.1', 'v2.7', 'v0.0'], ['v1', '1.0', 'v10.2', 'V1.0', 'v1,0', 'v1.0.1']],
    [/\d{4}/, ['четыре цифры', 'four digits'], ['1234', '1970', '2026', '0000'], ['123', 'abcd', '12345', '12a4', '1 234', '1234 ']],
    [/main|master|dev/, ['main, master или dev', 'main, master or dev'], ['main', 'dev', 'master'], ['test', 'develop', 'Main', 'main-2', 'maim', 'dev ']],
    [/colou?r/, ['color, а буква u по желанию', 'color, with or without a u'], ['colour', 'color'], ['colors', 'colur', 'colouur', 'Colour', 'colo r']],
    [/https?:\/\/.+/, ['http или https, потом :// и что угодно', 'http or https, then :// and anything'], ['https://localhost', 'http://ya.ru', 'https://?', 'http://:)'], ['ftp://old', 'ya.ru', 'https:/ya.ru', 'httpss://ya.ru', 'HTTP://YA.RU', 'http://']],
    [/\w+\.txt/, ['слово и .txt', 'a word, then .txt'], ['todo.txt', 'log.txt', '1.txt', 'to_do.txt'], ['todo', 'todo.doc', '.txt', 'todo.TXT', 'todo.txt.exe', 'to-do.txt']],
    [/#\d+/, ['решётка и число', 'a # and a number'], ['#1', '#7', '#404', '#00042'], ['404', '#', '# 404', '#40a', '##1', '#-1']],
    [/me+ow/, ['m, одна или больше e, потом ow', 'm, one or more e, then ow'], ['meow', 'meeeeow', 'meeow', 'meeeeeeeeow'], ['woof', 'mow', 'MEOW', 'meooow', 'meow!', 'meow meow']],
    [/(dev|prod)-\d/, ['dev или prod, дефис, цифра', 'dev or prod, a hyphen, a digit'], ['dev-1', 'dev-5', 'prod-7', 'prod-0'], ['test-1', 'prod7', 'prod-10', 'Prod-1', 'dev-prod-1', 'dev_1']],
    [/[A-Z]{3}-\d+/, ['три большие буквы, дефис, число', 'three capitals, a hyphen, a number'], ['BUG-1', 'API-7', 'CAT-404', 'QAA-0'], ['BUG', 'cat-404', 'BUGS-1', 'QA-12', 'BUG-', 'BUG 1', 'BUG-1a']],
    [/\d\d:\d\d/, ['две цифры, двоеточие, две цифры', 'two digits, a colon, two digits'], ['03:14', '00:00', '23:59', ['99:99', 'sense', 'Две цифры, двоеточие, две цифры. Есть ли такое время, правило не спросило.', 'Two digits, a colon, two digits. Whether that time exists, the rule never asked.']], ['3:14', '0314', '03.14', '03:14:15', 'O3:14']],
    [/fix: .+/, ['fix: и пробел, дальше что угодно', 'fix: and a space, then anything'], ['fix: typo', 'fix: everything', 'fix: fix', 'fix: .'], ['feat: cats', 'fix:typo', 'Fix: typo', 'fix: ', 'hotfix: typo']],
    [/[yn]/, ['одна буква, y или n', 'one letter, y or n'], ['y', 'n'], ['x', 'Y', ['yes', 'one'], ['no', 'one'], ['yn', 'one']]],
    [/user\d{2}/, ['user и две цифры', 'user and two digits'], ['user01', 'user99', 'user42', 'user00'], ['user', 'user1', 'user100', 'User01', 'user 01', 'user4z']],
    [/\d+%/, ['число и знак процента', 'a number and a percent sign'], ['100%', '99%', '0%', '146%'], ['100', '%', '99.9%', '100 %', '100%%', '-5%']],
    [/20\d\d/, ['20 и ещё две цифры', '20 and two more digits'], ['2026', '2077', '2000', '2038'], ['1999', '202', '20266', '20 26', '2O26']],
    [/\+7\d{10}/, ['+7 и десять цифр', '+7 and ten digits'], ['+79991234567', '+79990000000', '+70000000000', '+71234567890'], ['89991234567', '79991234567', '+7999123456', '+7 9991234567', '+799912345678']],
    [/404|500|502/, ['404, 500 или 502', '404, 500 or 502'], ['404', '500', '502'], ['200', '50', '4040', '500 502', '5O2']],
    [/ok(ay)?/, ['ok, а хвост ay по желанию', 'ok, with or without ay'], ['okay', 'ok'], ['oka', 'okey', 'OK', 'okay!', 'ok ay']],
    [/\d+ ?GB/, ['число, пробел по желанию, GB', 'a number, maybe a space, GB'], ['16 GB', '8 GB', '16GB', '0 GB'], ['16 MB', 'GB', '16gb', '1.5 GB', '16  GB']],
    [/[a-z]+\d/, ['маленькие буквы и одна цифра', 'lowercase letters and one digit'], ['murka1', 'admin1', 'root7', 'x0'], ['murka', '1murka', 'Murka1', 'murka12', 'kot_1', '1']],
    [/test_\w+/, ['test_ и дальше буквы, цифры или _', 'test_, then letters, digits or _'], ['test_login', 'test_test', 'test_1', 'test__'], ['login_test', 'test', 'test_', 'Test_login', 'test_a-b', 'test_my login']],
    [/[0-9a-f]{7}/, ['семь знаков: цифры или буквы от a до f', 'seven characters: digits or letters a to f'], ['0a1b2c3', 'deadbee', '0000000', 'defaced'], ['c0ffee', 'a1b2c3g', 'deadbeef', 'DEADBEE', 'a1b2 c3']],
    [/\d\d\.04/, ['две цифры, точка, 04', 'two digits, a dot, 04'], ['22.04', '20.04', '18.04', '99.04'], ['22.10', '8.04', '22,04', '22.04.3', '22.4']],
    [/port \d{2,4}/, ['port, пробел, от двух до четырёх цифр', 'port, a space, two to four digits'], ['port 80', 'port 22', 'port 8080', 'port 443'], ['port', 'port 5', 'port80', 'port 65535', 'Port 80', 'port  80']],
    [/cat\.(png|jpg)/, ['cat, точка, потом png или jpg', 'cat, a dot, then png or jpg'], ['cat.png', 'cat.jpg'], ['cat.gif', 'cat', 'cats.png', 'cat.PNG', 'cat.jpeg', 'catpng']],
    [/\$\d+/, ['знак доллара и число', 'a dollar sign and a number'], ['$5', '$42', '$100', '$0'], ['100', '5$', '$1.50', '$ 5', '$', '$$5']],
    [/ssh-(rsa|ed25519)/, ['ssh-, потом rsa или ed25519', 'ssh-, then rsa or ed25519'], ['ssh-rsa', 'ssh-ed25519'], ['rsa', 'ssh-dsa', 'ssh_rsa', 'ssh-RSA', 'ssh-rsa ']],
    [/a{2,4}gh/, ['от двух до четырёх a, потом gh', 'two to four a, then gh'], ['aagh', 'aaagh', 'aaaagh'], ['agh', 'ugh', 'aaaaagh', 'AAGH', 'aagh!']],
    [/[A-Z]\d{3}/, ['большая буква и три цифры', 'a capital letter and three digits'], ['A113', 'B007', 'Z999', 'X000'], ['A13', 'a113', '113', 'A1134', 'AB12', 'A11E']]
  ];

  var TRICKY = [
    [/v\d.\d/, ['v, цифра, любой знак, цифра', 'v, a digit, any character, a digit'], ['v1.0', 'v2.7', 'v1x0', 'v1-0', 'v100'], ['v1', 'V1.0', 'v10', 'v1..0', 'v1.10']],
    [/\w+.log/, ['слово, любой знак и log', 'a word, any character, then log'], ['app.log', 'error.log', 'catalog', 'backlog', 'dialog'], ['app.txt', 'app.logs', 'app.LOG', '.log', ['blog', 'plus', 'Перед log нужны хотя бы два знака, а тут один.', 'It wants at least two characters before log. Here there’s one.', '\\w+.', [0, 1]], ['log', 'plus', 'Перед log нужны хотя бы два знака, а тут ни одного.', 'It wants at least two characters before log. Here there are none.', '\\w+.', [0, 0]]]],
    [/[A-z]+/, ['знаки от A до z', 'characters from A to z'], ['Cat', 'root', 'snake_case', '^_^', '[ok]'], ['cat2', 'cat-dog', 'two cats', 'C3PO', 'cat!']],
    [/\w+/, ['буквы, цифры и подчёркивания', 'letters, digits and underscores'], ['cat', '42', 'cat_2', '__init__', '_'], ['two cats', 'cat!', 'cat-2', 'cat.2', "O'Brien", ' cat']],
    [/jpe?g|png/, ['jpg, jpeg или png', 'jpg, jpeg or png'], ['png', 'jpeg', 'jpg'], ['gif', 'JPG', 'jpe', 'jpeeg', 'jpgpng', '.png']],
    [/cat|dogs?/, ['cat, dog или dogs', 'cat, dog or dogs'], ['cat', 'dogs', 'dog'], ['bird', 'Dog', ['cats', 'alt', 'Палка делит всё правило, и буква s досталась только собакам.', 'The pipe splits the whole rule, so only the dogs get an s.'], 'catdog', 'dogss']],
    [/\d{1,3}(\.\d{1,3}){3}/, ['четыре числа до трёх цифр, через точку', 'four numbers of up to three digits, with dots'], ['127.0.0.1', '10.0.0.1', '0.0.0.0', ['999.999.999.999', 'sense', 'Четыре раза до трёх цифр. Что адресов больше 255 нет, правило не знает.', 'Four times up to three digits. The rule has no idea it stops at 255.']], ['localhost', '127.0.1', '127,0,0,1', '192.168.1.1000', '1.2.3.4.5', '127.0.0.l']],
    [/ha+/, ['h и одна или больше a', 'h and one or more a'], ['ha', 'haaaa', 'haa', 'haaaaaaaa'], ['h', 'Ha', 'ha!', ['hahaha', 'last'], ['haha', 'last']]],
    [/(ha)+/, ['ha, один раз или больше', 'ha, once or more'], ['ha', 'haha', 'hahaha', 'hahahaha'], ['h', 'hah', 'HAHA', 'haaa', 'ha ha']],
    [/[^@]+@[^@]+/, ['что-то, одна @ и снова что-то', 'something, one @, something'], ['cat@home', 'a@b', ['cat @ home', 'not', '[^@] пускает всё, кроме @. Пробел тоже.', '[^@] lets in anything but @. Spaces too.', '[^@]+', [3, 4]], ['!@#', 'not', '[^@] пускает всё, кроме @. Восклицательный знак тоже.', '[^@] lets in anything but @. Even an exclamation mark.', '[^@]+', [0, 1]]], ['cat', '@home', 'cat@', 'a@@b', 'a@b@c']],
    [/-?\d+/, ['целое число, минус по желанию', 'a whole number, maybe a minus'], ['42', '-1', '007', '-0'], ['4.2', '-', '+5', '--1', '1-1', '- 1']],
    [/-?\d+(\.\d+)?/, ['число, дробная часть по желанию', 'a number, decimals optional'], ['3.14', '-7', '42', '0.10'], ['pi', '3,14', '.5', '5.', '1.2.3', '1e5']],
    [/[a-z]+(-[a-z]+)*/, ['маленькие слова через дефис', 'lowercase words joined with hyphens'], ['hot-fix', 'cat-in-prod', 'main', 'a-b-c'], ['Hot-fix', 'fix-2', '-fix', 'fix-', 'hot--fix', 'hot_fix']],
    [/(feat|fix)\/.+/, ['feat или fix, косая черта, что угодно', 'feat or fix, a slash, then anything'], ['fix/login', 'fix/fix', 'feat/cats', ['fix//', 'any', '.+ берёт что угодно, вторая черта тоже сойдёт.', '.+ takes anything. A second slash will do.']], ['main', 'feature/cats', 'fix/', 'Fix/login', 'hotfix/login', 'fix\\login']],
    [/.{3}/, ['три любых знака', 'any three characters'], ['cat', '404', ['^_^', 'any', 'Точка берёт любой знак. Три знака есть, этого хватило.', 'A dot takes any character. There are three, and that’s enough.'], ['...', 'any', 'Точка берёт любой знак, и точку тоже.', 'A dot takes any character, real dots included.'], ['a b', 'any', 'Точка берёт любой знак, и пробел тоже.', 'A dot takes any character, a space included.']], ['ok', 'meow', 'cats', 'cat ']],
    [/"[^"]*"/, ['кавычки, а внутри что угодно без кавычек', 'quotes with no quotes inside'], ['"cat"', '"42"', '"two cats"', ['""', 'empty', 'Звёздочка разрешает и ноль знаков, внутри может быть пусто.', 'The star allows zero characters, so nothing inside is fine.']], ['cat', '"cat', "'cat'", 'cat"', '"a" "b"']],
    [/<.+>/, ['угловые скобки, внутри хоть что-то', 'angle brackets with something inside'], ['<br>', '<cat>', '<3>', ['<b>cat</b>', 'any', '.+ жадный: взял всё до последней скобки.', '.+ is greedy: it took everything up to the last bracket.']], ['br', '<br', '<br> ', '<3', ['<>', 'plus', '.+ просит хотя бы один знак между скобками, а там пусто.', '.+ wants at least one character between the brackets.', '.+', [1, 1]]]],
    [/\[.*\]/, ['настоящие квадратные скобки, внутри что угодно', 'real square brackets, anything inside'], ['[x]', '[42]', ['[]', 'empty', 'Звёздочка разрешает и ноль знаков, внутри может быть пусто.', 'The star allows zero characters, so nothing inside is fine.'], ['[a][b]', 'any', '.* жадный: взял всё до последней скобки.', '.* is greedy: it took everything up to the last bracket.']], ['x', '(x)', '[x', 'x]', '[x] ']],
    [/[A-Z]\w*/, ['большая буква, дальше буквы, цифры и _', 'a capital, then letters, digits or _'], ['Cat', 'HTTP2', 'X', 'Cat_2'], ['cat', 'Big Cat', '2Cats', 'Cat-2', '_Cat']],
    [/[^0-9]+/, ['что угодно без цифр', 'anything with no digits'], ['cat', 'two cats', ['!!!', 'not', '[^0-9] пускает всё, кроме цифр. Буквы никто не требовал.', '[^0-9] lets in anything but digits. Nobody asked for letters.'], ['_', 'not', '[^0-9] пускает всё, кроме цифр. Хватит и одного знака.', '[^0-9] lets in anything but digits. One character is enough.']], ['42', 'cat2', 'mp3', '4ever', '1 cat']],
    [/\d{2}\.\d{2}\.\d{4}/, ['две цифры, две цифры и четыре, через точку', 'two digits, two more, then four, with dots'], ['31.12.2026', '01.01.1970', ['99.99.9999', 'sense', 'Цифр сколько надо, точки на месте. В календарь правило не смотрит.', 'The right number of digits, dots in place. The rule never looks at a calendar.'], ['29.02.2023', 'sense', 'Цифры и точки на месте. Что 2023-й не високосный, правило не знает.', 'Digits and dots in place. The rule doesn’t know 2023 had no leap day.']], ['1.1.2027', '31/12/2026', '31.12.26', '2026.12.31', '31.12.2026 ']],
    [/[\w.]+@\w+\.\w+/, ['буквы, цифры, _ и точки, потом @, слово, точка, слово', 'letters, digits, _ and dots, then @, a word, a dot, a word'], ['cat@home.com', 'me@me.me', 'i.m.cat@mail.ru', ['.@a.b', 'sense', 'Точка в наборе есть, значит, имя из одной точки годится.', 'The dot is in the set, so a name made of one dot is fine.', '[\\w.]+']], ['cat@home', '@mail.ru', 'cat+spam@mail.com', 'cat@mail.co.uk', 'cat-1@mail.ru', 'cat@home,com']],
    [/\d+ ?(ms|s)/, ['число, пробел по желанию, ms или s', 'a number, maybe a space, ms or s'], ['200ms', '30 ms', '5 s', '0s'], ['200', '5 min', '0.5s', '200 MS', '200  ms', 'ms']],
    [/C:\\.+/, ['C:, обратная косая черта, что угодно', 'C:, a backslash, then anything'], ['C:\\temp', 'C:\\WINDOWS', 'C:\\Program Files', ['C:\\\\', 'any', 'Первая черта по правилу, вторую съела точка: ей всё равно.', 'The first backslash is the rule’s, the second went to the dot. It isn’t picky.']], ['D:\\temp', 'C:/temp', 'C:temp', 'c:\\temp', 'C:\\']],
    [/(\d\d:){2}\d\d/, ['две цифры с двоеточием, так два раза, и ещё две цифры', 'two digits and a colon, twice, then two more digits'], ['03:14:15', '23:59:59', '00:00:00', ['99:99:99', 'sense', 'Цифры и двоеточия на месте. Есть ли такое время, правило не спросило.', 'Digits and colons in place. Whether that time exists, the rule never asked.']], ['03:14', '3:14:15', '03-14-15', '03:14:', '03:14:15:16']],
    [/\w+-\d{1,2}/, ['слово, дефис, одна или две цифры', 'a word, a hyphen, one or two digits'], ['cat-1', 'user-10', 'db_main-42', '7-7'], ['cat', '-1', 'cat-100', 'cat_1', 'my-cat-1', 'cat-1a']],
    [/ba(na)+/, ['ba и na, один раз или больше', 'ba, then na once or more'], ['banana', 'bananana', 'bana', 'banananana'], ['ba', 'Banana', 'bananas', 'banan', 'ban']],
    [/[a-z]*\d/, ['маленькие буквы, можно ни одной, и цифра', 'lowercase letters, maybe none, and a digit'], ['cat1', 'mur5', 'a0', '7'], ['cat', 'Cat1', 'cat12', '1cat', 'cat-1', '_1']],
    [/\S+ \S+/, ['два куска без пробелов, между ними один пробел', 'two chunks with one space between them'], ['two cats', 'hello world', 'git push', '!!! ???'], ['cat', ['one two three', 'count', 'Правило берёт два куска, а тут три.', 'The rule takes two chunks. This is three.', null, [7, 13]], ['two  cats', 'here', 'Пробел между кусками один, а тут два подряд.', 'One space between the chunks, and here there are two.'], ' cat', 'cat ']],
    [/(\w+\.)+js/, ['слово с точкой, один раз или больше, потом js', 'a word and a dot, once or more, then js'], ['app.js', 'node.js', 'jquery.min.js', 'a.b.c.js'], ['js', ['app.ts', 'here', 'После последней точки должно стоять js, а стоит ts.', 'After the last dot it wants js, and this is ts.', 'js', [4, 6]], ['app.json', 'end', 'После последней точки должно стоять ровно js, а тут json.', 'After the last dot it wants exactly js, and this is json.', 'js', [6, 8]], '.js', 'app..js', 'my-app.js']],
    [/\*+/, ['настоящие звёздочки, хотя бы одна', 'real asterisks, at least one'], ['*', '***', '**', '*****'], ['cat', 'x*', '*.*', '* *']],
    [/\d{3}-?\d{4}/, ['три цифры, дефис по желанию, четыре цифры', 'three digits, maybe a hyphen, four digits'], ['555-0199', '867-5309', '5550199', '000-0000'], ['555-019', '555 0199', '55-50199', '555--0199', '555-O199']]
  ];

  var HARD = [
    [/.+\.jpg|png/, ['что-то с .jpg на конце или просто png', 'something ending in .jpg, or just png'], ['cat.jpg', '1.jpg', 'a.png.jpg', ['png', 'alt', 'Палка делит всё правило, и голое «png» тоже проходит.', 'The pipe splits the whole rule, so a bare “png” gets in too.']], ['cat.JPG', ['cat.png', 'alt'], ['png.png', 'alt'], ['jpg', 'alt', null, null, null, [0, 0]]]],
    [/[1-31]/, ['один знак: 1, 2 или 3', 'one character: 1, 2 or 3'], ['1', '2', '3'], ['4', '15', '31', '0', '30'], ['num']],
    [/[0-255]/, ['один знак: 0, 1, 2 или 5', 'one character: 0, 1, 2 or 5'], ['0', '1', '5', '2'], ['9', '255', '128', '3', '100'], ['num']],
    [/[+-9]+/, ['любые знаки от + до 9', 'any characters from + to 9'], ['42', '+7', '1,000.50', '12/30', '...'], ['1 000', '1e5', '7*6', '5:5', '(1)']],
    [/<.+?>/, ['угловые скобки, между ними поменьше', 'angle brackets, as little as possible between'], ['<br>', '<3>', ['<b>cat</b>', 'lazy'], ['<i><b>', 'lazy']], ['br>', '<br', '<br> ', ['<>', 'plus', '.+? ленивый, но хотя бы один знак ему нужен.', '.+? is lazy, but it still needs one character.', '.+?', [1, 1]]]],
    [/(.)\1/, ['любой знак дважды', 'any character twice'], ['aa', '00', '77', '!!'], ['ab', 'a', 'aaa', 'Aa', 'a a']],
    [/(.)(.)\2\1/, ['четыре знака, туда и обратно одинаково', 'four characters, the same both ways'], ['abba', 'noon', '1221', 'anna', 'oooo'], ['abab', 'meow', 'noons', '1231', 'Anna']],
    [/(\w+) \1/, ['слово, пробел и то же слово', 'a word, a space, the same word'], ['cat cat', 'bye bye', '42 42', 'ok ok'], ['cat dog', 'catcat', 'cat cats', 'cat Cat', ['cat  cat', 'here', 'Пробелов два, а правило ждёт слово сразу после первого.', 'Two spaces, and the rule wants the word right after the first.', '\\1', [4, 5]]]],
    [/(?!test).+/, ['что угодно, лишь бы не начиналось с test', 'anything that doesn’t start with test'], ['cat', 'tes', ['Test', 'case', 'Запрещено только маленькое test. Большая «T» уже другая буква.', 'Only lowercase test is banned. A capital “T” is a different letter.', '(?!test)', [0, 1]], ['mytest', 'look', '(?!test) смотрит только с начала. test дальше ему не мешает.', '(?!test) only looks from the start. A later test doesn’t bother it.', '(?!test)', [2, 6]]], ['test', 'test1', 'testing', 'test cat'], ['look', '(?!test) запрещает начинать с «test». А он с этого и начал.', '(?!test) means you can’t start with “test”. He did.']],
    [/(?!.*\d).+/, ['что угодно без единой цифры', 'anything without a single digit'], ['cat', 'root', 'two cats', '!!!'], ['cat2', '42', 'mp3', '4ever'], ['look', '(?!.*\\d) заглянул вперёд и нашёл цифру. С цифрами нельзя.', '(?!.*\\d) peeked ahead and found a digit. No digits allowed.']],
    [/(?=.*\d).{8,}/, ['не меньше восьми знаков, и среди них цифра', 'eight characters or more, with a digit among them'], ['passw0rd', 'qwerty123', '12345678', 'cat 2 cat'], [['cat1', 'count', '{8,} просит восемь знаков или больше, а тут четыре.', '{8,} wants eight characters or more. This is four.', '.{8,}'], 'password', ['passwd1', 'count', '{8,} просит восемь знаков или больше, а тут семь.', '{8,} wants eight characters or more. This is seven.', '.{8,}'], 'qwertyuiop'], ['look', '(?=.*\\d) требует цифру где-нибудь впереди, а её нет.', '(?=.*\\d) wants a digit somewhere ahead. There isn’t one.']],
    [/.*\bcat\b.*/, ['отдельное слово cat, где угодно', 'cat as a separate word, anywhere'], ['the cat', 'cat', ['cat-5', 'bound', 'Дефис не входит в слово, поэтому cat здесь отдельное.', 'A hyphen isn’t part of a word, so cat stands alone.', [7, 9], [3, 4]], ['cat.exe', 'bound', 'Точка не входит в слово, поэтому cat здесь отдельное.', 'A dot isn’t part of a word, so cat stands alone.', [7, 9], [3, 4]]], ['dog', 'Cat', ['cats', 'bound', '\\b ждёт край слова, а после cat идёт ещё буква.', '\\b wants the edge of the word, but there’s another letter after cat.', [7, 9], [3, 4]], ['concat', 'bound', '\\b ждёт край слова, а перед cat стоит буква.', '\\b wants the edge of the word, but there’s a letter before cat.', [2, 4], [2, 3]], ['cat_5', 'bound', '\\b ждёт край слова, а подчёркивание для него тоже буква.', '\\b wants the edge of the word, and an underscore counts as a letter.', [7, 9], [3, 4]]]],
    [/[\w-]+\.(com|ru)/, ['буквы, цифры, _ и дефисы, точка, com или ru', 'letters, digits, _ and hyphens, a dot, com or ru'], ['ya.ru', 'x.com', 'dev-cats.com', ['-.com', 'sense', 'Дефис в наборе есть, значит, имя из одного дефиса годится.', 'The hyphen is in the set, so a name made of one hyphen is fine.', '[\\w-]+']], ['cats.org', 'cats.RU', '.ru', 'mail.ya.ru', 'cats.com.ru']],
    [/0|[1-9]\d*/, ['число без нуля впереди', 'a number with no leading zero'], ['42', '7', '0', '100'], ['-1', '1.0', ['007', 'alt', 'Ноль годится, только если он один. Остальные начинаются с 1–9.', 'Zero is fine only on its own. The rest start with 1–9.'], ['00', 'alt', 'Ноль годится, только если он один. Два уже не пройдут.', 'Zero is fine only on its own. Two of them don’t get in.']]],
    [/(\d+,)*\d+/, ['числа через запятую', 'numbers separated by commas'], ['1,2,3', '0,0', '10,20', '42'], ['1;2', ',1', '1,2,', '1,,2', '1, 2']],
    [/([01]\d|2[0-3]):[0-5]\d/, ['время от 00:00 до 23:59', 'a time from 00:00 to 23:59'], ['23:59', '12:30', '19:05', '00:00'], ['23.59', '9:05', '24:00', '23:60', '25:61']],
    [/[a-z]+(_\d+){0,1}/, ['маленькие буквы и, может быть, _ с числом', 'lowercase letters, maybe _ and a number'], ['cat_2', 'root_1', 'cat_007', 'cat'], ['Cat_2', 'cat2', 'cat_', 'cat_x', 'cat_2_3', '_2']],
    [/(a|ab)(c|bcd)/, ['a или ab, потом c или bcd', 'a or ab, then c or bcd'], ['ac', 'abbcd', ['abcd', 'back', 'a из первой скобки, bcd из второй. Другой дороги нет.', 'a from the first group, bcd from the second. There’s no other way.', '(c|bcd)'], ['abc', 'back', 'Правило взяло a и застряло. Вернулось, взяло ab, и c подошла.', 'The rule took a and got stuck. It went back, took ab, and c fit.', '(a|ab)']], ['ab', 'bcd', 'acd', 'abcc', 'abbc']],
    [/\d*/, ['цифры, можно ни одной', 'digits, maybe none at all'], ['42', '1', '007', ['', 'empty']], ['cat', '-1', '4.2', '4 2', [' ', 'tail', 'Это пробел. Для правила такой же знак, как любой другой.', 'That’s a space. To the rule it’s a character like any other.']]],
    [/[^\w\s]+/, ['одни знаки: без букв, цифр, _ и пробелов', 'symbols only: no letters, digits, _ or spaces'], ['!!!', ':)', '#$%', '...'], ['cat!', ':D', ': )', ['^_^', 'word', 'Подчёркивание входит в \\w, а здесь \\w под запретом.', 'The underscore is part of \\w, and \\w is banned here.'], ['_', 'word', 'Подчёркивание входит в \\w, а здесь \\w под запретом.', 'The underscore is part of \\w, and \\w is banned here.']]],
    [/[.*]+/, ['точки и звёздочки, самые обычные', 'dots and asterisks, plain ones'], ['...', '*.*', '.*', '*'], ['cat', '*.txt', '.x.', '. .'], ['esc', 'В квадратных скобках . и * просто знаки, силы у них нет.', 'Inside square brackets . and * are plain characters, no powers.']],
    [/\\d+/, ['обратная косая черта и буквы d', 'a backslash and the letter d'], ['\\d', '\\dd', '\\ddd', '\\dddd'], ['d', '\\D', ['42', 'esc', '\\\\ это просто обратная черта. Дальше буква d, а не цифра.', '\\\\ is a plain backslash. After it comes the letter d, not a digit.'], ['\\42', 'esc', '\\\\ это просто обратная черта. Дальше буква d, а не цифра.', '\\\\ is a plain backslash. After it comes the letter d, not a digit.'], '\\d+']],
    [/\.{2,}/, ['две настоящие точки или больше', 'two real dots or more'], ['..', '....', '...', '.....'], ['ab', '.', '. .', '..!']],
    [/(ab?)+/, ['a, за ней b по желанию, и так сколько угодно', 'a, maybe b after it, over and over'], ['ab', 'aab', 'aaa', 'ababa'], ['b', 'AB', 'ba', 'abb', 'abc']],
    [/(\w+\.)+\w+/, ['слова через точку, хотя бы два', 'words joined with dots, at least two'], ['ya.ru', 'a.b', 'mail.ya.ru', '1.2.3.4'], ['localhost', 'dev-cats.ru', 'a..b', 'a.b.', '.a.b']],
    [/(\d\d)-\d\d-\1/, ['две цифры, ещё две и снова первые, через дефис', 'two digits, two more, then the first two again, with hyphens'], ['12-34-12', '07-42-07', '10-20-10', '00-00-00'], ['12-34-56', '12-34-34', '1-2-1', '12-34-1', '12-34-12-34']],
    [/[a-z-]+/, ['маленькие буквы и дефисы', 'lowercase letters and hyphens'], ['hot-fix', 'a-b', 'main', ['---', 'sense', 'Дефис в конце набора просто дефис. Букв никто не требовал.', 'A hyphen at the end of the set is just a hyphen. Nobody asked for letters.']], ['hot_fix', 'fix2', 'Hot-fix', 'hot fix', '--2']],
    [/"?\w+"?/, ['слово, а кавычки по желанию', 'a word, quotes optional'], ['"cat"', 'cat', ['"cat', 'opt', 'Каждая кавычка необязательна сама по себе. Про пару правило не знает.', 'Each quote is optional on its own. The rule knows nothing about pairs.', [5, 7]], ['cat"', 'opt', 'Каждая кавычка необязательна сама по себе. Про пару правило не знает.', 'Each quote is optional on its own. The rule knows nothing about pairs.', [0, 2]]], ["'cat'", '""', '"two cats"', '""cat""', '"cat-1"']],
    [/(?=.*[A-Z])\w+/, ['слово, где есть большая буква', 'a word with a capital somewhere'], ['Cat', 'README', 'camelCase', 'mP3'], ['cat', 'cat_2', 'big Cat', 'Cat-2', 'CAT!'], ['look', '(?=.*[A-Z]) ищет впереди большую букву и не находит.', '(?=.*[A-Z]) looks ahead for a capital and finds none.']],
    [/\d{3}|\d{5}/, ['три цифры или пять', 'three digits or five'], ['123', '404', '12345', '000'], ['12', '12 45', ['1234', 'alt', 'Или три, или пять. Четыре цифры не подошли ни туда, ни сюда.', 'Three or five. Four digits fit neither side.'], '123456']],
    [/(\S+ ){2,3}\S+/, ['три или четыре куска через пробел', 'three or four chunks with spaces'], ['one two three', 'I am a cat', 'a b c d', 'to be or not'], [['cat', 'count', 'Правило берёт три или четыре куска, а тут один.', 'The rule takes three or four chunks. This is one.', '(\\S+ ){2,3}'], ['one two', 'count', 'Правило берёт три или четыре куска, а тут два.', 'The rule takes three or four chunks. This is two.', '(\\S+ ){2,3}'], ['a b c d e', 'count', 'Правило берёт три или четыре куска, а тут пять.', 'The rule takes three or four chunks. This is five.', '(\\S+ ){2,3}', [7, 9]], ['one  two three', 'here', 'Пробел между кусками один, а тут два подряд.', 'One space between the chunks, and here there are two.']]],
    [/[a-f]{2}|\d{2}/, ['две буквы от a до f или две цифры', 'two letters a to f, or two digits'], ['ff', 'be', '42', 'ad'], ['fg', 'FF', 'fff', ['f4', 'alt'], ['4f', 'alt']]],
    [/\d{1,3}(,\d{3})*/, ['число, тысячи отделены запятыми', 'a number with commas between thousands'], ['1,000', '42', '1,000,000', '0'], ['1.000', '1,00', ',000', '1000', '1,0000', '12,34,567']]
  ];

  /* Последний гость ночи: [выражение, строка, ru, en, ключ урока, кусок правила, место в строке] */
  var LAST = [
    [/friday|deploy/, 'friday deploy', 'Или пятница, или деплой. Вместе нельзя. Правило умнее нас.', 'Friday or deploy, never both. The rule is wiser than we are.', 'alt'],
    [/yes|no/, 'it depends', 'Это сеньор. А правило знает только «да» и «нет».', 'That’s a senior. The rule only knows yes and no.', 'alt'],
    [/works( on my machine)?/, 'works on my machine', 'Скобка необязательна. Для правила «работает» и «работает у меня» одно и то же.', 'The group is optional. To the rule, “works” and “works on my machine” are the same.', 'opt'],
    [/Java.*/, 'JavaScript', '.* съедает любой хвост, и JavaScript прошёл как Java. Рекрутеры делают так же.', '.* takes any ending, so JavaScript got in as Java. Recruiters do the same.', 'any'],
    [/[object Object]/, '[object Object]', 'Скобки берут один знак из набора. А тут пятнадцать, и кто-то забыл JSON.stringify.', 'Brackets mean one character. This is fifteen, and somebody forgot JSON.stringify.', 'one'],
    [/C+/, 'C++', '+ в правиле значит «ещё C». Настоящие плюсы не подошли, им не привыкать.', 'In a rule, + means “more C”. Real pluses don’t fit. They’re used to it.', 'esc', 'C+', [1, 3]],
    [/.{8,}/, 'password', 'Восемь любых знаков есть. Больше правило ни о чём не спросило.', 'Eight characters of any kind. That’s all the rule asked for.', 'sense'],
    [/\d{4}-\d{2}-\d{2}/, '2026-13-45', 'Тринадцатый месяц, сорок пятое число. Правило считает цифры, дни его не волнуют.', 'Month thirteen, day forty-five. The rule counts digits. Days aren’t its job.', 'sense', '\\d{2}-\\d{2}'],
    [/#[0-9a-f]{6}/, '#coffee', 'Буквы «o» в наборе нет. Кофе цветом не считается, а #c0ffee считается.', 'There’s no “o” in the set. Coffee isn’t a color. #c0ffee is.', 'here'],
    [/\d+ days without bugs/, '0 days without bugs', 'Ноль тоже цифра. Правило довольно, тестировщик нет.', 'Zero is a digit too. The rule is happy. QA isn’t.', 'sense'],
    [/to be|not to be/, 'to be or not to be', 'Палка просит выбрать одно. Гамлет опять не выбрал.', 'The pipe wants one or the other. Hamlet still hasn’t picked.', 'alt'],
    [/final(_final)*\.doc/, 'final_final_final.doc', 'Звёздочка разрешает сколько угодно _final. По этому правилу написаны все дипломы.', 'The star allows any number of _final. Every thesis was written by this rule.', 'opt'],
    [/tabs|spaces/, 'tabs and spaces', 'Или то, или другое. Кто смешивает, тому дорога в YAML.', 'One or the other. If you mix them, you belong in YAML.', 'alt'],
    [/vim|emacs/, 'nano', 'Или vim, или emacs. Третью сторону в этой войне не признают.', 'Vim or emacs. This war doesn’t recognize a third side.', 'alt'],
    [/\w+ is dead/, 'php is dead', 'Одно слово и «is dead», всё сошлось. PHP слышит это двадцать лет и работает.', 'One word, then “is dead”. It fits. PHP has heard it for twenty years and still runs.', 'word'],
    [/404|not found/, '404 not found', 'Или номер, или слова. Вместе не найдено.', 'The number or the words. Both together: not found.', 'alt'],
    [/(na){4} batman/, 'nanananana batman', 'Нужно ровно четыре «na», а тут пять. Вышибала считал вслух.', 'It wants exactly four “na”. This is five. The bouncer counted out loud.', 'count', '(na){4}', [8, 10]],
    [/[A-Za-z]+/, "O'Brien", 'Апострофа в наборе нет. Человек есть, а по правилу его не бывает.', 'No apostrophe in the set. The man exists. The rule says he can’t.', 'here'],
    [/rm -rf \/.*/, 'rm -rf / tmp', '.* съел и пробел после косой черты. Этот пробел стоил диска.', '.* ate the space after the slash too. That space cost a whole disk.', 'any'],
    [/TODO.*/, 'TODO: fix in 2014', '.* пускает любое продолжение. Что там после TODO, никто и не читал.', '.* allows any ending. Nobody ever reads what comes after TODO.', 'any'],
    [/git (push|pull|pray)/, 'git pray', 'Одно из трёх, и третье подошло. В документации его нет, но помогает.', 'One of three, and the third one fits. It’s not in the docs, but it helps.', 'alt'],
    [/99 (little )?bugs/, '127 little bugs', 'Правило писали, когда багов было 99. Потом один исправили.', 'The rule was written for 99 bugs. Then somebody fixed one.', 'here'],
    [/a{3,}/, 'AAAAAAAA', 'Кричать можно, но маленькими буквами. Регистр важен.', 'You may scream, but in lowercase. Case matters.', 'case'],
    [/\d+/, 'forty two', 'Ответ верный, но буквами. Правило понимает только цифры.', 'The right answer, in letters. The rule only takes digits.', 'here'],
    [/0x[0-9A-F]+/, '0xDEADBEEF', 'Все буквы не дальше F. Говядина мёртвая, но шестнадцатеричная.', 'No letter past F. The beef is dead, but it’s valid hex.', 'num'],
    [/(un)?stable/, 'unstable', 'Приставка необязательна. Стабильно оно или нет, правилу всё равно.', 'The prefix is optional. Stable or unstable, the rule doesn’t care.', 'opt'],
    [/.*/, '', 'Звёздочка согласна и на пустоту. Имени нет, зато есть доступ в прод.', 'The star is fine with nothing at all. No name, but he has prod access now.', 'empty'],
    [/(\.\.\/)+/, '../../../', 'Три раза ../ и все подошли. Где он теперь, не знает и он сам.', 'Three times ../ and every one fits. Even he doesn’t know where he is now.', 'last'],
    [/[Cc]ats?/, 'chat', 'По-французски это кот. Но правило ждало «a», а увидело «h».', 'That’s French for cat. But the rule wanted an “a” and got an “h”.', 'here'],
    [/\d{2}:\d{2}/, '25:61', 'Две цифры, двоеточие, две цифры. Такого времени нет, но дедлайн есть.', 'Two digits, a colon, two digits. No such time, but it’s the deadline.', 'sense'],
    [/5 min(utes)?/, '5 minutes', 'Хвост в скобках необязателен. Оценка срока тоже.', 'The part in parentheses is optional. So is the estimate.', 'opt'],
    [/\d+ ?(h|d)/, '2 weeks', 'Часы или дни. Недель правило не ждало, менеджер тоже.', 'Hours or days. The rule didn’t expect weeks. Neither did the manager.', 'here', '(h|d)'],
    [/(?!rm).*/, 'sudo rm -rf /', 'Запрещено только начинать с rm. Вот он и начал с sudo.', 'It just can’t start with rm. So it starts with sudo.', 'look'],
    [/.+\.jpg.*/, 'kitty.jpg.exe', '.* на конце пускает любой хвост. Этот хвост .exe.', '.* at the end lets in any tail. This tail is .exe.', 'any'],
    [/[gj]if/, 'jif', 'В наборе обе буквы. Спор о произношении закрыт.', 'Both letters are in the set. The pronunciation debate is over.', 'one'],
    [/(eat|sleep|code)+/, 'codecodecode', '+ разрешает повторы. Есть и спать правило не заставляет.', '+ allows repeats. Nothing here says you have to eat or sleep.', 'last'],
    [/\d+ years of \w+/, '10+ years of Swift', 'После цифр правило ждёт пробел, а стоит плюс. Вакансию писал не программист.', 'The rule wants a space after the digits, not a plus. HR wrote this one.', 'here'],
    [/(no )?problem/, 'no no no problem', '? разрешает «no» один раз. Трижды его говорят, когда проблема есть.', '? allows “no” once. Three times means there is a problem.', 'opt', '(no )?', [3, 6]],
    [/[01]+/, '1010020101', 'Единицы, нули и двойка. Бендеру такое снилось.', 'Ones, zeros and a two. Bender had this nightmare.', 'here'],
    [/\d+\.\d+/, '0.30000000000000004', 'Цифры, точка, цифры. Это 0.1 + 0.2, и правило ему верит.', 'Digits, a dot, digits. That’s 0.1 + 0.2, and the rule believes it.', 'sense'],
    [/<\/?(marquee|blink)>/, '<blink>', 'Косая черта необязательна, тег в списке. Какой сейчас год, правило не спросило.', 'The slash is optional and the tag is on the list. The rule never asked what year it is.', 'opt'],
    [/IE([5-9]|1[01])/, 'IE6', '6 стоит между 5 и 9. Пускаем: банк ещё не обновился.', '6 is between 5 and 9. Let him in, the bank hasn’t upgraded yet.', 'num'],
    [/[^a-z]+/, 'PLEASE HELP', 'Ни одной маленькой буквы, а большие и пробел можно. Это тикет от клиента.', 'Not one lowercase letter. Capitals and spaces are fine. It’s a client ticket.', 'not'],
    [/2\+2=[45]/, '2+2=5', 'И 4, и 5 есть в наборе. При достаточно больших двойках всё верно.', 'Both 4 and 5 are in the set. It’s true for large values of 2.', 'sense'],
    [/\w{1,8}\.\w{1,3}/, 'PROGRA~1.EXE', 'Восемь и три, как велел DOS, но тильды в \\w нет. Program Files обиделись.', 'Eight and three, as DOS intended, but ~ isn’t in \\w. Sorry, Program Files.', 'word', '\\w{1,8}'],
    [/readme(\.md)?/, 'README', 'Регистр важен. Впрочем, маленькими его тоже никто не читал.', 'Case matters. Not that anyone read it in lowercase.', 'case'],
    [/(ctrl|cmd)\+[cv]/, 'ctrl+c', 'Ctrl или cmd, плюс, c или v. Вся профессия в одной строке.', 'Ctrl or cmd, a plus, c or v. The whole job in one line.', 'esc'],
    [/:q!?/, ':q!!!', 'Один восклицательный можно, три нельзя. Из Vim он не вышел.', 'One exclamation mark is allowed, three aren’t. He’s still in Vim.', 'opt', '!?', [3, 5]],
    [/\d{3,4}px/, '1px', 'Нужны три или четыре цифры. А дизайнер просил сдвинуть на один пиксель.', 'It takes three or four digits. The designer only wanted one pixel.', 'count', '\\d{3,4}'],
    [/!important( !important)*/, '!important !important', 'Звёздочка разрешает повторы. Этот CSS писали двое и не разговаривали.', 'The star allows repeats. Two people wrote this CSS, and they don’t talk.', 'opt'],
    [/(if|else)+/, 'ifelseifelseif', '+ повторяет скобку сколько угодно. Так выглядел искусственный интеллект в 2015-м.', '+ repeats the group forever. This is what AI looked like in 2015.', 'last'],
    [/[a-z\d]{8,}/, 'correct horse', 'Пробела в наборе нет. Самый надёжный пароль остался на улице.', 'No space in the set. The strongest password in the world stays outside.', 'here'],
    [/[A-Z][a-z]+.*/, "Robert'); DROP TABLE", 'Имя с большой буквы, а дальше .* пускает что угодно. Школа осталась без учеников.', 'A capitalized name, then .* takes anything. The school just lost its students.', 'any'],
    [/(\w+) the \1/, 'fix the fix', '\\1 требует то же слово ещё раз. Обычный вторник.', '\\1 wants the same word again. A regular Tuesday.', 'ref'],
    [/true|false/, 'null', 'Или true, или false. Третье значение булева поля пришло из базы.', 'True or false. A boolean’s third value came from the database.', 'alt'],
    [/-?\d+/, 'NaN', 'Not a Number, и правило согласно. typeof ещё поспорит.', 'Not a Number, and the rule agrees. typeof would argue.', 'here'],
    [/(LGTM ?)+/, 'LGTM LGTM LGTM', 'Повторять можно сколько угодно. Читать код правило не просит.', 'You can repeat it forever. Nothing here asks you to read the code.', 'last'],
    [/[1-9]\d* tests/, '0 tests', 'Первая цифра от 1 до 9. Ноль тестов не считается, хотя все зелёные.', 'The first digit is 1 to 9. Zero tests don’t count, even if they’re all green.', 'here'],
    [/(?=.*\d)(?=.*[A-Z]).{8,}/, 'Password1', 'Цифра есть, большая буква есть, знаков девять. Самый надёжный пароль бухгалтерии.', 'A digit, a capital, nine characters. Accounting’s strongest password.', 'look'],
    [/19\d\d/, '1970', '19 и ещё две цифры. Он уверен, что сейчас полночь, первое января.', '19 and two more digits. He’s sure it’s midnight, January 1st.', 'sense'],
    [/git commit -m ".*"/, 'git commit -m ""', 'Звёздочка согласна и на пустые кавычки. История проекта тоже.', 'The star is fine with empty quotes. So is the project history.', 'empty'],
    [/\.{3}/, '...', 'Три настоящие точки. Так тимлид отвечает в чате.', 'Three real dots. That’s how your lead answers in chat.', 'esc'],
    [/(meow ?){3}/, 'meow meow meow', 'Ровно три раза. Перевод с кошачьего: «покорми».', 'Exactly three times. In cat, that means dinner.', 'count'],
    [/https?:.+/, 'file:///C:/index.html', 'Нужен http, а это диск C у коллеги. Он уверен, что сайт уже работает.', 'It has to be http. This is a colleague’s C: drive, and he says the site is live.', 'here'],
    [/localhost:\d{4}/, 'localhost:3000', 'Четыре цифры порта на месте. Эту ссылку уже отправили клиенту.', 'Four digits for the port, all good. The client already has this link.', 'sense'],
    [/\[x\] .+/, '[ ] write docs', 'В скобках ждали x, а там пробел. Документацию опять не написали.', 'The brackets need an x, and there’s a space. The docs still aren’t written.', 'esc'],
    [/0\.\d+\.\d+/, '0.99.99', 'Ноль, число, число. Следующей должна быть 1.0, и её все боятся.', 'Zero, a number, a number. 1.0 is one release away, and everyone’s scared.', 'sense'],
    [/DELETE FROM \w+;/, 'DELETE FROM users;', 'Таблица есть, точка с запятой есть. Про WHERE правило не спросило.', 'There’s a table and a semicolon. The rule never asked about WHERE.', 'sense'],
    [/\/\/ .*/, "// I'm sorry", 'Две косые черты, пробел и что угодно. Извинения приняты.', 'Two slashes, a space, then anything. Apology accepted.', 'any'],
    [/\d{10}/, '2147483647', 'Десять цифр, всё верно. Прибавлять единицу не советуем.', 'Ten digits, all good. Just don’t add one.', 'sense'],
    [/[A-Z_]+/, 'DO_NOT_USE', 'Большие буквы и подчёркивания. Используется в сорока местах.', 'Capitals and underscores. It’s used in forty places.', 'sense'],
    [/if \(.+\)/, 'if (true == true)', 'Скобки настоящие, внутри что угодно. Кто-то не доверяет этой вселенной.', 'Real parentheses, anything inside. Somebody doesn’t trust this universe.', 'esc'],
    [/Hello, \w+!/, 'Hello, undefined!', '\\w+ принял undefined за имя. Рассылка ушла всем.', '\\w+ took undefined for a name. The email went out to everyone.', 'sense'],
    [/(Ctrl\+Z ?)+/, 'Ctrl+Z Ctrl+Z Ctrl+Z', '+ за скобкой разрешает повторы. Он ищет место, где всё ещё работало.', '+ after the group allows repeats. He’s looking for where it still worked.', 'last'],
    [/coffee{2,}/, 'coffeecoffee', '{2,} повторяет только последнюю «e». Двойной кофе так не заказать.', '{2,} repeats only the last “e”. That’s not how you order a double.', 'last'],
    [/(blah ?){3,}/, 'blah blah blah', 'Три раза или больше. Это был созвон.', 'Three times or more. That was the meeting.', 'count'],
    [/[qwerty123]+/, 'qwerty123', 'Каждый знак есть в наборе. Пароль угадан с первой попытки.', 'Every character is in the set. Password guessed on the first try.', 'one'],
    [/(Mr|Mrs|Dr)\. \w+/, 'Dr. Who', 'Dr, точка, пробел, слово. Кто? Вот именно.', 'Dr, a dot, a space, a word. Who? Exactly.', 'esc'],
    [/R2-D2|C-3PO/, 'BB-8', 'Или R2-D2, или C-3PO. Это не тот дроид, которого мы ищем.', 'R2-D2 or C-3PO. This isn’t the droid we’re looking for.', 'alt'],
    [/(?!balrog).+/, 'balrog', 'Ты не пройдёшь. (?!balrog) значит именно это.', 'You shall not pass. That’s exactly what (?!balrog) means.', 'look'],
    [/friend|mellon/, 'mellon', 'Скажи «друг» и входи. По-эльфийски тоже можно.', 'Speak friend and enter. Elvish is on the list too.', 'alt'],
    [/(open )?sesame/, 'open sesame', 'Без open тоже можно, но с ним вежливее. Дверь открыта.', 'open is optional, but it’s polite. The door is open.', 'opt'],
    [/(hello )?world/, 'hello world', 'Слово в скобках необязательно. Но с него начинали все.', 'The word in parentheses is optional. It’s also where we all started.', 'opt'],
    [/42/, '6*9', 'У Дугласа Адамса это 42. А правило ждёт сами цифры, 4 и 2.', 'Douglas Adams says it’s 42. The rule wants the actual 4 and 2.', 'here'],
    [/[\w ]+\?/, 'are you still there?', 'Слова, пробелы и вопрос на конце. Турель впустили.', 'Words, spaces and a question mark. The turret is in.', 'esc'],
    [/sudo .+/, 'sudo make coffee', 'sudo, пробел и что угодно. Кофе не сварился, но права были.', 'sudo, a space, then anything. No coffee, but he had the rights.', 'any'],
    [/(new_?)+/, 'new_new_new', 'Подчёркивание по желанию, повторы разрешены. Старый класс всё ещё в проде.', 'The underscore is optional and repeats are fine. The old class is still in prod.', 'last']
  ];

  /* Одна мысль на память */
  var KEEP = {
    dot: ['Точка в правиле берёт любой знак. Нужна настоящая, пиши \\.', 'A dot in a rule means any character. For a real one, write \\.'],
    'case': ['Регистр важен. [a-z] больших букв не видит.', 'Case matters. [a-z] can’t see capitals.'],
    tail: ['Пробел с краю тоже знак. Сначала trim, потом проверка.', 'A space at the edge is a character too. Trim first, then check.'],
    end: ['Сойтись должна вся строка, до последнего знака.', 'The whole string has to match, down to the last character.'],
    more: ['Одного знака не хватило, и строка не подошла. «Почти» тут не считается.', 'One character short is still a miss. A rule doesn’t do “almost”.'],
    opt: ['?, * и {0,1} согласны на ноль раз. Если кусок нужен, ставь +.', '?, * and {0,1} are fine with zero. If you need the piece, use +.'],
    plus: ['+ просит хотя бы один раз. Ноль его не устроит.', '+ wants at least one. Zero won’t do.'],
    last: ['+ и {} повторяют только то, что прямо перед ними. Чтобы повторялось слово, возьми его в скобки.', '+ and {} repeat only what’s right before them. To repeat a word, put it in parentheses.'],
    alt: ['Палка | делит всё правило, пока её не остановят скобки.', 'A pipe | splits the whole rule until parentheses stop it.'],
    one: ['Квадратные скобки берут один знак, сколько бы в них ни написали.', 'Square brackets are one character, however much you put in them.'],
    num: ['Диапазон в скобках идёт по знакам. [1-31] берёт 1, 2 и 3, до тридцати одного не дойдёт.', 'A range in brackets goes by characters. [1-31] is 1, 2 and 3. It never gets to 31.'],
    az: ['[A-z] кроме букв пускает [ \\ ] ^ _ и `. Пиши [A-Za-z].', '[A-z] also lets in [ \\ ] ^ _ and `. Write [A-Za-z].'],
    rng: ['Дефис посередине набора значит «от и до». Нужен просто дефис, ставь его последним.', 'A hyphen in the middle of a set means a range. For a plain one, put it last.'],
    word: ['\\w берёт буквы, цифры и подчёркивание. Дефиса, точки и апострофа там нет.', '\\w is letters, digits and the underscore. No hyphens, dots or apostrophes.'],
    any: ['.* и .+ берут всё подряд, пробелы тоже. Проси точнее.', '.* and .+ take everything, spaces included. Ask for something narrower.'],
    lazy: ['Ленивый +? длинное не запрещает. Он только начинает с короткого.', 'A lazy +? doesn’t forbid long matches. It just starts short.'],
    ref: ['\\1 требует ровно то, что поймала скобка, буква в букву.', '\\1 wants exactly what the group caught, letter for letter.'],
    look: ['(?=…) и (?!…) только заглядывают вперёд и ничего не съедают.', '(?=…) and (?!…) only peek ahead. They don’t consume anything.'],
    esc: ['Обратная черта или набор снимают со знака силу: \\+ и [+] ищут обычный плюс.', 'A backslash or a set takes the power away: \\+ and [+] are just a plus.'],
    sense: ['Правило видит только форму. Смысл проверяй кодом.', 'A rule only sees the shape. Check the meaning in code.'],
    count: ['{3}: ровно три. {3,}: три или больше.', '{3} is exactly three, {3,} is three or more.'],
    not: ['[^…] пускает всё, чего нет в списке. Пробелы и знаки тоже.', '[^…] lets in everything that isn’t on the list. Spaces and symbols too.'],
    bound: ['\\b стоит на краю слова, а цифры и _ для него тоже буквы.', '\\b sits at the edge of a word, and digits and _ count as letters.'],
    empty: ['Звёздочка согласна и на пустоту. Нужен хоть один знак, ставь +.', 'The star is fine with nothing at all. If you need at least one, use +.'],
    back: ['Не сошлось одним путём, правило вернётся и попробует другой.', 'When one path fails, the rule backs up and tries another.'],
    here: ['Правило читает слева направо. Один чужой знак, и дальше можно не смотреть.', 'A rule reads left to right. One wrong character and it’s over.']
  };

  /* что говорит гость */
  var TALK = [
    ['Меня вчера пускали.', 'They let me in yesterday.'], ['У меня локально пускало.', 'It let me in locally.'], ['Я на минуту, только логи посмотреть.', 'Just a minute, I only need the logs.'], ['Я с тимлидом.', 'I’m with the team lead.'],
    ['Там внутри мой процесс.', 'My process is in there.'], ['Я хотфикс. Меня ждут.', 'I’m a hotfix. They’re waiting for me.'], ['Спроси у Серёги, он знает.', 'Ask Dave, he knows.'], ['На стейдже такой же вышибала, и ничего.', 'Staging has the same bouncer, and he likes me.'],
    ['Я должен быть в кэше.', 'I should be in the cache.'], ['Это очередь или Кафка?', 'Is this a line or Kafka?'], ['Пусти, а то тикет заведу.', 'Let me in or I’ll open a ticket.'], ['Я быстрый. O(1).', 'I’m quick. O(1).'],
    ['Мне только спросить.', 'I just have a question.'], ['Я тут занимал.', 'Someone was saving my spot.'], ['Посмотри в списке, я там был.', 'Check the list, I was on it.'], ['Пароль? Какой пароль?', 'Password? What password?'],
    ['Я не бот. Могу светофоры показать.', 'I’m not a bot. I can point at traffic lights.'], ['Я новенький, мне сказали сразу в прод.', 'I’m new. They told me to go straight to prod.'], ['Я без очереди, я асинхронный.', 'I don’t do lines. I’m async.'], ['Открой, замёрз.', 'Open up, it’s cold.'],
    ['Меня нет в документации, но я работаю.', 'I’m not in the docs, but I work.'], ['Я с прошлого спринта стою.', 'I’ve been here since last sprint.'], ['Я просто кружку забрать.', 'I’m just picking up my mug.'], ['Не узнал? Это я, легаси.', 'Don’t you know me? I’m legacy.'],
    ['Сертификат? Был где-то.', 'Certificate? I had it somewhere.'], ['Я откатиться пришёл.', 'I’m here to roll back.'], ['Меня в пятницу звали.', 'I was invited on Friday.'], ['Я от мониторинга, у вас там тихо.', 'I’m from monitoring. It’s too quiet in there.']
  ];
  var LATE = [['Три четырнадцать. Меня разбудил мониторинг.', 'It’s 3:14. The alerts woke me up.'], ['Я последний. Там ещё открыто?', 'I’m the last one. Are you still open?'], ['За мной никого. Решай быстрее.', 'Nobody behind me. Take your time.']];
  /* пустил чужого, развернул своего */
  var CRASH = [
    ['Он уронил кэш.', 'He knocked over the cache.'], ['Он выдернул базу из розетки.', 'He unplugged the database.'], ['Он лёг на балансировщик.', 'He lay down on the load balancer.'], ['Он опрокинул очередь.', 'He tipped over the queue.'], ['Он перегрыз сеть.', 'He chewed through the network.'],
    ['Он уснул на сервере оплаты.', 'He fell asleep on the payment server.'], ['Он нажал «удалить всё».', 'He pressed “delete all”.'], ['Он пролил чай на DNS.', 'He spilled tea on DNS.'], ['Он разбудил дежурного.', 'He woke up the on-call.'], ['Он сел на Enter.', 'He sat on Enter.']
  ];
  var HURT = [
    ['Свой. Пока спорил, у него истёк токен.', 'He was fine. His token expired while he argued.'], ['Свой. Получил 403 и пишет жалобу.', 'He was fine. He got a 403 and a grudge.'], ['Свой. Сидит на бордюре, сбрасывает пароль.', 'He was fine. Now he’s resetting his password.'],
    ['Свой. Теперь у тебя тикет «не пускают».', 'He was fine. You have a new ticket: “can’t get in”.'], ['Свой. Обиделся и сел на бордюр.', 'He was fine. Now he’s sulking on the curb.']
  ];
  var SHIFTS = [['23:00', '11 PM'], ['00:30', '12:30 AM'], ['02:00', '2 AM'], ['03:14', '3:14 AM']];
  var COATS = ['ginger', 'tabby', 'black', 'tux', 'white', 'siam'], EYES = ['wide', 'half', 'open', 'big', 'happy', 'squint'], WEAR = ['', '', '', 'phones', 'bow', 'glasses', 'scarf', 'bell'];

  /* ---------- разбор выражения в дерево, у каждого узла место в исходнике ---------- */
  function parse(src) {
    var i = 0, n = 0;
    function alt() { var f = i, a = [seq()]; while (src[i] === '|') { i++; a.push(seq()); } return a.length > 1 ? { t: 'alt', a: a, f: f, e: i } : a[0]; }
    function seq() { var f = i, a = []; while (i < src.length && src[i] !== '|' && src[i] !== ')') a.push(rep(atom())); return { t: 'seq', a: a, f: f, e: i }; }
    function rep(x) {
      var m = /^(?:([*+?])|\{(\d+)(,(\d*))?\})(\?)?/.exec(src.slice(i)); if (!m) return x;
      var lo = m[1] ? +(m[1] === '+') : +m[2], hi = m[1] ? m[1] === '?' ? 1 : Infinity : !m[3] ? lo : m[4] ? +m[4] : Infinity, q = i;
      i += m[0].length; return { t: 'rep', x: x, lo: lo, hi: hi, lazy: !!m[5], q: q, f: x.f, e: i };
    }
    function leaf(t, f, c) { return { t: t, f: f, e: i, c: c, s: src.slice(f, i), re: new RegExp('^' + src.slice(f, i) + '$') }; }
    function atom() {
      var f = i, c = src[i++], k, b, l;
      if (c === '(') {
        l = /^\?[=!]/.exec(src.slice(i)); if (l) i += 2; else k = ++n;
        b = alt(); i++; return l ? { t: 'look', no: l[0] === '?!', x: b, f: f, e: i } : { t: 'grp', n: k, x: b, f: f, e: i };
      }
      if (c === '[') { while (src[i] !== ']') i += src[i] === '\\' ? 2 : 1; i++; return leaf('set', f); }
      if (c === '.') return leaf('any', f);
      if (c !== '\\') return { t: 'lit', c: c, f: f, e: i, s: c };
      c = src[i++];
      if (/\d/.test(c)) return { t: 'ref', n: +c, f: f, e: i, s: src.slice(f, i) };
      return c === 'b' ? { t: 'edge', f: f, e: i, s: '\\b' } : /[dws]/i.test(c) ? leaf('set', f) : { t: 'lit', c: c, f: f, e: i, s: src.slice(f, i) };
    }
    return alt();
  }

  function hits(x, c) { return x.t === 'lit' ? x.c === c : x.re.test(c); }
  /* Прогон с возвратами, как в настоящем движке. path: [узел, откуда, докуда].
     Если не сошлось, best — место, до которого правило дошло увереннее всего, и чего оно там ждало. */
  function run(tree, s, fold) {
    var path = [], caps = {}, best = null, deaf = 0, END = { t: 'end' }, steps = 0, looks = [];
    function fits(x, c) { return c != null && (hits(x, c) || !!fold && (hits(x, c.toLowerCase()) || hits(x, c.toUpperCase()))); }
    function same(a, b) { return a === b || !!fold && a.toLowerCase() === b.toLowerCase(); }
    function miss(x, i, to) {
      if (deaf) return false;
      var w = path.reduce(function (n, p) { return n + (p[0].t === 'any' ? 0 : p[2] - p[1]); }, 0);
      if (!best || w > best.w || w === best.w && i > best.i) best = { w: w, i: i, to: to, x: [x], path: path.slice() };
      else if (w === best.w && i === best.i && best.x.indexOf(x) < 0) best.x.push(x);
      return false;
    }
    function eat(x, i, j, k) { path.push([x, i, j]); if (k(j)) return true; path.pop(); return false; }
    function m(x, i, k) {
      if (++steps > 40000) throw new Error('слишком долго');
      var o, a, b, e;
      switch (x.t) {
        case 'seq': return (function next(n, i) { return n === x.a.length ? k(i) : m(x.a[n], i, function (j) { return next(n + 1, j); }); })(0, i);
        case 'alt': return x.a.some(function (b) { return m(b, i, k); });
        case 'grp': return m(x.x, i, function (j) { o = caps[x.n]; caps[x.n] = [i, j]; if (k(j)) return true; caps[x.n] = o; return false; });
        case 'rep': return loop(x, 0, i, k);
        case 'look': a = path.length; deaf++; b = m(x.x, i, function (j) { e = j; return true; }); path.length = a; deaf--; if (b && !x.no) looks.push([x, i, e]); return b === !x.no ? k(i) : miss(x, i, x.no ? e : s.length);
        case 'edge': a = i > 0 && /\w/.test(s[i - 1]); b = i < s.length && /\w/.test(s[i]); return a !== b ? k(i) : miss(x, i);
        case 'ref': o = caps[x.n] ? s.slice(caps[x.n][0], caps[x.n][1]) : ''; return same(s.substr(i, o.length), o) ? eat(x, i, i + o.length, k) : miss(x, i, Math.min(s.length, i + o.length));
        default: return fits(x, s[i]) ? eat(x, i, i + 1, k) : miss(x, i);
      }
    }
    function loop(x, n, i, k) {
      function more() { return n < x.hi && m(x.x, i, function (j) { return j > i && loop(x, n + 1, j, k); }); }
      function stop() { return n >= x.lo && (n ? k(i) : eat(x, i, i, k)); }
      return x.lazy ? stop() || more() : more() || stop();
    }
    var ok = m(tree, 0, function (j) { return j === s.length || miss(END, j); });
    return { ok: ok, path: ok ? path : best.path, best: ok ? null : best, looks: looks };
  }

  /* ---------- слова ---------- */
  var SIGN = { ' ': ['пробел', 'пробел', 'a space'], '.': ['точка', 'точку', 'a dot'], '-': ['дефис', 'дефис', 'a hyphen'], '_': ['подчёркивание', 'подчёркивание', 'an underscore'], ',': ['запятая', 'запятую', 'a comma'], ':': ['двоеточие', 'двоеточие', 'a colon'], '/': ['косая черта', 'косую черту', 'a slash'], '\\': ['обратная косая черта', 'обратную косую черту', 'a backslash'], '"': ['кавычка', 'кавычку', 'a quote'], "'": ['апостроф', 'апостроф', 'an apostrophe'], '!': ['восклицательный знак', 'восклицательный знак', 'an exclamation mark'],
    '*': ['звёздочка', 'звёздочку', 'an asterisk'], '+': ['плюс', 'плюс', 'a plus'], '%': ['знак процента', 'знак процента', 'a percent sign'], '$': ['знак доллара', 'знак доллара', 'a dollar sign'], ';': ['точка с запятой', 'точку с запятой', 'a semicolon'], '#': ['решётка', 'решётку', 'a hash'] };
  var SETS = {
    '\\d': ['цифра', 'цифру', 'a digit'], '[a-z]': ['маленькая буква', 'маленькую букву', 'a lowercase letter'], '[A-Z]': ['большая буква', 'большую букву', 'a capital letter'], '[A-Za-z]': ['буква', 'букву', 'a letter'], '\\w': ['буква, цифра или _', 'букву, цифру или _', 'a letter, a digit or _'], '\\s': ['пробел', 'пробел', 'a space'],
    '[0-9a-f]': ['цифра или маленькая буква от a до f', 'цифру или маленькую букву от a до f', 'a digit or a lowercase letter from a to f'], '[0-9A-F]': ['цифра или большая буква от A до F', 'цифру или большую букву от A до F', 'a digit or a capital letter from A to F'], '[a-f]': ['маленькая буква от a до f', 'маленькую букву от a до f', 'a lowercase letter from a to f'], '[A-Z_]': ['большая буква или _', 'большую букву или _', 'a capital letter or _'], '[a-z\\d]': ['маленькая буква или цифра', 'маленькую букву или цифру', 'a lowercase letter or a digit'],
    '[A-z]': ['знак от A до z', 'знак от A до z', 'a character from A to z'], '[+-9]': ['знак от + до 9', 'знак от + до 9', 'a character from + to 9'], '[a-z-]': ['маленькая буква или дефис', 'маленькую букву или дефис', 'a lowercase letter or a hyphen'], '[\\w.]': ['буква, цифра, _ или точка', 'букву, цифру, _ или точку', 'a letter, a digit, _ or a dot'], '[\\w-]': ['буква, цифра, _ или дефис', 'букву, цифру, _ или дефис', 'a letter, a digit, _ or a hyphen'], '[\\w ]': ['буква, цифра, _ или пробел', 'букву, цифру, _ или пробел', 'a letter, a digit, _ or a space'], '[.*]': ['точка или звёздочка', 'точку или звёздочку', 'a dot or an asterisk']
  };
  /* наборы «всё, кроме» */
  var NEG = { '\\S': ['пробела', 'a space'], '[^0-9]': ['цифр', 'digits'], '[^a-z]': ['маленьких букв', 'lowercase letters'], '[^\\w\\s]': ['букв, цифр, _ и пробелов', 'letters, digits, _ and spaces'], '[^@]': ['@', '@'], '[^"]': ['кавычки', 'a quote'] };
  /* c: 0 кто, 1 кого, 2 по-английски */
  function chr(ch, c) { return SIGN[ch] ? SIGN[ch][c] : /\d/.test(ch) ? ['цифра ', 'цифру ', 'the digit '][c] + ch : /[a-z]/i.test(ch) ? ['буква «', 'букву «', 'the letter “'][c] + ch + (c < 2 ? '»' : '”') : (c < 2 ? 'знак «' + ch + '»' : '“' + ch + '”'); }
  function nm(x, c) {
    var m, q = c < 2 ? ['«', '»', ' или '] : ['“', '”', ' or '];
    if (x.t === 'end') return c < 2 ? 'конец строки' : 'the end';
    if (x.t === 'any') return ['любой знак', 'любой знак', 'any character'][c];
    if (x.t === 'lit') return chr(x.c, c);
    if (x.t === 'edge') return c < 2 ? 'край слова' : 'the edge of a word';
    if (SETS[x.s]) return SETS[x.s][c];
    if (NEG[x.s]) return c < 2 ? 'что угодно, кроме ' + NEG[x.s][0] : 'anything but ' + NEG[x.s][1];
    if ((m = /^\[(\d)-(\d)\]$/.exec(x.s))) return ['цифра от ', 'цифру от ', 'a digit from '][c] + m[1] + (c < 2 ? ' до ' : ' to ') + m[2];
    if ((m = /^\[(\w)(\w)\]$/.exec(x.s))) return q[0] + m[1] + q[1] + q[2] + q[0] + m[2] + q[1];
    return (c < 2 ? 'знак из набора ' : 'one character from the set ') + x.s;
  }
  function join(a, c) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + (c < 2 ? ' или ' : ' or ') + a[a.length - 1]; }
  /* «букву «m» или «d»», «цифру 0, 1 или 2», «букву, цифру, _ или точку» */
  function names(xs, c) {
    var one = [], a = [], q = c < 2 ? ['«', '»'] : ['“', '”'], add = function (w) { if (a.indexOf(w) < 0) a.push(w); };
    xs = xs.filter(function (x) { return x.t !== 'lit' || !xs.some(function (y) { return y.t === 'set' && y.re.test(x.c); }); });
    xs.forEach(function (x) { var m = /^\[(\w)(\w)\]$/.exec(x.s || ''); if (m) one.push(m[1], m[2]); else if (x.t === 'lit' && /[a-z\d]/i.test(x.c)) one.push(x.c); else { m = nm(x, c); if (NEG[x.s]) add(m); else m.split(/, | или | or /).forEach(add); } });
    one = one.filter(function (x, i) { return one.indexOf(x) === i; });
    ['[a-z]', '\\d'].forEach(function (r, i) { var l = one.filter(function (x) { return new RegExp('^' + r + '$', 'i').test(x); }); if (l.length) a.unshift((i ? ['цифра ', 'цифру ', l.length > 1 ? '' : 'the digit '] : ['буква ', 'букву ', l.length > 1 ? '' : 'the letter '])[c] + join(l.map(function (x) { return i ? x : q[0] + x + q[1]; }), c)); });
    if (one[0] === '0' && xs.some(function (x) { return x.s === '[1-9]'; })) a = [SETS['\\d'][c]];
    return join(a, c);
  }
  function times(x, la) {
    var a = x.lo, b = x.hi, r = function (n) { return la ? n === 1 ? 'once' : n + ' times' : n + (n % 10 > 1 && n % 10 < 5 && (n < 12 || n > 14) ? ' раза' : ' раз'); };
    return (b === 1 ? a ? la ? 'once' : 'один раз' : la ? 'once or not at all' : 'один раз или ни разу'
      : b === Infinity ? a > 1 ? r(a) + (la ? ' or more' : ' или больше') : a ? la ? 'once or more' : 'один раз или больше' : la ? 'any number of times, even zero' : 'сколько угодно раз, можно ни разу'
      : a === b ? (la ? 'exactly ' : 'ровно ') + r(a) : b - a === 1 ? a + (la ? ' or ' : ' или ') + r(b) : la ? a + ' to ' + b + ' times' : 'от ' + a + ' до ' + b + ' раз') + (x.lazy ? la ? ', as few as possible' : ', но поменьше' : '');
  }

  /* «ровно 4 цифры», «от 2 до 4 знаков»: счётчик вместе с тем, что он считает */
  function amount(y, la) {
    var x = y.x, a = y.lo, b = y.hi, u = x.s === '\\d' ? ['цифра', 'цифры', 'цифр', 'digits'] : x.c === '.' ? ['точка', 'точки', 'точек', 'dots'] : x.t === 'lit' ? ['буква', 'буквы', 'букв', 'letters'] : /^\[(A-Z|a-z|a-f)\]$/.test(x.s) ? ['буква', 'буквы', 'букв', 'letters'] : ['знак', 'знака', 'знаков', 'characters'];
    function n(k) { return k + ' ' + (la ? u[3] : u[k % 10 === 1 && k !== 11 ? 0 : k % 10 > 1 && k % 10 < 5 && (k < 12 || k > 14) ? 1 : 2]); }
    return { one: la ? 'one more' : u[0] === 'знак' ? 'ещё один' : 'ещё одна', t: b === Infinity ? n(a) + (la ? ' or more' : ' или больше') : a === b ? (la ? 'exactly ' : 'ровно ') + n(a) : b - a === 1 ? a + (la ? ' or ' : ' или ') + n(b) : la ? a + ' to ' + n(b) : 'от ' + a + ' до ' + b + ' ' + u[2] };
  }

  /* Какой кусок правила отвечает за каждый знак жетона: для подсказок под пальцем */
  function own(tree, src) {
    var map = [];
    function fill(x) { for (var i = x.f; i < x.e; i++) map[i] = x; }
    (function walk(x) {
      if (x.t === 'seq') {
        for (var i = 0; i < x.a.length; i++) {
          var j = i; while (j < x.a.length && x.a[j].t === 'lit') j++;
          if (j - i > 1) { fill({ t: 'run', f: x.a[i].f, e: x.a[j - 1].e, c: x.a.slice(i, j).map(function (l) { return l.c; }).join('') }); i = j - 1; } else walk(x.a[i]);
        }
      } else { fill(x); if (x.t === 'alt') x.a.forEach(walk); else if (x.t === 'rep') { if (x.x.t === 'grp') walk(x.x.x.t === 'alt' ? { t: 'opts', f: x.f, e: x.e, x: x.x.x, r: x } : x.x.x); } else if (x.t === 'grp' || x.t === 'look') walk(x.x.t === 'alt' ? { t: 'opts', f: x.f, e: x.e, x: x.x, r: x } : x.x); else if (x.t === 'opts') x.x.a.forEach(walk); }
    })(tree);
    return map;
  }
  function hint(x, src, la) {
    var ru = !la, in_ = function (y) { return src.slice(y.f, y.e); }, c = la ? 2 : 0;
    switch (x.t) {
      case 'run': return (ru ? 'ровно «' : 'exactly “') + x.c + (ru ? '», знак в знак' : '”, character by character');
      case 'opts': return (x.r.t === 'look' ? x.r.no ? ru ? 'дальше нельзя: ' : 'must not come next: ' : ru ? 'дальше должно быть: ' : 'must come next: ' : ru ? 'одно из: ' : 'one of: ') + x.x.a.map(in_).join(', ') + (x.r.t === 'rep' ? '; ' + times(x.r, la) : '');
      case 'alt': return ru ? 'или то, что слева от палки, или то, что справа' : 'either the left side of the pipe or the right';
      case 'rep': return x.x.t === 'grp' ? (ru ? 'всё, что в скобках: ' : 'everything in the parentheses: ') + times(x, la) : nm(x.x, c) + ', ' + times(x, la);
      case 'grp': return ru ? 'скобка запоминает, что поймала' : 'the parentheses remember what they caught';
      case 'look': c = x.x.a[1]; if (x.x.a[0].t === 'rep') return x.no ? ru ? 'загляни вперёд: цифр там быть не должно' : 'peek ahead: no digits anywhere' : ru ? 'загляни вперёд: там должна найтись ' + nm(c, 0) : 'peek ahead: there must be ' + nm(c, 2) + ' somewhere';
        return (ru ? 'загляни вперёд: там не должно быть ' : 'peek ahead: this must not come next: ') + in_(x.x);
      case 'ref': return ru ? 'то же самое, что поймала скобка номер ' + x.n : 'the same text that group ' + x.n + ' caught';
      case 'edge': return ru ? 'край слова, сам знака не занимает' : 'the edge of a word, takes no characters';
      case 'set': if (!SETS[x.s] && !NEG[x.s] && !/^\[\d-\d\]$/.test(x.s)) return (ru ? 'один ' : '') + (/^\[\w\w\]$/.test(x.s) ? ru ? 'знак: ' + nm(x, 0) : 'one character: ' + nm(x, 2) : nm(x, c)); // дальше как у всех
      default: return nm(x, c);
    }
  }

  /* ---------- почему ---------- */
  function real(src, fl) { return new RegExp('^(?:' + src + ')$', fl || ''); }
  function all(tree, ok) { var l = []; (function walk(x) { if (ok(x)) l.push(x); (x.a || (x.x ? [x.x] : [])).forEach(walk); })(tree); return l; }
  function find(tree, t) { return all(tree, function (x) { return x.t === t; })[0]; }
  function whole(x) { return x.t === 'rep' ? x.x : x; }
  /* что досталось куску правила: [от, до] в строке, у пропущенного куска от = до */
  function took(path, x) {
    var l = path.filter(function (p) { return p[2] > p[1] && p[0].f >= x.f && p[0].e <= x.e; }); if (l.length) return [l[0][1], l[l.length - 1][2]];
    l = path.filter(function (p) { return p[0].f === x.f && p[0].e === x.e; }); return l.length ? [l[0][1], l[0][1]] : null;
  }
  /* О каком куске говорит готовое объяснение. Если по ключу не угадать, кусок назван в самой строке банка. */
  var ABOUT = {
    any: function (x) { return x.t === 'rep' && x.x.t === 'any'; }, opt: function (x) { return x.t === 'rep' && !x.lo; }, last: function (x) { return x.t === 'rep' && (x.x.t === 'grp' || x.lo > 1); }, lazy: function (x) { return x.lazy; },
    word: function (x) { return whole(x).s === '\\w'; }, num: function (x) { return /^\[.*-.*\]$/.test(whole(x).s); }, not: function (x) { return !!NEG[whole(x).s]; }, one: function (x) { return whole(x).t === 'set'; }, ref: function (x) { return x.t === 'ref'; }, look: function (x) { return x.t === 'look'; },
    esc: function (x) { x = whole(x); return x.t === 'lit' && x.s.length > 1; }, sense: function (x) { return /set|any/.test(whole(x).t); }
  };
  ABOUT.empty = ABOUT.opt; ABOUT.count = ABOUT.last;
  function spot(k, tree, r, s) {
    var l = [], q, full = [[0, tree.e], [0, s.length]];
    if (k === 'alt') { all(tree, function (x) { return x.t === 'alt'; }).forEach(function (x) { l = l.concat(x.a); }); l = l.filter(function (x) { return took(r.path, x); }); }
    else if (ABOUT[k]) l = all(tree, ABOUT[k]).filter(function (x, i, a) { return !a.some(function (y) { return y !== x && y.f <= x.f && y.e >= x.e && y.t === 'rep'; }); });
    if (!l.length || k === 'sense' && l.length > 1) return full;
    q = l[k === 'any' ? l.length - 1 : 0];
    if (q.t === 'look') { l = r.looks[0]; return [[q.f, q.e], l ? [l[2] - 1, l[2]] : [0, Math.min(s.length, q.x.e - q.x.f)]]; }
    return [[q.f, q.e], took(r.path, q) || full[1]];
  }
  /* → {ok, k: ключ урока, r: [от, до] в правиле, s: [от, до] в строке, t: [ru, en], path}. Где от = до, там пустое место: знака не хватило или кусок пропустили. */
  function why(rule, s, note) {
    var src = rule.src, ok = real(src).test(s), tree = parse(src), r = run(tree, s), b = r.best, o = { ok: ok, r: null, s: null, path: r.path.filter(function (p) { return p[2] > p[1]; }).map(function (p) { return [p[0].f, p[0].e, p[1], p[2]]; }) }, x, c, q;
    if (r.ok !== ok) return { ok: ok, k: 'here', r: null, s: null, path: [], t: rule.say };
    var n = note && note[0], put = function (k, x, i, j, ru, en) { o.k = k; o.r = x ? [x.f, x.e] : null; o.s = [i, j]; o.t = [ru, en]; };
    if (ok) {
      // что тут могло удивить: точка съела не точку, кусок пропущен, в набор попало лишнее
      if (!find(tree, 'ref')) r.path.some(function (p) {
        x = p[0]; c = s[p[1]];
        if (x.t === 'any' && c !== '.' && !/[+*{]/.test(src[x.e] || '')) { put('dot', x, p[1], p[2], 'Точка без косой черты это любой знак, даже ' + chr(c, 0) + '.', 'A dot without a backslash is any character, even ' + chr(c, 2) + '.'); return true; }
        if (x.s === '[A-z]' && /[^a-z]/i.test(c)) { put('az', x, p[1], p[2], 'От A до z идут не только буквы: «' + c + '» стоит между Z и a.', 'A to z isn’t only letters. “' + c + '” sits between Z and a.'); return true; }
        if (x.s === '[+-9]' && /[^\d+-]/.test(c)) { put('rng', x, p[1], p[2], '[+-9] это все знаки от + до 9, и «' + c + '» среди них.', '[+-9] is everything from + to 9, and “' + c + '” is in there.'); return true; }
        if (x.t === 'rep' && p[1] === p[2] && x.x.t !== 'any') {
          c = src.slice(x.f, x.q); q = src.slice(x.q, x.e);
          put('opt', x, p[1], p[1], q === '*' ? 'Звёздочка разрешает и ноль раз, так что можно без ' + c + '.' : q === '{0,1}' ? 'В {0,1} есть ноль, так что можно без ' + c + '.' : c === ' ' ? 'Пробел перед знаком вопроса необязательный.' : 'Кусок ' + c + q + ' необязательный, без него тоже можно.',
            q === '*' ? 'The star allows zero times, so ' + c + ' can be missing.' : q === '{0,1}' ? '{0,1} includes zero, so ' + c + ' can be missing.' : c === ' ' ? 'A space before a question mark is optional.' : c + q + ' is optional, so it’s fine without it.'); return true;
        }
        return false;
      });
      if (!o.k) { o.k = 'fit'; o.t = ['Всё сошлось: ' + rule.say[0] + '.', 'It all fits: ' + rule.say[1] + '.']; }
      if (n) { q = spot(n, tree, r, s); o.k = n; o.r = q[0]; o.s = q[1]; }
      if (n === 'lazy') o.t = ['+? берёт поменьше, но тянется дальше, если иначе не сойтись.', '+? takes as little as it can, but stretches when nothing else fits.'];
      if (n === 'empty') o.t = ['Звёздочка согласна на ноль знаков. Пустой бейдж подходит.', 'The star is fine with zero characters. An empty tag gets in.'];
    } else {
      // конец строки обещаем, только если на этом месте она и правда подошла бы
      if (b.x.length > 1 && !real(src).test(s.slice(0, b.i))) b.x = b.x.filter(function (y) { return y.t !== 'end'; });
      x = b.x[b.x.length - 1]; c = s[b.i]; q = b.x.filter(function (y) { return NEG[y.s]; })[0];
      var end = b.x.some(function (y) { return y.t === 'end'; }), over = { f: src.length, e: src.length }, tip = { O: ['ноль', 'a zero', 0], l: ['единицу', 'a one', 1] }[c];
      // где правило кончилось: у выбора через палку это конец своей ветки
      if (tree.t === 'alt' && b.path.length) tree.a.forEach(function (y) { if (b.path[b.path.length - 1][0].f >= y.f && b.path[b.path.length - 1][0].e <= y.e) over = { f: y.e, e: y.e }; });
      // счётчик {…} перед этим местом: выбран до конца, а следующий знак такой же, или недобран
      var cnt = all(tree, function (y) { return y.t === 'rep' && y.hi > 1 && /\{/.test(src[y.q]) && /lit|set|any/.test(y.x.t); }).map(function (y) {
        for (var n = 0, i = b.path.length; i-- && b.path[i][0] === y.x;) n++;
        return n && (n === y.hi && c != null && hits(y.x, c) || n < y.lo && c == null && b.x.length === 1 && x === y.x) ? { y: y, n: n } : null;
      }).filter(Boolean)[0];
      if (x.t === 'look') { put('look', x, x.no && x.x.a[0].t === 'rep' ? b.to - 1 : 0, b.to, '', ''); if (!note && rule.no) o.t = [rule.no[1], rule.no[2]]; }
      else if (x.t === 'ref') { var two = all(tree, function (y) { return y.t === 'grp'; }).length > 1; q = b.i >= s.length ? ['пусто', 'nothing'] : b.to - b.i > 1 ? ['«' + s.slice(b.i, b.to) + '»', '“' + s.slice(b.i, b.to) + '”'] : [chr(c, 0), chr(c, 2)]; put('ref', x, b.i, b.i < s.length ? Math.max(b.to, b.i + 1) : b.i, x.s + ' требует то же, что поймала ' + ['', 'первая ', 'вторая '][two ? x.n : 0] + 'скобка, а тут ' + q[0] + '.', x.s + ' wants what the ' + ['', 'first ', 'second '][two ? x.n : 0] + 'group caught, and this is ' + q[1] + '.'); }
      else if (s !== s.trim() && real(src).test(s.trim())) { ok = s[0] === ' '; put('tail', ok ? b.x[0] : over, ok ? 0 : s.length - 1, ok ? 1 : s.length, (ok ? 'Впереди' : 'На конце') + ' пробел. Для правила это такой же знак.', 'There’s a space at the ' + (ok ? 'start' : 'end') + '. To the rule it’s a character like any other.'); }
      else if (real(src, 'i').test(s)) {
        // первый знак, который подошёл бы в другом регистре
        run(tree, s, 1).path.some(function (p) { if (p[0].t === 'ref' || p[1] === p[2] || hits(p[0], s[p[1]])) return false; x = p[0]; b.i = p[1]; return true; });
        c = s[b.i]; q = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
        put('case', x, b.i, b.i + 1, 'Тут «' + c + '», а правило ждёт ' + (x.t === 'lit' ? '«' + q + '»' : nm(x, 1)) + '. Регистр важен.', 'That’s “' + c + '”, and the rule wants ' + (x.t === 'lit' ? '“' + q + '”' : nm(x, 2)) + '. Case matters.');
      }
      else if (cnt) {
        q = src.slice(cnt.y.f, cnt.y.e); var ru = amount(cnt.y), en = amount(cnt.y, 1);
        if (c == null) put('count', cnt.y, b.i, b.i, q + ': ' + ru.t + ', а тут только ' + cnt.n + '.', q + ' is ' + en.t + ', but there' + (cnt.n > 1 ? ' are' : '’s') + ' only ' + cnt.n + ' here.');
        else put('count', cnt.y, b.i, b.i + 1, q + ': ' + ru.t + ', а тут есть ' + ru.one + '.', q + ' is ' + en.t + ', and here’s ' + en.one + '.');
      }
      else if (b.i >= s.length) {
        if (x.t === 'any') x = b.x.filter(function (y) { return y.t === 'lit'; })[0] || x;
        q = [x]; all(tree, function (y) { return y.t === 'alt' && y.f <= x.f && y.e >= x.e; }).slice(-1).forEach(function (y) { q = b.x.filter(function (z) { return z.f >= y.f && z.e <= y.e; }); });
        if (x.t === 'lit' && s.indexOf(x.c) < 0 && b.path.some(function (p) { return p[0].t === 'any'; })) put('more', x, b.i, b.i, 'Правило ждёт ' + nm(x, 1) + ' и не дожидается.', 'The rule is waiting for ' + nm(x, 2) + ' and never gets it.');
        else put('more', x, b.i, b.i, 'Строка кончилась, а правило ждёт ещё ' + names(q, 1) + '.', 'The string is over, but the rule still wants ' + names(q, 2) + '.');
      }
      else if (end && b.x.length === 1) put('end', over, b.i, s.length, 'Правило уже кончилось, а в строке ещё ' + (s.slice(b.i) === ' ' ? 'пробел' : '«' + s.slice(b.i) + '»') + '.', 'The rule is done, but the string goes on: ' + (s.slice(b.i) === ' ' ? 'a space' : '“' + s.slice(b.i) + '”') + '.');
      else if (q) put('not', q, b.i, b.i + 1, q.s + ' пускает всё, кроме ' + NEG[q.s][0] + '. А тут как раз ' + chr(c, 0) + '.', q.s + ' lets in anything but ' + NEG[q.s][1] + '. And this is ' + chr(c, 2) + '.');
      else if (tip && real(src).test(s.slice(0, b.i) + tip[2] + s.slice(b.i + 1))) put('here', x, b.i, b.i + 1, 'Похоже на ' + tip[0] + ', но это ' + chr(c, 0) + '. Правило ждёт ' + names(b.x, 1) + '.', 'It looks like ' + tip[1] + ', but that’s ' + chr(c, 2) + '. The rule wants ' + names(b.x, 2) + '.');
      else if (end) put('end', b.x[0], b.i, b.i + 1, 'Дальше может быть ' + names(b.x, 0) + ', а стоит ' + chr(c, 0) + '.', 'Next can only be ' + names(b.x, 2) + ', but here’s ' + chr(c, 2) + '.');
      else if (c === ' ' && s[b.i - 1] === ' ') put('here', x, b.i, b.i + 1, 'Второй пробел подряд, а правило ждёт ' + names(b.x, 1) + '.', 'That’s a second space in a row, and the rule wants ' + names(b.x, 2) + '.');
      else put('here', x, b.i, b.i + 1, 'Здесь правило ждёт ' + names(b.x, 1) + ', а стоит ' + chr(c, 0) + '.', 'Here the rule wants ' + names(b.x, 2) + ', but gets ' + chr(c, 2) + '.');

      if (!n && rule.no && o.k !== 'case' && o.k !== 'tail' && rule.no[0] !== 'look') { note = rule.no; n = note[0]; }
      if (n) o.k = n;
      if (n === 'alt') { q = find(tree, 'alt'); o.r = [q.a[0].e, q.a[0].e + 1]; c = q.a.map(function (y) { return src.slice(y.f, y.e); }); o.t = ['Палка делит всё правило: или «' + c.join('», или «') + '».', 'The pipe splits the whole rule: “' + c.join('” or “') + '”.']; }
      if (n === 'one') { q = find(tree, 'set'); o.r = [q.f, q.e]; o.s = [1, s.length]; o.t = ['Квадратные скобки берут один знак, а тут ' + s.length + '.', 'Square brackets mean one character. This is ' + s.length + '.']; }
      if (n === 'num') { q = find(tree, 'set'); o.r = [q.f, q.e]; x = '0123456789'.split('').filter(function (d) { return q.re.test(d); }); o.t = [q.s + ' берёт один знак: ' + join(x, 0) + '.', q.s + ' is one character: ' + join(x, 2) + '.']; }
      if (n === 'last') { q = find(tree, 'rep'); o.r = [q.f, q.e]; x = src.slice(0, q.q); c = src.slice(q.q, q.e); o.t = [c + ' повторяет только «' + q.x.c + '», а не всё «' + x + '».', c + ' repeats only “' + q.x.c + '”, not all of “' + x + '”.']; }
    }
    if (note) {
      if (note[1]) o.t = [note[1], note[2]];
      if (note[3]) { q = typeof note[3] === 'string' ? src.indexOf(note[3]) : 0; o.r = q || typeof note[3] === 'string' ? [q, q + note[3].length] : note[3]; if (o.ok) o.s = took(r.path, { f: o.r[0], e: o.r[1] }) || o.s; }
      if (note[4]) o.s = note[4];
    }
    return o;
  }

  /* ---------- ночь ---------- */
  var order = {};
  /* У каждого списка свой круг: правило вернётся через месяц, и уже с другими строками.
     На чётном круге берём строки через одну, на нечётном остальные. */
  function turn(list, name, day) {
    var n = list.length, p = order[name] = order[name] || D.shuffle(list.map(function (_, i) { return i; }), D.rng('regex/' + name)), d = day - 1, r = list[p[(d % n + n) % n]], odd = Math.floor(d / n) & 1;
    function half(l) { return l.filter(function (_, i) { return i % 2 === odd; }); }
    return name === 'last' ? r : { r: r, yes: half(r[2]), no: half(r[3]) };
  }
  function text(re) { return re.source.replace(/\\\//g, '/'); }
  function make(rnd, day, free) {
    var out = [], coat = '', talk = D.shuffle(TALK.slice(), rnd), crash = D.shuffle(CRASH.slice(), rnd), hurt = D.shuffle(HURT.slice(), rnd);
    function guest(rule, q, shift) {
      var s = typeof q === 'string' ? q : q[0], c; do c = COATS[rnd(COATS.length)]; while (c === coat); coat = c;
      var w = why(rule, s, typeof q === 'string' ? null : q.slice(1)), i = out.length;
      out.push({ h: shift, src: rule.src, s: s, w: w, coat: c, eyes: EYES[rnd(EYES.length)], acc: WEAR[rnd(WEAR.length)], talk: talk[i], bad: w.ok ? hurt[i % hurt.length] : crash[i % crash.length] });
    }
    var z = free ? LAST[rnd(LAST.length)] : turn(LAST, 'last', day), last = +real(text(z[0])).test(z[1]), want = [5, 5, 5, 4, 6][rnd(5)], tries = 0, plan;
    var rules = [EASY, TRICKY, HARD].map(function (list, h) { if (!free) return turn(list, 'shift' + h, day); var r = list[rnd(list.length)]; return { r: r, yes: r[2].slice(), no: r[3].slice() }; });
    // своих за ночь пять, иногда четыре или шесть: на одной кнопке смену не выстоять
    do {
      plan = rules.map(function (r) { var k = rnd(12); return Math.max(3 - r.no.length, Math.min(r.yes.length, k < 1 ? 0 : k < 6 ? 1 : k < 11 ? 2 : 3)); });
    } while (plan[0] + plan[1] + plan[2] + last !== want && ++tries < 90);
    rules.forEach(function (r, h) {
      var rule = { src: text(r.r[0]), say: r.r[1], no: r.r[4] };
      D.shuffle([0, 1, 2].map(function (i) { return i < plan[h]; }), rnd).forEach(function (ok, i) {
        // первый в смене попроще, дальше тянет к концу списка, там коварные
        var l = ok ? r.yes : r.no, j = i ? Math.max(rnd(l.length), rnd(l.length)) : rnd(Math.min(2, l.length));
        guest(rule, l.splice(j, 1)[0], h);
      });
    });
    guest({ src: text(z[0]), say: ['', ''] }, [z[1], z[4], z[2], z[3], z[5], z[6]], 3);
    if (out[9].w.ok) out[9].bad = ['Свой, а его не пустили.', 'He was fine, and you sent him away.'];
    out[9].talk = LATE[rnd(LATE.length)]; out[9].coat = out[8].coat === 'siam' ? 'sphynx' : ['norton', 'sphynx'][rnd(2)]; out[9].eyes = 'big';
    return out;
  }

  /* ---------- рисунки ---------- */
  var SHADES = '<g class="rx-sh"><path d="M-52 -9h44v11q-2 17 -21 17t-22 -17zM8 -9h44v11q-3 17 -22 17t-21 -17z" fill="#211b28" stroke="#211b28" stroke-width="4" stroke-linejoin="round"/><path d="M-10 -6h20M-50 -6l-10 -4M50 -6l10 -4" stroke="#211b28" stroke-width="6" stroke-linecap="round"/><path d="M-43 -2h13M17 -2h13" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>';
  function face(coat, eyes, acc) { return '<svg viewBox="-86 -92 172 172" aria-hidden="true">' + Cat.face(coat, eyes, acc) + '</svg>'; }
  function boss() { return '<svg viewBox="-86 -92 172 172" aria-hidden="true">' + Cat.face('british', 'half', '') + SHADES + '</svg>'; }
  var PAW = '<svg viewBox="0 0 48 34" aria-hidden="true"><path d="M4 18Q4 4 24 4T44 18Q44 30 24 30T4 18Z" fill="#8492a6" stroke="#211b28" stroke-width="5"/><path d="M17 19v9M31 19v9" stroke="#211b28" stroke-width="3.5" stroke-linecap="round"/></svg>';
  var DOOR = '<svg viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true"><path d="M4 130V4h92v126" fill="#8f5729" stroke="#211b28" stroke-width="6" stroke-linejoin="round"/><path class="rx-lit" d="M16 130V16h68v114" fill="#ffd98a" stroke="#211b28" stroke-width="5"/><path class="rx-lit" d="M16 130V16h20l0 92z" fill="#e0a24a" stroke="#211b28" stroke-width="5" stroke-linejoin="round"/><circle cx="29" cy="70" r="4" fill="#211b28"/></svg>';

  function cells(s) { return s.split('').map(function (c, i) { return '<i data-i="' + i + '"' + (c === ' ' ? ' class="sp"' : '') + '>' + (c === ' ' ? '&nbsp;' : D.esc(c)) + '</i>'; }).join(''); }
  /* рамка на пустом месте: знака не хватило или кусок пропустили */
  function gap(el, i, cls) { var u = el.querySelector('u'); u.className = cls; el.insertBefore(u, el.querySelectorAll('i')[i] || el.querySelector('em')); }
  function paint(el, from, to, cls) { [].forEach.call(el.querySelectorAll('i'), function (c, i) { c.classList.toggle(cls, i >= from && i < to); }); }

  Play.add({
    id: 'regex', name: ['Вышибала', 'The Bouncer'], about: ['Кот-вышибала пускает по регулярке. Решай за него.', 'The bouncer goes by the regex. Make the call for him.'], pose: 'judge',
    rules: [
      ['У вышибалы на жетоне регулярка, у гостя на бейдже строка.', 'The bouncer has a regex. Each guest has a name tag.'],
      ['Подходит вся строка, от края до края: пусти. Нет: не пускай.', 'If the whole tag matches, let him in. If not, turn him away.'],
      ['Не понимаешь кусок правила? Дотронься до него.', 'Not sure about a piece of the rule? Touch it.']
    ],
    ranks: [[0, ['Турникет', 'Turnstile']], [6, ['Охранник', 'Doorman']], [8, ['Вышибала', 'Bouncer']], [10, ['Живой grep', 'Human grep']]],
    lab: { make: make, why: why, run: run, parse: parse, own: own, hint: hint, real: real, text: text, banks: [EASY, TRICKY, HARD, LAST], keep: KEEP },
    cover: function () {
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0h240v150H0z" fill="#7381b8"/><path d="M0 22h240M0 48h240M0 74h240M0 100h240M30 0v22M94 22v26M158 0v22M20 48v26M84 74v26M148 48v26M40 100v20" stroke="#5f6ca3" stroke-width="4"/><path d="M0 118h240v32H0z" fill="#4c4a66" stroke="#211b28" stroke-width="4"/>' +
        '<path d="M168 118V20h58v98" fill="#8f5729" stroke="#211b28" stroke-width="5"/><path d="M177 118V29h40v89" fill="#ffd98a" stroke="#211b28" stroke-width="4"/><path d="M177 118h40l14 32h-68z" fill="#d9b26a"/>' +
        '<path d="M12 104Q40 128 70 100" fill="none" stroke="#211b28" stroke-width="12" stroke-linecap="round"/><path d="M12 104Q40 128 70 100" fill="none" stroke="#d4223c" stroke-width="5" stroke-linecap="round"/><path d="M72 134V94" stroke="#211b28" stroke-width="10" stroke-linecap="round"/><path d="M72 132V96" stroke="#ffd12e" stroke-width="3"/><circle cx="72" cy="90" r="7" fill="#ffd12e" stroke="#211b28" stroke-width="4"/>' +
        '<g transform="translate(38 74) scale(.42)">' + Cat.face('ginger', 'wide', '') + '</g><path d="M14 98h48v18H14z" fill="#fffdf4" stroke="#211b28" stroke-width="4" stroke-linejoin="round"/><path d="M21 107h6m5 0h12m5 0h5" stroke="#211b28" stroke-width="4"/>' +
        '<g transform="translate(130 66) scale(.72)">' + Cat.face('british', 'half', '') + SHADES + '</g><path d="M96 104h70v26H96z" fill="#ffd12e" stroke="#211b28" stroke-width="5" stroke-linejoin="round"/><path d="M106 117h8m6 0h5" stroke="#211b28" stroke-width="5"/><path d="M139 109v16m-7 -12l14 8m0 -8l-14 8" stroke="#211b28" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="121" r="3.4" fill="#211b28"/></svg>';
    },

    start: function (api) {
      var la = api.lang === 'ru' ? 0 : 1, ru = !la, box = api.box, G = make(api.rnd, api.day, api.training), st = api.saved || {}, ans = (st.a || []).slice(0, 10), at = st.s && ans.length ? ans.length - 1 : ans.length, mode = 'ask', timers = [], piece = null, wait = 0, map, parts, touch = matchMedia('(hover: none)').matches;
      if (at > 9) at = 9;
      box.innerHTML = '<div class="rx"><div class="rx-st"><div class="rx-in"><div class="rx-road"></div><div class="rx-door">' + DOOR + '</div><div class="rx-sign" aria-hidden="true">' + (ru ? 'ПРОД' : 'PROD').split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</div>' +
        '<div class="rx-note" aria-hidden="true">' + (ru ? 'По пятницам<br>не деплоим' : 'No deploys<br>on Fridays') + '</div>' + G.map(function (g) { return '<div class="rx-cat">' + face(g.coat, g.eyes, g.acc) + '</div>'; }).join('') + '<div class="rx-rope"></div><div class="rx-tag"><b></b></div>' +
        '<div class="rx-top"><div class="rx-boss">' + boss() + '</div><div class="rx-plate"><small></small><div class="rx-re" tabindex="0" role="img"></div></div><div class="rx-paw a">' + PAW + '</div><div class="rx-paw b">' + PAW + '</div></div></div></div>' +
        '<p class="rx-say" role="status"></p><div class="rx-btn"><button type="button" class="dos no">◄ ' + (ru ? 'Не пускать' : 'Turn away') + '</button><button type="button" class="dos yes">' + (ru ? 'Пустить' : 'Let in') + ' ►</button><button type="button" class="dos next" hidden></button></div></div>';
      var $ = function (q) { return box.querySelector(q); }, stage = $('.rx-in'), cats = box.querySelectorAll('.rx-cat'), tag = $('.rx-tag'), str = $('.rx-tag b'), plate = $('.rx-plate'), re = $('.rx-re'), say = $('.rx-say'), bNo = $('.no'), bYes = $('.yes'), bNext = $('.next');

      function right() { return ans.filter(function (a, i) { return !!a === G[i].w.ok; }).length; }
      function hud() { api.hud((ru ? 'Гость ' : 'Guest ') + (at + 1) + (ru ? ' из 10' : ' of 10'), (ru ? 'Верно: ' : 'Right: ') + right()); }
      function clear() { timers.forEach(function (f) { f(); }); timers = []; }
      function later(ms, f) { timers.push(api.after(ms, f)); }
      /* шрифт кратен 8: крупный, пока влезает */
      function fit() {
        var st = $('.rx-st'), w = st.clientWidth, h = st.clientHeight, low = h < 235, tall = h > 380 && w > 560, sizes = low ? [24, 20, 16] : tall ? [48, 32] : [32, 24, 20, 16], d = $('.rx-door');
        function pick(n) { return sizes.filter(function (z) { return n * z / 2 + 40 <= w; })[0] || 16; }
        stage.classList.toggle('low', low); stage.classList.toggle('tall', tall); re.style.fontSize = pick(G[at].src.length + .5) + 'px'; str.style.fontSize = pick(G[at].s.length + .5) + 'px';
        stage.style.setProperty('--dx', Math.round(d.offsetLeft + d.offsetWidth / 2 - w / 2) + 'px');
      }
      function talk() {
        var g = G[at], first = !at || G[at - 1].src !== g.src;
        say.className = 'rx-say' + (first ? '' : ' q');
        if (first) say.innerHTML = at === 9 ? (ru ? '<b>Последний гость, и правило для него своё.</b> ' : '<b>The last guest, with a rule of his own.</b> ') + D.esc(ru ? '«' + g.talk[0] + '»' : '“' + g.talk[1] + '”')
          : '<b>' + (at ? (ru ? 'Новое правило с ' : 'New rule from ') + SHIFTS[g.h][la] + '.' : ru ? 'Бейдж подходит под правило целиком?' : 'Does the whole tag fit the rule?') + '</b> ' + (ru ? 'Непонятный кусок ' + (touch ? 'потрогай пальцем.' : 'покажи мышью.') : 'Not sure about a piece? ' + (touch ? 'Touch it.' : 'Point at it.'));
        else say.textContent = ru ? '«' + g.talk[0] + '»' : '“' + g.talk[1] + '”';
      }
      /* расставить очередь: 0 у входа, дальше по порядку */
      function line() { [].forEach.call(cats, function (c, i) { var k = i - at; c.style.setProperty('--k', k); c.classList.toggle('now', !k); c.classList.toggle('far', k > 6 || k < 0 && !c.classList.contains('curb')); c.style.zIndex = k > 0 ? 9 - k : k ? 1 : 10; if (k >= 0) c.classList.remove('in', 'out'); });
        // кого зря развернули, тот сидит на бордюре
        var n = 0; ans.forEach(function (a, i) { if (!a && G[i].w.ok && (i < at || mode === 'said')) { cats[i].classList.add('curb'); cats[i].classList.remove('far'); cats[i].style.setProperty('--c', n++); } });
      }
      function rule(flip) {
        var g = G[at], h = SHIFTS[g.h][la]; map = own(parse(g.src), g.src); parts = map.filter(function (x, i) { return map.indexOf(x) === i; });
        $('.rx-plate small').textContent = g.h > 2 ? h + (ru ? ', последний гость' : ', last guest') : (ru ? 'Дресс-код с ' : 'Dress code from ') + h;
        re.innerHTML = cells(g.src) + '<u></u>'; re.setAttribute('aria-label', (ru ? 'Правило: ' : 'Rule: ') + g.src);
        if (flip) { plate.classList.remove('new'); void plate.offsetWidth; plate.classList.add('new'); }
      }
      function badge() {
        var g = G[at]; str.innerHTML = cells(g.s) + '<u></u>' + (g.s ? '' : '<em>' + (ru ? 'пусто' : 'empty') + '</em>');
        tag.classList.remove('done'); tag.setAttribute('aria-label', (ru ? 'На бейдже: ' : 'Tag: ') + (g.s || (ru ? 'пусто' : 'empty')));
      }
      function buttons() { var a = mode === 'said'; bNo.hidden = bYes.hidden = a; bNext.hidden = !a; bNext.textContent = at < 9 ? ru ? 'Следующий ►' : 'Next ►' : ru ? 'Светает. Итог ►' : 'Sunrise. Results ►'; }
      function signs(fresh) {
        var n = 0, l = box.querySelectorAll('.rx-sign i'); ans.forEach(function (a, i) { if (a && !G[i].w.ok) n++; });
        [2, 0, 3, 1].forEach(function (k, i) { l[k].classList.toggle('fell', i < n); l[k].classList.toggle('drop', !!fresh && i === n - 1); });
      }
      function ask(flip) {
        mode = 'ask'; piece = null; rule(flip); badge(); line(); fit(); talk(); buttons(); hud(); $('.rx-boss').className = 'rx-boss'; tag.style.transform = ''; box.firstChild.classList.remove('lean-l', 'lean-r');
        tag.classList.remove('new'); if (at || flip) { void tag.offsetWidth; tag.classList.add('new'); }
      }

      function decide(yes) {
        if (mode !== 'ask' || performance.now() < wait) return;
        var g = G[at], p = g.w.path, n = 0, ms; mode = 'scan'; ans.push(yes ? 1 : 0); api.save({ a: ans, s: 1 });
        api.sfx.move(); api.buzz(12); paint(re, 0, 0, 'on'); cats[at].style.transform = tag.style.transform = '';
        box.firstChild.classList.toggle('lean-r', yes); box.firstChild.classList.toggle('lean-l', !yes);
        if (api.reduced) return verdict();
        // сканер идёт по бейджу, на жетоне горит кусок, который сейчас сверяют
        ms = Math.max(26, Math.min(62, 560 / (g.s.length + 1)));
        (function step() {
          if (n >= p.length) return later(ms * 1.6, function () { verdict(); });
          var q = p[n++]; paint(re, q[0], q[1], 'hit'); paint(str, 0, q[3], 'ok'); D.sound.tone(520 + q[3] * 22, .025, { vol: .035 }); later(ms, step);
        })();
      }
      function verdict(quiet) {
        clear(); mode = 'said'; var g = G[at], w = g.w, yes = !!ans[at], good = yes === w.ok, c = cats[at];
        var r = w.r || [0, 0], q = w.s || [0, 0]; paint(re, 0, 0, 'hit'); paint(re, 0, 0, 'on'); paint(re, r[0], r[1], w.ok ? 'on' : 'bad'); if (w.r && r[0] === r[1]) gap(re, r[0], 'no');
        paint(str, 0, w.ok ? g.s.length : q[0], 'ok'); paint(str, q[0], q[1], w.ok ? 'mk' : 'no'); if (w.s && q[0] === q[1]) gap(str, q[0], w.ok ? 'mk' : 'no'); tag.classList.add('done');
        box.firstChild.classList.remove('lean-l', 'lean-r');
        c.innerHTML = face(g.coat, good ? yes ? 'happy' : 'angry' : yes ? 'squint' : 'sad', g.acc); c.classList.add(yes ? 'in' : 'out'); if (!good && !yes) line();
        $('.rx-boss').className = 'rx-boss ' + (good ? 'nod' : 'slip'); signs(!quiet && !good && yes);
        say.className = 'rx-say'; say.innerHTML = '<b class="' + (good ? 'ok' : 'no') + '">' + (good ? ru ? 'Верно' : 'Right' : ru ? 'Мимо' : 'Wrong') + '</b> ' + (good ? '' : '<em>' + D.esc(g.bad[la]) + '</em> ') + D.esc(w.t[la]);
        buttons(); hud(); if (quiet) return;
        if (good) api.sfx.good(); else { api.sfx.bad(); api.buzz(70); if (yes) { D.sound.noise(.3, 260, .8); $('.rx-door').classList.add('crash'); api.after(700, function () { $('.rx-door').classList.remove('crash'); }); } else api.sfx.meow(); }
        api.cat(good ? 'judge' : yes ? 'panic' : 'butt'); bNext.focus({ preventScroll: true });
      }
      function next() {
        if (mode === 'scan') return verdict(); if (mode !== 'said') return;
        if (at === 9) return finish();
        at++; api.save({ a: ans, s: 0 }); api.sfx.tick(); wait = performance.now() + 240; ask(G[at].src !== G[at - 1].src); if (document.activeElement === bNext || document.activeElement === document.body) re.focus({ preventScroll: true });
      }
      function finish() {
        var n = right(), inn = 0, out = 0, k = null, z = G[9], q = function (g, i) { return { g: [g.src, g.s, g.w.ok, !!ans[i], g.coat, g.eyes, g.acc], h: g.h, r: g.w.r, s: g.w.s, t: g.w.t }; };
        ans.forEach(function (a, i) { if (!!a !== G[i].w.ok) { if (a) inn++; else out++; if ((!k || k === 'here') && KEEP[G[i].w.k]) k = G[i].w.k; } });
        // без ошибок урок берём из самого коварного, что было
        if (!k) [9, 8, 7, 6, 5, 4].some(function (i) { return KEEP[G[i].w.k] && (k = G[i].w.k); });
        var lost = n < 6, tale = !inn && !out ? ['Все десять решений верные. Прод даже не проснулся.', 'Ten right calls out of ten. Prod never even woke up.']
          : lost ? ['Верных решений меньше шести, вход не удержали. Очки за верные остались при тебе. Завтра придут другие гости.', 'Fewer than six right calls, so the door didn’t hold. You keep the points. New guests tomorrow.']
          : [(!inn ? 'Чужих внутри нет.' : inn > 1 ? 'Чужие внутри кое-что уронили, к утру подняли.' : 'Чужой внутри кое-что уронил, к утру подняли.') + (!out ? '' : out > 1 ? ' На бордюре сидят свои и пишут жалобы.' : ' На бордюре сидит свой и пишет жалобу.'),
            (!inn ? 'No strangers inside.' : inn > 1 ? 'Strangers broke a few things inside, all fixed by morning.' : 'A stranger broke a few things inside, all fixed by morning.') + (!out ? '' : out > 1 ? ' Some regulars are on the curb, writing complaints.' : ' A regular is on the curb, writing a complaint.')];
        var js = '/' + z.src.replace(/\//g, '\\/') + '/', last = z.s ? ['На жетоне ' + js + ', в дверях «' + z.s + '».', 'The rule says ' + js + ', the tag says “' + z.s + '”.'] : ['На жетоне ' + js + ', а бейдж пустой.', 'The rule says ' + js + ', and the tag is empty.'];
        api.end({
          win: !lost, score: n, pose: lost ? 'liquid' : n > 9 ? 'senior' : 'loaf', coat: 'british',
          title: lost ? ['Прод лежит, клуб ищет нового вышибалу', 'Prod is down and the club needs a new bouncer'] : n > 9 ? ['Ночь без единой ошибки', 'A night without one mistake'] : ['Клуб дожил до утра', 'The club made it to morning'],
          text: tale, rows: [[['Чужие внутри', 'Strangers let in'], inn ? [inn + ', минус ' + inn, inn + ', minus ' + inn] : ['ни одного', 'none']], [['Свои на улице', 'Regulars turned away'], out ? [out + ', минус ' + out, out + ', minus ' + out] : ['ни одного', 'none']]],
          night: [(lost ? 'Вход не удержали, верных решений ' : 'На входе верных решений ') + n + ' из 10', (lost ? 'Lost the door, right calls: ' : 'Door duty, right calls: ') + n + ' of 10'],
          share: ['Ночь на входе в прод: ' + n + ' из 10. ' + last[0] + ' Пустишь?', 'A night on the door at prod: ' + n + ' of 10. ' + last[1] + ' Would you let him in?'],
          marks: [0, 1, 2, 3].map(function (h) { return ans.map(function (a, i) { return G[i].h === h ? !!a === G[i].w.ok ? '✅' : '❌' : ''; }).join(''); }).join(' '),
          keep: KEEP[k], log: G.map(q)
        });
      }

      /* подсказка по куску жетона */
      function tell(x) {
        if (!x || x === piece || mode === 'scan') return; piece = x; paint(re, 0, 0, 'bad'); paint(re, x.f, x.e, 'on');
        say.className = 'rx-say h'; say.innerHTML = '<code>' + D.esc(G[at].src.slice(x.f, x.e)).replace(/ /g, '&nbsp;') + '</code> ' + D.esc(hint(x, G[at].src, la)); api.sfx.tick();
      }
      function untell() { if (!piece) return; piece = null; paint(re, 0, 0, 'on'); if (mode === 'said') verdict(true); else if (mode === 'ask') talk(); }
      /* знак жетона под пальцем: мимо по высоте не бывает, сбоку берём крайний */
      function under(e) { var c = re.querySelectorAll('i'), i = 0; while (i < c.length - 1 && e.clientX > c[i].getBoundingClientRect().right) i++; return map[i]; }
      plate.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (plate.setPointerCapture) plate.setPointerCapture(e.pointerId); tell(under(e)); });
      plate.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons || e.pressure) tell(under(e)); });
      plate.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' || mode === 'said') untell(); });

      /* карточку можно смахнуть: вправо пустить, влево развернуть */
      var from = null, dx = 0;
      stage.addEventListener('pointerdown', function (e) { from = e.clientX; dx = 0; if (mode === 'ask' && stage.setPointerCapture) stage.setPointerCapture(e.pointerId); });
      stage.addEventListener('pointermove', function (e) {
        if (from === null || mode !== 'ask') return; dx = e.clientX - from; var v = 'translateX(' + dx * .8 + 'px) rotate(' + Math.max(-14, Math.min(14, dx * .09)) + 'deg)';
        cats[at].style.transform = v; tag.style.transform = 'translateX(-50%) ' + v; bYes.classList.toggle('aim', dx > 56); bNo.classList.toggle('aim', dx < -56);
      });
      function drop(e) {
        if (from === null) return; var d = dx; from = null; dx = 0; bYes.classList.remove('aim'); bNo.classList.remove('aim'); cats[at].style.transform = tag.style.transform = '';
        if (e.type === 'pointercancel') return; if (mode === 'ask') { if (Math.abs(d) > 56) decide(d > 0); } else if (Math.abs(d) < 12) next();
      }
      stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
      bNo.addEventListener('click', function () { if (mode === 'scan') next(); else decide(false); }); bYes.addEventListener('click', function () { if (mode === 'scan') next(); else decide(true); }); bNext.addEventListener('click', next);

      api.onSize(fit); api.cat('judge'); signs();
      if (st.s && ans.length) { ask(); verdict(true); } else ask();
      return {
        key: function (e) {
          var k = e.key, d = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0, on = e.target.closest && e.target.closest('button');
          // стрелки вверх и вниз ходят по кускам правила
          if (d) { var i = piece ? parts.indexOf(piece) + d : d > 0 ? 0 : parts.length - 1; if (parts[i]) tell(parts[i]); else untell(); return true; }
          if (k === 'ArrowLeft' || k === 'ArrowRight') { if (!e.repeat) { if (mode === 'ask') decide(k === 'ArrowRight'); else next(); } return true; }
          if ((k === 'Enter' || k === ' ') && !on && mode !== 'ask') { if (!e.repeat) next(); return true; }
          return false;
        },
        stop: clear
      };
    },

    /* разбор ночи: каждая строка, решение и почему */
    detail: function (o) {
      var la = D.lang() === 'ru' ? 0 : 1, ru = !la, was = '';
      function mark(s, a, cls) { return a ? D.esc(s.slice(0, a[0])) + '<mark class="' + cls + '">' + (D.esc(s.slice(a[0], a[1])) || '&nbsp;') + '</mark>' + D.esc(s.slice(a[1])) : D.esc(s); }
      return '<div class="rx-keep"><b>' + (ru ? 'Запомни одно' : 'Keep one thing') + '</b> ' + D.esc(o.keep[la]) + '</div><ul class="rx-log">' + o.log.map(function (q) {
        var g = q.g, good = g[2] === g[3], head = g[0] !== was ? '<li class="rule"><span>' + SHIFTS[q.h][la] + '</span> <code>' + D.esc(g[0]) + '</code></li>' : ''; was = g[0];
        return head + '<li class="' + (good ? 'ok' : 'no') + '">' + face(g[4], g[5], g[6]) + '<p><code>' + (g[1] ? mark(g[1], q.s, (g[2] ? 'mk' : 'bad') + (q.s && q.s[0] === q.s[1] ? ' gap' : '')) : ru ? '(пусто)' : '(empty)') + '</code> <em>' + (g[3] ? ru ? 'внутри' : 'let in' : ru ? 'на улице' : 'turned away') + (good ? ru ? ', верно' : ', right' : g[2] ? ru ? ', а надо было пустить' : ', should have let in' : ru ? ', а пускать было нельзя' : ', should have turned away') + '</em><br>' + D.esc(q.t[la]) + '</p></li>';
      }).join('') + '</ul>';
    }
  });
})();
