Quiz.add({
  id: 'go',
  name: 'Go',
  mark: 'GO',
  color: '#00add8',
  levels: [

    // 0. Котёнок
    [
      { q: ['Что выведет код?', 'What does this print?'],
        code: 'var name string\nfmt.Println("[" + name + "]")',
        a: ['[]', '[nil]', '[undefined]', ['Ошибку: у name нет значения', 'An error: name has no value']],
        why: ['В Go переменная никогда не бывает без значения: строка начинается с "", число с 0, bool с false. nil у строк не бывает.',
          'In Go a variable always has a value: a string starts as "", a number as 0, a bool as false. Strings are never nil.'] },

      { q: ['Почему Go отказывается это собирать?', 'Why does Go refuse to build this?'],
        code: 'func main() {\n  cats := 3\n  fmt.Println("meow")\n}',
        a: [['Переменная cats не используется', 'The variable cats is never used'], ['У переменной cats не указан тип', 'The variable cats has no type'], ['В конце строк нужны точки с запятой', 'The lines need semicolons at the end'], ['main должна что-то вернуть', 'main has to return something']],
        why: ['Неиспользуемая переменная внутри функции для Go ошибка: declared and not used. С ненужным import то же самое. Первую неделю бесит, потом спасает от опечаток.',
          'To Go an unused variable inside a function is an error: declared and not used. An extra import gets the same treatment. Annoying in week one, a lifesaver against typos later.'] },

      { q: ['Как взять последнего кота из среза cats?', 'How do you get the last cat from the slice cats?'],
        a: ['cats[len(cats)-1]', 'cats[-1]', 'cats[len(cats)]', 'cats.get(len(cats) - 1)'],
        why: ['Номера идут с нуля, поэтому у последнего он на единицу меньше длины. Отрицательных номеров, как в Python, в Go нет: cats[-1] даже не соберётся.',
          'Indexes start at zero, so the last one is the length minus one. Go has no negative indexes like Python does: cats[-1] will not even compile.'] },

      { q: ['Код не собирается. В какой строке ошибка?', 'This will not compile. Which line is wrong?'],
        code: 'cats := []string{"Murzik", "Barsik"}\nappend(cats, "Ryzhik")\nfmt.Println(len(cats))',
        line: 2,
        why: ['append возвращает новый срез, и его нужно сохранить: cats = append(cats, "Ryzhik"). Просто выбросить результат Go не позволит.',
          'append returns a new slice, and you have to keep it: cats = append(cats, "Ryzhik"). Go will not let you throw the result away.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: 'food := map[string]int{"murzik": 3}\nfmt.Println(food["barsik"])',
        a: ['0', 'nil', ['Пустую строку', 'An empty line'], ['Ничего: программа упадёт', 'Nothing: the program crashes']],
        why: ['Нет такого ключа, значит, вернётся нулевое значение: для int это 0. Есть ли ключ на самом деле, скажет вторая переменная: n, ok := food["barsik"].',
          'No such key, so you get the zero value, which is 0 for int. To learn whether the key is really there, ask for a second value: n, ok := food["barsik"].'] },

      { q: ['Должны печататься клички, а выходит 0 и 1. В какой строке ошибка?', 'It should print the names but prints 0 and 1. Which line is wrong?'],
        code: 'cats := []string{"Murzik", "Barsik"}\nfor cat := range cats {\n  fmt.Println(cat)\n}',
        line: 2,
        why: ['range отдаёт сначала номер, потом значение. Если переменная одна, ей достаётся номер. Нужно так: for _, cat := range cats.',
          'range hands out the index first, then the value. With a single variable you get just the index. Write it like this: for _, cat := range cats.'] },

      { q: ['strconv.Atoi возвращает число и ошибку. Как взять только число?', 'strconv.Atoi returns a number and an error. How do you take only the number?'],
        a: ['n, _ := strconv.Atoi(s)', 'n := strconv.Atoi(s)', 'n := strconv.Atoi(s)[0]', 'var n int = strconv.Atoi(s)'],
        why: ['Сколько значений функция вернула, столько и надо принять, а лишнее отправить в подчёркивание. Но ошибку лучше проверить: в s вполне могут прислать «три».',
          'You have to accept as many values as the function returns, and the underscore takes the ones you don’t need. Better to check the error, though: s may well say “three”.'] },

      { q: ['В Go нет while. Как записать «пока голоден, корми»?', 'Go has no while. How do you write “while hungry, feed”?'],
        a: ['for hungry { feed() }', 'loop hungry { feed() }', 'if hungry { feed() }', 'do { feed() } until !hungry'],
        why: ['Цикл в Go один на все случаи: for. С одним условием он работает как while, а совсем без условия крутится, пока не встретит break или return.',
          'Go has one loop for everything: for. With a single condition it works like while, and with no condition at all it spins until it meets a break or a return.'] }
    ],

    // 1. Джун
    [
      { q: ['Что выведет код?', 'What does this print?'],
        code: 'cats := []string{"Tom", "Kit", "Leo"}\ntop := cats[:2]\ntop = append(top, "Max")\nfmt.Println(cats)',
        a: ['[Tom Kit Max]', '[Tom Kit Leo]', '[Tom Kit Leo Max]', '[Tom Kit]'],
        why: ['top смотрит в тот же массив, и место в нём ещё есть, поэтому append записал Max прямо поверх Leo. Отдельный срез даёт slices.Clone(cats[:2]).',
          'top looks at the same array, and there is still room in it, so append wrote Max right over Leo. For a separate slice use slices.Clone(cats[:2]).'] },

      { q: ['Программа падает с паникой. На какой строке?', 'The program panics. On which line?'],
        code: 'var bowls map[string]int\nfmt.Println(bowls["murzik"])\nbowls["murzik"] = 3\nfmt.Println(len(bowls))',
        line: 3,
        why: ['После var без make в bowls лежит nil. Читать из такой map можно, получится 0, а запись паникует. Сначала создай её: bowls = make(map[string]int).',
          'After a var with no make, bowls is nil. You can read from such a map and get 0, but writing to it panics. Create it first: bowls = make(map[string]int).'] },

      { q: ['Файла нет, а программа пишет «invalid argument». В какой строке потеряли настоящую причину?', 'The file is missing, but the program says “invalid argument”. Which line lost the real reason?'],
        code: 'func size() (int, error) {\n  f, _ := os.Open("cats.txt")\n  defer f.Close()\n  data, err := io.ReadAll(f)\n  if err != nil {\n    return 0, err\n  }\n  return len(data), nil\n}',
        line: 2,
        why: ['os.Open честно ответил «no such file», но ответ выбросили в подчёркивание. Дальше читали из nil, отсюда странное сообщение. Проверяй err сразу, пока он говорит правду.',
          'os.Open honestly said “no such file”, and the answer went into the underscore. Then the code read from nil, hence the odd message. Check err right away, while it still tells the truth.'] },

      { q: ['Что выведет программа?', 'What does this program print?'],
        code: 'func main() {\n  for i := 1; i <= 3; i++ {\n    defer fmt.Print(i, " ")\n  }\n  fmt.Print("done ")\n}',
        a: ['done 3 2 1', 'done 1 2 3', '1 2 3 done', '3 2 1 done'],
        why: ['defer ждёт выхода из функции, а конец витка цикла ему не указ. Отложенные вызовы лежат стопкой, последний выполнится первым. Поэтому файлы в цикле так не закрывают: открыты будут все сразу.',
          'defer waits for the function to end, and the end of a loop pass means nothing to it. Deferred calls pile up, and the last one runs first. So don’t close files this way in a loop: they all stay open.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: 'type Cat struct {\n  name string\n  Age  int\n}\ncat := Cat{name: "Murzik", Age: 3}\nb, _ := json.Marshal(cat)\nfmt.Println(string(b))',
        a: ['{"Age":3}', '{"name":"Murzik","Age":3}', '{"name":"","Age":3}', ['Ошибку: поле name закрыто', 'An error: name is private']],
        why: ['Поле с маленькой буквы видно только внутри своего пакета, и json его молча пропускает. Пиши Name с большой, а имя в ответе задай тегом `json:"name"`.',
          'A lowercase field is visible only inside its own package, so json silently skips it. Write Name with a capital and set the output name with a tag: `json:"name"`.'] },

      { q: ['Кота покормили дважды. Что выведет код?', 'The cat was fed twice. What does this print?'],
        code: 'type Cat struct{ food int }\n\nfunc (c Cat) Feed() { c.food++ }\n\nfunc main() {\n  tom := Cat{}\n  tom.Feed()\n  tom.Feed()\n  fmt.Println(tom.food)\n}',
        a: ['0', '2', '1', ['Ошибку сборки', 'A compile error']],
        why: ['Feed получает копию кота и кормит её. Копия сыта, Tom голоден. Чтобы менять самого кота, нужен указатель: func (c *Cat) Feed().',
          'Feed gets a copy of the cat and feeds that. The copy is full, Tom is hungry. To change the real cat you need a pointer: func (c *Cat) Feed().'] },

      { q: ['Напечаталось только bye, кот не мяукнул. Почему?', 'It printed only bye, the cat never meowed. Why?'],
        code: 'func main() {\n  go fmt.Println("meow")\n  fmt.Println("bye")\n}',
        a: [['main закончилась, не дождавшись горутины', 'main ended without waiting for the goroutine'], ['go работает только с func() { … }()', 'go only works with func() { … }()'], ['Два Println не могут печатать сразу', 'Two Printlns cannot print at once'], ['Горутины выводят текст в stderr', 'Goroutines print to stderr']],
        why: ['Когда заканчивается main, заканчивается всё, и ждать горутины никто не станет. Изредка кот успевает. Чтобы успевал всегда, жди явно: sync.WaitGroup или канал.',
          'When main ends, everything ends, and nobody waits for goroutines. Once in a while the cat makes it. To make it every time, wait on purpose: a sync.WaitGroup or a channel.'] },

      { q: ['Печатает то 981, то 994. Что укажет на виноватую строку?', 'It prints 981, then 994. What will point at the guilty line?'],
        code: 'count := 0\nfor i := 0; i < 1000; i++ {\n  go func() { count++ }()\n}\ntime.Sleep(time.Second)\nfmt.Println(count)',
        a: ['go run -race .', 'go vet .', 'go build -gcflags=-m .', 'gofmt -d .'],
        why: ['count++ это три шага: прочитать, прибавить, записать. Две горутины читают одно и то же число, и одно прибавление теряется. -race ловит такое на ходу и показывает строку. Чинят через atomic или мьютекс.',
          'count++ is three steps: read, add, write. Two goroutines read the same number, and one increment is lost. -race catches this live and shows the line. The fix is atomic or a mutex.'] }
    ],

    // 2. Мидл
    [
      { q: ['Всё прошло хорошо. Чему равно feed() == nil?', 'Nothing went wrong. What is feed() == nil?'],
        code: 'type CatErr struct{}\n\nfunc (*CatErr) Error() string {\n  return "hungry"\n}\n\nfunc feed() error {\n  var e *CatErr\n  return e\n}',
        a: ['false', 'true', ['Паника: e равна nil', 'A panic: e is nil'], ['Код не соберётся: типы разные', 'It won’t compile: the types differ']],
        why: ['Интерфейс хранит пару: тип и значение. Тип *CatErr в ней уже есть, значит, error не nil, и проверка err != nil сработает на пустом месте. В конце возвращай голый nil.',
          'An interface holds a pair: a type and a value. The type *CatErr is already in there, so the error is not nil, and err != nil fires over nothing. Return a plain nil at the end.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: 'ch := make(chan int, 2)\nch <- 7\nclose(ch)\nfmt.Println(<-ch)\nfmt.Println(<-ch)',
        a: [['7 и 0', '7 and 0'], ['7 и панику: канал закрыт', '7 and a panic: the channel is closed'], ['7, а потом зависнет', '7, then it hangs'], ['Сразу панику: 7 ещё не забрали', 'A panic at once: 7 was not taken yet']],
        why: ['Закрытый канал сначала отдаёт остаток, а потом сколько угодно нулей. Отличить такой ноль от данных помогает v, ok := <-ch. Паникуют запись в закрытый канал и повторный close.',
          'A closed channel first hands over what is left, then zeros without end. v, ok := <-ch tells such a zero from real data. What panics is sending to a closed channel or closing it twice.'] },

      { q: ['stop уже закрыт, а в jobs полно задач. Что сделает цикл?', 'stop is already closed, and jobs is full of work. What does the loop do?'],
        code: 'for {\n  select {\n  case <-stop:\n    return\n  case job := <-jobs:\n    run(job)\n  }\n}',
        a: [['Может взять ещё несколько задач', 'It may take a few more jobs'], ['Выйдет сразу: stop стоит первым', 'It returns at once: stop comes first'], ['Сначала разберёт все задачи', 'It finishes all the jobs first'], ['Запаникует: stop закрыт', 'It panics: stop is closed']],
        why: ['Когда готовы сразу несколько case, select выбирает наугад, порядок строк не важен. Если остановка важнее, проверь stop ещё раз перед run(job), отдельным select с default.',
          'When several cases are ready, select picks one at random, and the order of lines does not matter. If stopping matters more, check stop again before run(job) in a select of its own with a default.'] },

      { q: ['Программа выходит, накормив не всех. Какая строка виновата?', 'The program exits before every cat is fed. Which line is to blame?'],
        code: 'var wg sync.WaitGroup\nfor _, cat := range cats {\n  go func(name string) {\n    wg.Add(1)\n    defer wg.Done()\n    feed(name)\n  }(cat)\n}\nwg.Wait()',
        line: 4,
        why: ['Горутины ещё не начались, а main уже дошла до Wait: счётчик ноль, ждать некого. Add ставят до go. С Go 1.25 проще: wg.Go(func() { feed(cat) }), а go vet такую ошибку видит.',
          'The goroutines have not started yet, and main is already at Wait: the counter is zero, nobody to wait for. Call Add before go. Since Go 1.25 there is wg.Go(func() { feed(cat) }), and go vet spots this bug.'] },

      { q: ['Сколько проработает программа?', 'How long will this run?'],
        code: 'ctx, cancel := context.WithTimeout(\n  context.Background(), time.Second)\ndefer cancel()\ntime.Sleep(5 * time.Second)\nfmt.Println(ctx.Err())',
        a: [['Около 5 секунд', 'About 5 seconds'], ['Около 1 секунды', 'About 1 second'], ['Около 6 секунд', 'About 6 seconds'], ['Меньше секунды: контекст пуст', 'Under a second: the context is empty']],
        why: ['Контекст никого не прерывает. Через секунду он закроет ctx.Done(), а заметить это должен сам код: select, запрос с ctx, драйвер базы. time.Sleep о контексте ничего не знает.',
          'A context interrupts nobody. After a second it closes ctx.Done(), and the code has to notice that itself: a select, a request with ctx, a database driver. time.Sleep knows nothing about contexts.'] },

      { q: ['Кота нет в базе, а вместо 404 уходит 500. В какой строке потеряли ошибку?', 'The cat is not in the database, but users get 500 instead of 404. Which line lost the error?'],
        code: 'func load(id int) error {\n  if err := find(id); err != nil {\n    return fmt.Errorf("db: %v", err)\n  }\n  return nil\n}\n\n// handler: load(id) returned err\nif errors.Is(err, sql.ErrNoRows) {\n  return 404\n}\nreturn 500',
        line: 3,
        why: ['%v превращает ошибку в обычный текст, и errors.Is уже не найдёт внутри ErrNoRows. Нужен %w: он добавит слова, но сохранит саму ошибку. Сравнение через == после обёртки тоже не сработает.',
          '%v turns the error into plain text, so errors.Is can no longer find ErrNoRows inside. Use %w: it adds the words and keeps the original error. Comparing with == fails after wrapping too.'] },

      { q: ['work() идёт две секунды. Что напечатается в конце?', 'work() takes two seconds. What gets printed at the end?'],
        code: 'func main() {\n  t0 := time.Now()\n  defer fmt.Println(time.Since(t0))\n  work()\n}',
        a: [['Почти ноль', 'Almost zero'], ['Около двух секунд', 'About two seconds'], ['Текущее время', 'The current time'], ['Ничего: main уже вышла', 'Nothing: main has already returned']],
        why: ['Отложен только сам вызов, а аргументы посчитаны сразу, ещё до work(). Спрячь всё в функцию: defer func() { fmt.Println(time.Since(t0)) }(). go vet об этом предупредит.',
          'Only the call is deferred. Its arguments are worked out right away, before work(). Wrap it all in a function: defer func() { fmt.Println(time.Since(t0)) }(). go vet warns about this one.'] },

      { q: ['В go.mod стояло go 1.21, потом поставили go 1.22. Что выводил код и что выводит теперь?', 'go.mod said go 1.21, then it was bumped to go 1.22. What did this print, and what does it print now?'],
        code: 'var calls []func()\nfor i := 0; i < 3; i++ {\n  calls = append(calls, func() {\n    fmt.Print(i)\n  })\n}\nfor _, call := range calls {\n  call()\n}',
        a: [['333, теперь 012', '333, now 012'], ['012, теперь 333', '012, now 333'], ['333 и до, и после', '333 before and after'], ['012 и до, и после', '012 before and after']],
        why: ['Раньше i была одна на весь цикл, и к моменту вызова в ней лежало 3. Начиная с go 1.22 у каждого витка своя i. Решает строка в go.mod: старый проект и на новом компиляторе ведёт себя по-старому.',
          'There used to be one i for the whole loop, and by the time of the calls it was 3. From go 1.22 on, every pass has its own i. The line in go.mod decides: an old project behaves the old way even on a new compiler.'] }
    ],

    // 3. Сеньор
    [
      { q: ['Горутин на тысячу больше каждый час, процессор скучает. Какой профиль pprof покажет, где они застряли?', 'A thousand more goroutines every hour, and the CPU is idle. Which pprof profile shows where they are stuck?'],
        a: ['goroutine', 'profile (CPU)', 'heap', 'block'],
        why: ['goroutine снимает стеки всех живых горутин и складывает одинаковые вместе: виновники наверху толпой. CPU-профиль спящих не видит, а block записывает ожидание, только когда оно кончилось. В Go 1.27 есть и goroutineleak, там одни безнадёжные.',
          'goroutine takes the stacks of all live goroutines and groups the same ones, so the culprits sit on top in a crowd. The CPU profile misses sleepers, and block records a wait only once it is over. Go 1.27 adds goroutineleak: just the hopeless ones.'] },

      { q: ['Две горутины пишут в одну map, и Go это заметил. В обработчике есть recover(). Что будет?', 'Two goroutines write to one map, and Go notices. The handler has a recover(). What happens?'],
        a: [['Упадёт весь процесс', 'The whole process dies'], ['Упадёт один запрос, остальные живы', 'One request fails, the others live'], ['Одна из записей молча пропадёт', 'One of the writes silently disappears'], ['Вторая запись подождёт первую', 'The second write waits for the first']],
        why: ['Для Go это фатальная ошибка: recover() её не ловит, и вместе с виновным умирают все соседние запросы. Закрой map мьютексом, а тесты гоняй с -race, он предупредит раньше.',
          'To Go this is a fatal error: recover() cannot catch it, and every other request dies along with the guilty one. Guard the map with a mutex and run tests with -race, which warns you earlier.'] },

      { q: ['Под нагрузкой в ответах всплывают куски чужих страниц. Почему?', 'Under load, replies contain pieces of other people’s pages. Why?'],
        code: 'func render(c Cat) []byte {\n  b := pool.Get().(*bytes.Buffer)\n  defer pool.Put(b)\n  b.Reset()\n  page.Execute(b, c)\n  return b.Bytes()\n}',
        a: [['Буфер вернули в пул, а его байты ещё читают снаружи', 'The buffer is back in the pool while its bytes are in use'], ['sync.Pool без мьютекса выдаёт один буфер двоим', 'Without a mutex sync.Pool gives one buffer to two'], ['Сборщик мусора чистит пул посреди ответа', 'The garbage collector empties the pool mid-reply'], ['page.Execute нельзя звать из разных горутин', 'page.Execute is not safe to call concurrently']],
        why: ['b.Bytes() не копирует, срез смотрит в память буфера. После Put её берёт другой запрос и пишет поверх. Верни bytes.Clone(b.Bytes()) или отправь ответ раньше, чем отдашь буфер. Сам sync.Pool потокобезопасен, Execute у шаблона тоже.',
          'b.Bytes() does not copy, the slice points into the buffer’s memory. After Put another request takes it and writes over it. Return bytes.Clone(b.Bytes()), or reply before giving the buffer back. sync.Pool and a template’s Execute are safe to share.'] },

      { q: ['Go 1.24, контейнер с лимитом 2 CPU на 64-ядерном сервере. Нагрузка средняя, но ответы замирают на десятки мс. Почему?', 'Go 1.24, a container limited to 2 CPUs on a 64-core server. Load is moderate, yet replies freeze for tens of ms. Why?'],
        a: [['Толпа потоков разом сжигает квоту CPU и ждёт новую', 'A crowd of threads burns the CPU quota at once, then waits'], ['Лимит CPU снижает тактовую частоту ядер', 'A CPU limit lowers the clock speed of the cores'], ['Горутины привязаны к ядрам и ждут своё', 'Goroutines are pinned to cores and wait for theirs'], ['Go 1.24 умеет занимать только одно ядро', 'Go 1.24 can only use a single core']],
        why: ['Рантайм видит 64 ядра и держит до 64 потоков. Квота на 2 CPU сгорает в начале периода, и до следующего стоит весь процесс. Раньше GOMAXPROCS ставили руками. С go 1.25 в go.mod рантайм сам берёт его из лимита.',
          'The runtime sees 64 cores and runs up to 64 threads. The 2 CPU quota is gone early in the period, and the whole process stands still until the next one. People set GOMAXPROCS by hand. With go 1.25 in go.mod the runtime reads the limit itself.'] },

      { q: ['Сто горутин ходят в один сервис по HTTP/1.1. Тела дочитаны и закрыты, а соединения всё равно плодятся. Почему?', 'A hundred goroutines call one service over HTTP/1.1. Bodies are read and closed, yet new connections keep piling up. Why?'],
        code: '// runs in each of 100 goroutines\nfor url := range urls {\n  resp, err := http.Get(url)\n  if err != nil {\n    continue\n  }\n  io.Copy(io.Discard, resp.Body)\n  resp.Body.Close()\n}',
        a: [['На хост хранят лишь два свободных соединения', 'Only two idle connections per host are kept'], ['http.Get каждый раз заводит клиента со своим пулом', 'http.Get sets up a new client with its own pool every time'], ['Body.Close() рвёт соединение, даже если тело дочитано', 'Body.Close() cuts the connection even after a full read'], ['По HTTP/1.1 соединение живёт ровно один запрос', 'In HTTP/1.1 a connection lives for exactly one request']],
        why: ['Клиент у http.Get общий, и дочитанное тело возвращает соединение в пул. Но по умолчанию Transport держит на хост два свободных: лишние закрываются, а следующим запросам открывают новые. Подними MaxIdleConnsPerHost в своём Transport.',
          'http.Get shares one client, and a body read to the end puts the connection back in the pool. But by default Transport keeps two idle ones per host: the extras are closed, and the next requests open new ones. Raise MaxIdleConnsPerHost in your own Transport.'] },

      { q: ['Сработал таймаут. Что станет с горутиной, когда slow() закончит?', 'The timeout fired. What happens to the goroutine when slow() is done?'],
        code: 'ch := make(chan int)\ngo func() { ch <- slow() }()\nselect {\ncase n := <-ch:\n  return n, nil\ncase <-ctx.Done():\n  return 0, ctx.Err()\n}',
        a: [['Навсегда зависнет на записи: читать ch уже некому', 'It hangs on the send forever: nobody reads ch any more'], ['Её остановит отменённый контекст', 'The cancelled context stops it'], ['Её уберёт сборщик мусора вместе с ch', 'The garbage collector removes it along with ch'], ['Она запаникует: канал никто не читает', 'It panics: nobody reads the channel']],
        why: ['Без буфера запись ждёт читателя, а он уже ушёл. Ни контекст, ни сборщик мусора горутину не уберут. Хватит make(chan int, 1): ответ ляжет в буфер, и она спокойно закончится.',
          'With no buffer a send waits for a reader, and the reader has left. Neither the context nor the garbage collector will remove the goroutine. make(chan int, 1) is enough: the result lands in the buffer and it ends.'] },

      { q: ['От каждого файла храним 16 байт, а память растёт на размер файлов. Какая строка держит лишнее?', 'We keep 16 bytes of each file, but memory grows by the whole file. Which line holds on to the rest?'],
        code: 'func top(p string) ([]byte, error) {\n  data, err := os.ReadFile(p)\n  if err != nil {\n    return nil, err\n  }\n  n := min(16, len(data))\n  return data[:n], nil\n}',
        line: 7,
        why: ['Маленький срез смотрит в большой массив и держит его целиком, сборщик мусора ничего не отпустит. Верни копию: bytes.Clone(data[:n]). ReadFile не виноват: его память забрала бы ближайшая уборка.',
          'A small slice points into the big array and keeps all of it alive, so the garbage collector frees nothing. Return a copy: bytes.Clone(data[:n]). ReadFile is innocent: its memory would go at the next collection.'] },

      { q: ['Маленькие ответы читаются, большие обрываются: context canceled. Какая строка их обрывает?', 'Small replies are read fine, big ones break off: context canceled. Which line cuts them off?'],
        code: 'func open(req *http.Request) (\n  io.ReadCloser, error) {\n  ctx, stop := context.WithTimeout(\n    req.Context(), time.Minute)\n  defer stop()\n  resp, err := client.Do(\n    req.WithContext(ctx))\n  if err != nil {\n    return nil, err\n  }\n  return resp.Body, nil\n}',
        line: 5,
        why: ['Контекст управляет и чтением тела, а defer stop() отменяет его при выходе из open. Маленькое тело уже успело приехать, большое нет. Отдай stop вместе с телом или прочитай его внутри.',
          'The context also governs reading the body, and defer stop() cancels it as soon as open returns. A small body has already arrived, a big one has not. Hand stop back with the body, or read it inside.'] }
    ]
  ]
});
