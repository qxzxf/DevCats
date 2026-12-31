Quiz.add({
  id: 'cs',
  name: 'C#',
  mark: 'C#',
  color: '#8a4fb0',
  levels: [

    // 0. Котёнок
    [
      { q: ['Ждали Murzik: 3, а вывелось {name}: {mice}. Чего не хватает?', 'We expected Murzik: 3 but got {name}: {mice}. What’s missing?'],
        code: 'var name = "Murzik";\nvar mice = 3;\nConsole.WriteLine("{name}: {mice}");',
        a: [['Знака $ перед кавычками', 'A $ before the quotes'], ['Буквы f перед кавычками', 'An f before the quotes'], ['Вторых скобок: {{name}}', 'A second pair of braces: {{name}}'], ['Обратных кавычек вместо обычных', 'Backticks instead of quotes']],
        why: ['Без $ строка печатается буква в букву, вместе со скобками. Верно так: $"{name}: {mice}". Буква f нужна в Python, обратные кавычки в JavaScript. А двойные скобки в строке с $ печатают саму скобку.',
          'Without the $ a string is printed letter for letter, braces and all. Write $"{name}: {mice}". The f belongs to Python, the backticks to JavaScript. And in a $ string doubled braces print a brace itself.'] },

      { q: ['Кот потерял одну жизнь. Что будет с этим кодом?', 'The cat has lost a life. What happens to this code?'],
        code: 'var lives = 9;\nlives = "eight";\nConsole.WriteLine(lives);',
        a: [['Не скомпилируется', 'It won’t compile'], ['Выведет eight', 'It prints eight'], ['Выведет 9', 'It prints 9'], ['Скомпилируется и упадёт', 'It compiles, then crashes']],
        why: ['var означает «тип выведи сам», и компилятор уже решил: int. Строку туда не положить. На переменные из Python и JavaScript, где тип меняется на ходу, var только похож.',
          'var means “work out the type yourself”, and the compiler settled on int. A string won’t fit. It only looks like a Python or JavaScript variable that can change its type along the way.'] },

      { q: ['У кота пока нет клички. На какой строке программа упадёт?', 'The cat has no nickname yet. On which line does the program crash?'],
        code: 'string nick = null;\nConsole.WriteLine("Cat: " + nick);\nConsole.WriteLine(nick == null);\nConsole.WriteLine(nick.Length);',
        line: 4,
        why: ['Склеить строку с null или сравнить с ним безопасно. А спросить длину не у кого, отсюда NullReferenceException. Сначала проверь if (nick != null) или напиши nick?.Length.',
          'Gluing null to a string or comparing with it is safe. Asking for the length is another story: there is nobody to ask, hence the NullReferenceException. Check if (nick != null) first, or write nick?.Length.'] },

      { q: ['В списке два кота. Что выведет код?', 'There are two cats on the list. What does this print?'],
        code: 'var cats = new List<string>\n{\n  "Murzik", "Barsik"\n};\nConsole.WriteLine(cats[2]);',
        a: [['Ничего: программа упадёт', 'Nothing: the program crashes'], 'Barsik', ['Пустую строку: кота там нет', 'An empty line: there’s no cat there'], 'null'],
        why: ['Считают с нуля: Murzik под номером 0, Barsik под номером 1, а номера 2 нет. Список бросит ArgumentOutOfRangeException. Последнего кота берут так: cats[cats.Count - 1].',
          'Counting starts at zero: Murzik is 0, Barsik is 1, and there is no 2. The list throws an ArgumentOutOfRangeException. For the last cat, use cats[cats.Count - 1].'] },

      { q: ['Спрашиваем возраст кота, а программа не собирается. Какая строка виновата?', 'We ask for the cat’s age, but the program won’t build. Which line is to blame?'],
        code: 'Console.Write("Cat\'s age: ");\nint age = Console.ReadLine();\nint next = age + 1;\nConsole.WriteLine("Soon: " + next);',
        line: 2,
        why: ['ReadLine возвращает текст, даже если ввели цифру. В число его превращает int.Parse, а int.TryParse не упадёт и тогда, когда вместо возраста напишут «мяу».',
          'ReadLine returns text, even when a digit was typed. int.Parse turns it into a number, and int.TryParse survives the user who types “meow”.'] },

      { q: ['Корм стоит 19.99, заказов тысячи. В каком типе считать деньги?', 'Cat food costs 19.99, and there are thousands of orders. Which type do you use for money?'],
        a: ['decimal', 'double', 'float', 'string'],
        why: ['double хранит дроби в двоичном виде, и 0.1 + 0.2 у него не равно 0.3. На тысячах заказов набегает копейка, и звонит бухгалтерия. decimal считает в десятичных: 19.99m.',
          'double stores fractions in binary, so 0.1 + 0.2 is not quite 0.3. Over thousands of orders a cent goes missing, and accounting calls. decimal counts in tens: 19.99m.'] },

      { q: ['Обходим миски после завтрака. Что выведет код?', 'We check the bowls after breakfast. What does this print?'],
        code: 'int[] bowls = { 40, 0, 25 };\nint full = 0;\nforeach (var grams in bowls)\n{\n  if (grams > 0) full++;\n}\nConsole.WriteLine(full);',
        a: ['2', '65', '3', '1'],
        why: ['foreach по очереди кладёт в grams содержимое каждой миски, а full++ прибавляет единицу за каждую непустую. Граммы сложило бы full += grams, и вышло бы 65.',
          'foreach puts each bowl’s contents into grams in turn, and full++ adds one for every bowl that isn’t empty. To add up the grams you’d write full += grams and get 65.'] },

      { q: ['Кот сыт, но его всё равно зовут есть. В какой строке ошибка?', 'The cat is full, yet dinner is served anyway. Which line has the bug?'],
        code: 'bool hungry = false;\nif (hungry = true)\n{\n  Console.WriteLine("Dinner time");\n}',
        line: 2,
        why: ['Один знак = присваивает: hungry стал true, и условие сработало. Сравнивает ==, а для bool хватит if (hungry). Код собирается, компилятор только предупредит, а предупреждения читают не все.',
          'A single = assigns: hungry became true, and the condition passed. Comparing takes ==, and for a bool if (hungry) is enough. It builds with a mere warning, and not everyone reads those.'] }
    ],

    // 1. Джун
    [
      { q: ['Перед уборкой список сохранили. Что выведет код?', 'The list was backed up before the cleanup. What does this print?'],
        code: 'var cats = new List<string>\n{\n  "Murzik", "Barsik"\n};\nvar backup = cats;\ncats.Clear();\nConsole.WriteLine(backup.Count);',
        a: ['0', '2', 'null', ['Ничего: программа упадёт', 'Nothing: the program crashes']],
        why: ['backup хранит вторую ссылку на тот же список, копии никто не делал. Бэкап базы, который лежит в той же базе. Отдельный список даёт cats.ToList().',
          'backup is a second reference to the same list, nobody made a copy. It’s the database backup stored in that very database. cats.ToList() gives you a separate list.'] },

      { q: ['В lines сто тысяч строк, и отчёт еле ползёт. Почему?', 'lines holds a hundred thousand lines, and the report crawls. Why?'],
        code: 'var report = "";\nforeach (var line in lines)\n{\n  report += line + "\\n";\n}\nFile.WriteAllText(path, report);',
        a: [['Каждый += заново копирует весь отчёт', 'Every += copies the whole report again'], ['Сборщик мусора ждёт, когда закончится цикл', 'The garbage collector waits for the loop to end'], ['+= каждый раз ищет конец строки с начала', '+= walks from the start to find the end'], ['Файл открывается и закрывается на каждом круге', 'The file is opened and closed on every lap']],
        why: ['Строка в .NET неизменяема, поэтому += создаёт новую и переписывает в неё всё накопленное. Сто тысяч раз. StringBuilder дописывает в конец: sb.AppendLine(line).',
          'Strings in .NET are immutable, so += builds a new one and copies in everything gathered so far. A hundred thousand times. StringBuilder just appends: sb.AppendLine(line).'] },

      { q: ['Второй кот пришёл, когда запрос уже написали. Что выведет код?', 'The second cat arrived after the query was written. What does this print?'],
        code: 'var cats = new List<string> { "Tom" };\nvar found = cats.Where(c => c != "");\ncats.Add("Murzik");\nConsole.WriteLine(found.Count());',
        a: ['2', '1', '0', ['Ничего: список изменили, код упадёт', 'Nothing: the list changed, so it crashes']],
        why: ['Where сразу ничего не ищет, он запоминает, откуда и что брать. Работа начинается на Count(), а в списке к тому времени уже двое. Если нужен снимок на сейчас, допиши ToList().',
          'Where doesn’t search right away, it only remembers what to take and from where. The work starts at Count(), and by then there are two cats. For a snapshot, add ToList().'] },

      { q: ['Тот, кто вызвал этот код, видит стек только с этого catch, место поломки пропало. Какая строка виновата?', 'The caller’s stack trace starts at this catch, and the real crash site is gone. Which line is to blame?'],
        code: 'try\n{\n  feeder.Open(bowl);\n}\ncatch (IOException ex)\n{\n  log.Error(ex.Message);\n  bowl.Lock();\n  throw ex;\n}',
        line: 9,
        why: ['throw ex; бросает исключение будто впервые и затирает его стек. Короткое throw; пускает его дальше вместе со всей историей. Разница в одно слово, а искать поломку потом проще в разы.',
          'throw ex; throws it as if for the first time and wipes the stack trace. A bare throw; lets it travel on with its whole history. One word less, and a lot less digging later.'] },

      { q: ['Запись сорвалась, исключение поймают выше. Что будет с файлом?', 'Writing broke off, and the exception is caught further up. What happens to the file?'],
        code: 'void Save(string path)\n{\n  using var f = File.CreateText(path);\n  f.WriteLine("meow");\n  throw new Exception("hairball");\n}',
        a: [['Его закроют на выходе из Save', 'It gets closed on the way out of Save'], ['Он останется открытым до конца программы', 'It stays open until the program ends'], ['Его закроет сборщик мусора, когда дойдёт', 'The garbage collector closes it, eventually'], ['Его удалят вместе с записанным', 'It gets deleted along with the text']],
        why: ['using разворачивается в try и finally, и Dispose вызывают при любом выходе: после return и после исключения. Он допишет буфер, поэтому meow окажется на диске, и отпустит файл.',
          'using unfolds into try and finally, so Dispose runs on any exit, be it a return or an exception. It flushes the buffer, so meow does reach the disk, and lets go of the file.'] },

      { q: ['Два Тома из двух домов. Что выведет код?', 'Two Toms from two homes. What does this print?'],
        code: 'var a = new Cat { Name = "Tom" };\nvar b = new Cat { Name = "Tom" };\nConsole.WriteLine(a == b);\nConsole.WriteLine(a.Name == b.Name);\n\nclass Cat\n{\n  public string Name { get; set; }\n}',
        a: [['False, потом True', 'False, then True'], ['True, потом True', 'True, then True'], ['False, потом False', 'False, then False'], ['True, потом False', 'True, then False']],
        why: ['У обычного класса == спрашивает, один ли это объект, а котов двое. У string оператор переопределён и сравнивает текст. Замени class на record, и коты тоже сравнятся по содержимому.',
          'For an ordinary class == asks whether it’s the same object, and there are two cats. string overloads the operator and compares text. Turn class into record, and cats compare by content too.'] },

      { q: ['Клички нет, зато запасная готова. Что выведет код?', 'There’s no nickname, but a fallback is ready. What does this print?'],
        code: 'string nick = null;\nConsole.WriteLine(\n  "Cat: " + nick ?? "no name");',
        a: [['Cat: и больше ничего', 'Cat: and nothing else'], 'Cat: no name', 'no name', ['Ничего: NullReferenceException', 'Nothing: NullReferenceException']],
        why: ['Плюс выполняется раньше, чем ??. Сначала склеилось "Cat: " + null, вышла обычная строка, и до запасной клички дело не дошло. Нужны скобки: "Cat: " + (nick ?? "no name").',
          'Plus binds tighter than ??. First "Cat: " + null was glued into a perfectly good string, so the fallback never got its turn. Add parentheses: "Cat: " + (nick ?? "no name").'] },

      { q: ['Сервер переехал из Москвы в облако с UTC, и свежие заказы «постарели» на три часа. Какая строка виновата?', 'The server moved from Moscow to a UTC cloud, and new orders look three hours old. Which line is to blame?'],
        code: 'var order = new Order\n{\n  Id = Guid.NewGuid(),\n  CreatedAt = DateTime.Now,\n  Total = cart.Sum(x => x.Price)\n};\ndb.Orders.Add(order);',
        line: 4,
        why: ['DateTime.Now берёт время и пояс той машины, где запущен код. Переехала машина, поехало и время. В базу пишут DateTime.UtcNow, а в местное переводят при показе.',
          'DateTime.Now uses the clock and time zone of whatever machine runs the code. Move the machine, and the time moves with it. Store DateTime.UtcNow and convert to local time when you show it.'] }
    ],

    // 2. Мидл
    [
      { q: ['Котов трое. Сколько раз пискнут весы?', 'There are three cats. How many times do the scales beep?'],
        code: 'IEnumerable<int> Weigh()\n{\n  foreach (var cat in cats)\n  {\n    Console.Beep();\n    yield return scales.Read(cat);\n  }\n}\n\nvar kg = Weigh();\nvar avg = kg.Sum() / kg.Count();',
        a: ['6', '3', '2', '1'],
        why: ['В kg лежит рецепт, готовых чисел там нет. Sum проходит его целиком, потом Count проходит заново, и всех взвешивают ещё раз. С базой вышло бы два запроса. Сначала ToList(), потом считай.',
          'kg holds a recipe, there are no ready numbers in it. Sum walks through it, then Count does it all over, and everyone gets weighed again. With a database it’s two queries. Call ToList() first.'] },

      { q: ['Кот весит пять кило. Что произойдёт?', 'The cat weighs five kilos. What happens?'],
        code: 'object kg = 5;\nlong grams = (long)kg * 1000;\nConsole.WriteLine(grams);',
        a: [['Упадёт: InvalidCastException', 'It throws InvalidCastException'], ['Выведет 5000', 'It prints 5000'], ['Выведет 5', 'It prints 5'], ['Не скомпилируется: в object лежит int', 'It won’t compile: the object holds an int']],
        why: ['В object упакован int, а распаковать можно только в тот же самый тип. Сначала достань его, потом расширяй: (long)(int)kg. Обычный int к long приводится без вопросов, поэтому глаз ничего не замечает.',
          'The object holds a boxed int, and unboxing demands exactly that type. Take it out first, widen it after: (long)(int)kg. A plain int casts to long without a murmur, which is why nobody spots this.'] },

      { q: ['Кот неудачно прыгнул с холодильника. Что выведет код?', 'The cat misjudged a jump off the fridge. What does this print?'],
        code: 'var cats = new List<Cat>();\ncats.Add(new Cat { Lives = 9 });\n\nvar cat = cats[0];\ncat.Lives--;\nConsole.WriteLine(cats[0].Lives);\n\nstruct Cat { public int Lives; }',
        a: ['9', '8', '0', ['Не скомпилируется', 'It won’t compile']],
        why: ['Cat объявлен структурой, и cats[0] отдаёт её копию. Жизнь потеряла копия, в списке всё по-прежнему. Запиши её назад: cats[0] = cat. Строку cats[0].Lives-- компилятор не пропустил бы вовсе.',
          'Cat is a struct, so cats[0] hands you a copy. The copy lost a life, the list never noticed. Write it back: cats[0] = cat. The compiler would have refused cats[0].Lives-- outright.'] },

      { q: ['Консольная программа. OpenAsync упал, catch промолчал, процесс рухнул. Какую строку менять первой?', 'A console app. OpenAsync failed, the catch kept quiet, the process died. Which line do you change first?'],
        code: 'async void OnBell(Cat cat)\n{\n  await feeder.OpenAsync(cat);\n}\n\ntry { OnBell(murzik); }\ncatch (Exception e) { log.Error(e); }',
        line: 1,
        why: ['async void не возвращает задачу, ошибку отдать некому, она вылетает в пул потоков и роняет процесс. Сделай async Task и жди вызов через await. async void оставь обработчикам событий.',
          'async void returns no task, so the error has nobody to go to: it surfaces on a pool thread and takes the process down. Make it async Task and await the call. Keep async void for event handlers.'] },

      { q: ['Окно WPF. Нажали кнопку, и оно зависло навсегда. Почему?', 'A WPF window. One click on the button, and it hangs forever. Why?'],
        code: 'void OnClick(object s, EventArgs e)\n{\n  Title = LoadAsync().Result;\n}\n\nasync Task<string> LoadAsync()\n{\n  var cat = await api.GetCatAsync(7);\n  return cat.Name;\n}',
        a: [['Окно ждёт задачу, а она ждёт поток окна', 'The window waits for the task, the task for its thread'], ['Result запускает LoadAsync снова и снова', 'Result keeps starting LoadAsync over and over'], ['Из обработчика кнопки нельзя ходить в сеть', 'Button handlers aren’t allowed to touch the network at all'], ['GetCatAsync ждёт, пока освободится сокет', 'GetCatAsync is waiting for a free socket']],
        why: ['После await код хочет вернуться в поток окна, а тот заперт на .Result. В консоли такого контекста нет, и там всё работает, отсюда споры «а у меня нормально». Пиши await до самого верха.',
          'After await the code wants back onto the UI thread, which is stuck on .Result. A console app has no such context and runs fine, hence the “works for me” arguments. Use await all the way up.'] },

      { q: ['settings живёт до конца программы. Закрытые CatView не уходят из памяти. Какая строка их держит?', 'settings lives as long as the app. Closed CatViews never leave memory. Which line keeps them there?'],
        code: 'class CatView\n{\n  readonly Button pet = new();\n\n  public CatView(AppSettings settings)\n  {\n    pet.Click += OnPet;\n    settings.Changed += OnChanged;\n    Render();\n  }\n  // OnPet, OnChanged, Render\n}',
        line: 8,
        why: ['Событие хранит ссылку на каждого подписчика. settings помнит OnChanged, а через него весь CatView. Кнопка pet безобидна: она своя и уйдёт вместе с окном. При закрытии пиши settings.Changed -= OnChanged.',
          'An event keeps a reference to every subscriber. settings remembers OnChanged, and through it the whole CatView. The pet button is harmless: it goes down with the view. On close, do settings.Changed -= OnChanged.'] },

      { q: ['Котов зовут по номерам. Что выведет код?', 'The cats are called by number. What does this print?'],
        code: 'var calls = new List<Action>();\nfor (int i = 1; i <= 3; i++)\n{\n  calls.Add(() => Console.Write(i));\n}\nforeach (var call in calls) call();',
        a: ['444', '123', '333', '111'],
        why: ['Лямбды запомнили саму переменную i, одну на весь цикл, а после него в ней 4. Заведи в теле копию: int n = i. У foreach переменная с C# 5 на каждом круге своя, там вышло бы 123.',
          'The lambdas captured the variable i itself, one for the whole loop, and after it i is 4. Make a copy inside the body: int n = i. Since C# 5 foreach gets a fresh variable each lap, so that would print 123.'] },

      { q: ['EF Core, ленивая загрузка включена. Котов 200, у каждого свой хозяин. Сколько запросов уйдёт в базу?', 'EF Core with lazy loading on. 200 cats, each with an owner of their own. How many queries hit the database?'],
        code: 'var cats = db.Cats.ToList();\nforeach (var cat in cats)\n{\n  Console.WriteLine(cat.Owner.Name);\n}',
        a: ['201', '1', '2', '200'],
        why: ['Один запрос за котами и ещё по одному на каждого хозяина, в момент обращения к cat.Owner. На тесте с тремя котами незаметно, на проде страница думает. Лечит Include(c => c.Owner).',
          'One query for the cats, then one more per owner the moment cat.Owner is touched. With three test cats nobody notices, in production the page sits and thinks. Include(c => c.Owner) fixes it.'] }
    ],

    // 3. Сеньор
    [
      { q: ['На каждый запрос сервис создаёт new byte[200_000]. Почему растёт число сборок второго поколения?', 'Every request does new byte[200_000]. Why does the gen 2 collection count keep climbing?'],
        a: [['Большие объекты убирают только вместе с gen 2', 'Large objects are only cleaned up with gen 2'], ['Без Dispose массив ждёт финализатора', 'Without Dispose the array waits for a finalizer'], ['Серверный сборщик всегда начинает со второго поколения', 'The server GC always starts with gen 2'], ['Массив переезжает из поколения в поколение', 'The array moves up from generation to generation']],
        why: ['Всё от 85 000 байт .NET кладёт в кучу больших объектов. Быстрой сборки у неё нет: кончился её бюджет, и сборщик запускает полную, gen 2. Dispose ни при чём, у массива его нет. Бери буфер напрокат: ArrayPool<byte>.Shared.Rent(200_000).',
          'Anything of 85,000 bytes or more goes to the large object heap. It has no quick collection: once its budget runs out, the GC does a full one, gen 2. Dispose is beside the point, arrays have none. Rent the buffer: ArrayPool<byte>.Shared.Rent(200_000).'] },

      { q: ['ASP.NET Core. Пришла волна запросов: ответ идёт десять секунд, а процессор скучает. Почему?', 'ASP.NET Core. A wave of requests: each reply takes ten seconds while the CPU is bored. Why?'],
        code: 'app.MapGet("/cats/{id}", (int id) =>\n{\n  var cat = repo.GetAsync(id).Result;\n  return Results.Ok(cat);\n});',
        a: [['Потоки пула стоят на .Result, новых не хватает', 'Pool threads are stuck on .Result and run short'], ['Дедлок: продолжение ждёт, пока освободится контекст запроса', 'Deadlock: the continuation waits for the request context'], ['Сборщик мусора остановил все потоки', 'The garbage collector has paused every thread'], ['Kestrel обслуживает запросы по одному', 'Kestrel serves requests one at a time']],
        why: ['Контекста синхронизации в ASP.NET Core нет, так что вечного дедлока не будет. Пул голодает: данные уже пришли, а продолжить некому, и новые потоки он добавляет понемногу. Лечит await до самого верха.',
          'ASP.NET Core has no synchronization context, so there’s no eternal deadlock. The pool is starving: the data is back, but no thread is free to go on, and new ones are added slowly. Use await all the way up.'] },

      { q: ['Пока в канале есть коты, всё работает. Стоит подождать, и летит InvalidOperationException. Какая строка виновата?', 'It works while the channel has cats in it. Once it has to wait, InvalidOperationException. Which line is to blame?'],
        code: '// door is a ChannelReader<Cat>\nValueTask<Cat> job = door.ReadAsync();\nif (!job.IsCompleted)\n  log.Info("waiting for a cat");\nCat cat = await job;\nbowl.Fill(cat);\nCat last = await job;\nbowl.Wash(last);',
        line: 7,
        why: ['ValueTask ждут один раз. Готовый ответ лежит прямо в нём, и второй await случайно проходит. Если же пришлось ждать, объект за ним уже занят другой операцией. Сохрани результат в переменную или возьми AsTask().',
          'A ValueTask is awaited once. A ready answer sits right inside it, so a second await happens to work. If it had to wait, the object behind it has moved on to another operation. Keep the result or call AsTask().'] },

      { q: ['EF Core. В таблице один кот, жизней у него 9. Что выведет код?', 'EF Core. One cat in the table, with 9 lives. What does this print?'],
        code: 'var cat = await db.Cats.FirstAsync();\nawait db.Cats.ExecuteUpdateAsync(s =>\n  s.SetProperty(c => c.Lives, 8));\nvar same = await db.Cats.FirstAsync();\nConsole.WriteLine(same.Lives);',
        a: ['9', '8', '0', ['Ничего: DbUpdateConcurrencyException', 'Nothing: DbUpdateConcurrencyException']],
        why: ['ExecuteUpdate меняет базу мимо контекста. Второй запрос привозит 8, но контекст узнаёт кота по ключу и отдаёт уже знакомый объект со старым числом. Помогут AsNoTracking() или свежий DbContext.',
          'ExecuteUpdate changes the database behind the context’s back. The second query does bring 8, but the context recognizes the cat by key and returns the object it already has. Use AsNoTracking() or a fresh DbContext.'] },

      { q: ['Парсер без лишних копий, только вот не компилируется. На какую строку укажет компилятор?', 'A parser with no needless copies, except it won’t compile. Which line will the compiler point at?'],
        code: 'class Packet\n{\n  readonly Memory<byte> body;\n  readonly Span<byte> head;\n\n  public Packet(byte[] data)\n  {\n    body = data.AsMemory(4);\n    head = data.AsSpan(0, 4);\n  }\n}',
        line: 4,
        why: ['Span умеет смотреть прямо на стек метода, поэтому ему самому разрешено жить только на стеке. Поле класса лежит в куче и может пережить метод. Храни Memory<byte>, а Span бери на месте: body.Span. Или сделай Packet ref struct.',
          'A Span may point straight at a method’s stack, so it is only allowed to live on the stack itself. A class field sits on the heap and can outlive the method. Store Memory<byte> and take a Span on the spot: body.Span. Or make Packet a ref struct.'] },

      { q: ['Конструктор Door занимает COM-порт. Два потока разом позвали Get(7), и один получил «порт занят». Почему?', 'Door’s constructor grabs a serial port. Two threads called Get(7) at once, and one got “port is busy”. Why?'],
        code: 'readonly ConcurrentDictionary<\n  int, Door> doors = new();\n\nDoor Get(int id) => doors.GetOrAdd(\n  id, n => new Door(n));',
        a: [['GetOrAdd зовёт фабрику без замка, и сработала она дважды', 'GetOrAdd runs the factory without a lock, so it ran twice'], ['ConcurrentDictionary безопасен для чтения, но не для записи', 'ConcurrentDictionary is safe for reads but not for writes'], ['Второй поток увидел ключ раньше, чем готово значение', 'The second thread saw the key before the value was ready'], ['GetOrAdd держит у каждого потока свою копию словаря', 'GetOrAdd keeps a separate copy of the dictionary per thread']],
        why: ['Сам словарь цел, в нём останется одна дверь. Но фабрику GetOrAdd зовёт вне замка, и пока ключа нет, её могут запустить оба потока. Храни Lazy<Door>: обёрток может выйти две, но порт откроют один раз.',
          'The dictionary itself is fine, and one door stays in it. But GetOrAdd calls the factory outside its lock, and while the key is missing both threads can run it. Store Lazy<Door>: two wrappers may appear, but the port opens once.'] },

      { q: ['Метод библиотеки зовут из окна WPF. Когда код после второго await вернётся в поток окна?', 'A WPF window calls this library method. When does the code after the second await run on the UI thread?'],
        code: 'async Task<Cat> LoadAsync(int id)\n{\n  var key = await cache.FindAsync(id)\n    .ConfigureAwait(false);\n  var cat = await db.LoadAsync(key);\n  return cat;\n}',
        a: [['Если кэш ответил сразу и ждать не пришлось', 'If the cache answered at once, with nothing to wait for'], ['Никогда: настройка действует до конца метода', 'Never: the setting holds until the method ends'], ['Всегда: второй await заново находит поток окна', 'Always: the second await finds the UI thread again'], ['Если база ответила раньше кэша', 'If the database answered before the cache']],
        why: ['Готовую задачу await проскакивает без переключений: код всё ещё в потоке окна, и второй await его запомнит. Добавь чей-нибудь .Result, и выйдет дедлок. В библиотеке ConfigureAwait(false) ставят у каждого await.',
          'await walks right past a finished task: the code is still on the UI thread, and the second await remembers it. Add somebody’s .Result, and you have a deadlock. In a library every await gets ConfigureAwait(false).'] },

      { q: ['.NET 8, один static HttpClient. Сервис переехал, DNS обновили, а запросы сутки идут на старый сервер. Почему?', '.NET 8, one static HttpClient. A service moved, DNS was updated, yet all day requests go to the old server. Why?'],
        a: [['Соединение в пуле живёт и DNS больше не спрашивает', 'The pooled connection lives on and never asks DNS again'], ['HttpClient узнаёт адрес один раз, когда его создают', 'HttpClient looks the address up just once, when it’s created'], ['.NET хранит ответ DNS до перезапуска процесса', '.NET keeps the DNS answer until the process restarts'], ['Заголовок Host закреплён за старым адресом', 'The Host header is tied to the old address']],
        why: ['Адрес спрашивают, когда открывают соединение, а занятое живёт сколько угодно. Задай PooledConnectionLifetime или возьми IHttpClientFactory. Новый HttpClient на каждый запрос хуже: так кончаются порты.',
          'The address is looked up when a connection opens, and a busy one lives as long as it likes. Set PooledConnectionLifetime or use IHttpClientFactory. A new HttpClient per request is worse: that’s how ports run out.'] }
    ]
  ]
});
