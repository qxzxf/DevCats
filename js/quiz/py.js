Quiz.add({
  id: 'py',
  name: 'Python',
  mark: 'PY',
  color: '#4b8bbe',
  levels: [

    // 0. Котёнок
    [
      { q: ['Что выведет код?', 'What does this print?'],
        code: 'prices = [10, 20, 30, 40]\nprint(prices[1:3])',
        a: ['[20, 30]', '[10, 20, 30]', '[20, 30, 40]', '[10, 20]'],
        why: ['Счёт идёт с нуля, а правая граница в срез не входит: берём номера 1 и 2. Быстрая проверка: 3 - 1 = 2 элемента.',
          'Counting starts at zero and the right edge stays out, so you get items 1 and 2. Quick check: 3 - 1 = 2 items.'] },

      { q: ['Скрипт падает с IndexError. В какой строке ошибка?', 'The script dies with an IndexError. Which line has the bug?'],
        code: 'cats = ["Tom", "Vaska", "Murka"]\ncount = len(cats)\nfirst = cats[0]\nlast = cats[count]\nprint(first, last)',
        line: 4,
        why: ['Котов трое, а номера у них 0, 1 и 2, так что cats[3] не существует. Последнего берут через cats[count - 1] или просто cats[-1].',
          'There are three cats, numbered 0, 1 and 2, so cats[3] doesn’t exist. Take the last one with cats[count - 1] or simply cats[-1].'] },

      { q: ['Скрипт падает с KeyError. На какой строке?', 'The script dies with a KeyError. On which line?'],
        code: 'food = {"Murzik": 2, "Vaska": 1}\nfood["Barsik"] = 3\nprint(food["Murzik"])\nprint(food["Ryzhik"])',
        line: 4,
        why: ['Записать по новому ключу можно, строка 2 его просто создаёт. А прочитать ключ, которого нет, нельзя. Мягкий вариант: food.get("Ryzhik", 0).',
          'Writing to a new key just creates it, so line 2 is fine. Reading a key that isn’t there raises KeyError. The gentle way: food.get("Ryzhik", 0).'] },

      { q: ['Кот хочет есть. Что выведет код?', 'The cat is hungry. What does this print?'],
        code: 'meows = 3\nwhile meows > 0:\n  print("meow")\nprint("quiet")',
        a: [['meow без остановки', 'meow, without end'], ['meow три раза, потом quiet', 'meow three times, then quiet'], ['meow один раз, потом quiet', 'meow once, then quiet'], ['Только quiet', 'Only quiet']],
        why: ['Внутри цикла meows никто не уменьшает, и условие верно всегда. Не хватает строки meows -= 1. Соседи уже стучат по батарее.',
          'Nothing in the loop lowers meows, so the condition is always true. It needs meows -= 1. The neighbors are already knocking.'] },

      { q: ['Хозяин ввёл 3. Что напечатает print?', 'The owner types 3. What does print show?'],
        code: 'age = input("Cat age: ")\nprint(age * 7)',
        a: ['3333333', '21', '37', ['Ошибку TypeError', 'A TypeError']],
        why: ['input отдаёт строку, а строка * 7 повторяется семь раз. Сначала int(age), потом арифметика. Коту три миллиона лет, выглядит моложе.',
          'input returns a string, and a string * 7 repeats it seven times. Convert first: int(age). Three million years old, and he looks great.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: 'email = "Boss@Example.com"\nemail.lower()\nprint(email)',
        a: ['Boss@Example.com', 'boss@example.com', 'BOSS@EXAMPLE.COM', 'None'],
        why: ['Строки не меняются на месте. lower() вернул новую, её никто не сохранил, и она пропала. Нужно email = email.lower().',
          'Strings never change in place. lower() returned a new one, nobody kept it, and it is gone. You want email = email.lower().'] },

      { q: ['Сумма выходит 10 вместо 60. В какой строке ошибка?', 'The total comes out as 10 instead of 60. Which line has the bug?'],
        code: 'def total(prices):\n  s = 0\n  for p in prices:\n    s += p\n    return s\n\nprint(total([10, 20, 30]))',
        line: 5,
        why: ['return стоит внутри цикла и срабатывает на первом же проходе. Сдвинь его влево, вровень с for: в Python отступ и решает, где кончается блок.',
          'return is inside the loop, so the function leaves on the first pass. Move it left, level with for: in Python the indent decides where a block ends.'] },

      { q: ['Голод 9 из 10. Что выведет код?', 'Hunger is 9 out of 10. What does this print?'],
        code: 'hunger = 9\nif hunger > 3:\n  print("meow")\nelif hunger > 7:\n  print("MEOW")\nelse:\n  print("purr")',
        a: ['meow', 'MEOW', ['meow и MEOW', 'meow and MEOW'], 'purr'],
        why: ['Срабатывает первая верная ветка, до остальных Python не доходит. Самое строгое условие ставь первым: сначала > 7, потом > 3.',
          'The first true branch wins, and Python never reaches the others. Put the strictest check first: > 7, then > 3.'] }
    ],

    // 1. Джун
    [
      { q: ['Рыбу положили в корзину a. Что лежит в корзине b?', 'The fish went into cart a. What is in cart b?'],
        code: 'class Cart:\n  def __init__(self, items=[]):\n    self.items = items\n\na = Cart()\nb = Cart()\na.items.append("fish")\nprint(b.items)',
        a: ['[\'fish\']', '[]', 'None', 'AttributeError'],
        why: ['Список по умолчанию создаётся один раз, когда выполняется def, и достаётся всем. Пишут items=None, а пустой список заводят внутри функции.',
          'The default list is created once, when def runs, and everybody gets that same one. Write items=None and make an empty list inside.'] },

      { q: ['Запустили с аргументом admin, получили «go away». В какой строке ошибка?', 'Run with the argument admin, it says “go away”. Which line has the bug?'],
        code: 'import sys\n\nrole = sys.argv[1]\nprint("role:", role)\nif role is "admin":\n  print("welcome")\nelse:\n  print("go away")',
        line: 5,
        why: ['is спрашивает, тот же ли это объект, а сравнить надо значения, то есть ==. С короткими строками is иногда угадывает, и от этого только хуже. С версии 3.8 Python о таком предупреждает: SyntaxWarning. Оставь is для None.',
          'is asks whether it is the same object. To compare values you need ==. Short strings sometimes pass the is test by luck, which only hides the bug. Since 3.8 Python warns about it with a SyntaxWarning. Keep is for None.'] },

      { q: ['Копию доски сняли до хода, чтобы его отменить. Что выведет код?', 'The board was copied before the move, to undo it later. What does this print?'],
        code: 'board = [[".", "."], [".", "."]]\nundo = board.copy()\nboard[0][0] = "X"\nprint(undo[0][0])',
        a: ['X', '.', 'None', 'IndexError'],
        why: ['copy() скопировал только внешний список, строки доски остались общими. Отменять нечем. Копию на всю глубину делает copy.deepcopy(board).',
          'copy() duplicated only the outer list. The rows are still shared, so there is nothing to undo with. copy.deepcopy(board) copies all the way down.'] },

      { q: ['Нажали кнопку Мурзика. Что выведет код?', 'Someone presses Murzik’s button. What does this print?'],
        code: 'cats = ["Murzik", "Tom", "Vaska"]\npress = {}\nfor cat in cats:\n  press[cat] = lambda: print(cat)\n\npress["Murzik"]()',
        a: ['Vaska', 'Murzik', 'Tom', ['Ошибку: cat уже не существует', 'An error: cat no longer exists']],
        why: ['Лямбда помнит переменную cat, а значение берёт в момент вызова, когда цикл давно кончился на Vaska. Лечится так: lambda cat=cat: print(cat).',
          'The lambda remembers the variable cat and looks up its value when called. By then the loop has stopped at Vaska. Fix: lambda cat=cat: print(cat).'] },

      { q: ['Скрипт не останавливается по Ctrl+C. Какая строка виновата?', 'Ctrl+C won’t stop this script. Which line is to blame?'],
        code: 'import time\nfrom feeder import check_bowl\n\nwhile True:\n  try:\n    check_bowl()\n    time.sleep(60)\n  except:\n    print("error, retrying")',
        line: 8,
        why: ['Голый except ловит всё, даже KeyboardInterrupt, которым приходит Ctrl+C. Пиши except Exception, а лучше ту ошибку, которую правда ждёшь. И добавь паузу в except: сейчас при сбое цикл крутится без остановки и долбит кормушку.',
          'A bare except catches everything, even KeyboardInterrupt, which is how Ctrl+C arrives. Write except Exception, or better, the error you actually expect. And pause inside except too: right now a failure makes the loop spin and hammer the feeder nonstop.'] },

      { q: ['Что случится на третьей строке?', 'What happens on line 3?'],
        code: 'with open("log.txt", "w") as f:\n  f.write("meow")\n  raise ValueError("hairball")',
        a: [['Файл закроется, ошибка полетит дальше', 'The file closes, the error travels on'], ['Файл закроется, with погасит ошибку', 'The file closes, with eats the error'], ['Файл останется открытым', 'The file stays open'], ['Файл закроется пустым', 'The file closes empty']],
        why: ['with закрывает файл при любом выходе из блока, и записанное остаётся на диске. Сама ошибка никуда не девается, ловить её нужно снаружи.',
          'with closes the file however the block ends, and what was written stays written. The error itself doesn’t go anywhere, so catch it outside.'] },

      { q: ['Убираем пустые миски. Что выведет код?', 'Clearing away the empty bowls. What does this print?'],
        code: 'bowls = [0, 0, 5, 0]\nfor b in bowls:\n  if b == 0:\n    bowls.remove(b)\nprint(bowls)',
        a: ['[5, 0]', '[5]', '[0, 5, 0]', 'RuntimeError'],
        why: ['После remove список сдвинулся, а цикл шагнул на следующий номер и перепрыгнул соседа. Собери новый список: [b for b in bowls if b != 0].',
          'After remove the list shifts left while the loop moves on to the next position, so it jumps over a neighbor. Build a new list: [b for b in bowls if b != 0].'] },

      { q: ['Падает строка 3: times оказался None. А какую строку чинить?', 'Line 3 crashes because times is None. Which line needs the fix?'],
        code: 'times = [310, 45, 120]\ntimes = times.sort()\nfastest = times[0]\nprint("fastest:", fastest)',
        line: 2,
        why: ['sort() сортирует список на месте и возвращает None, его и записали в times. Пиши просто times.sort() или times = sorted(times).',
          'sort() sorts in place and returns None, and that None went into times. Write plain times.sort(), or times = sorted(times).'] }
    ],

    // 2. Мидл
    [
      { q: ['Что выведет код?', 'What does this print?'],
        code: 'names = ["Murzik", "Vaska"]\ncats = (n.upper() for n in names)\nprint("VASKA" in cats)\nprint("MURZIK" in cats)',
        a: [['True, потом False', 'True, then False'], ['True, потом True', 'True, then True'], ['False, потом False', 'False, then False'], ['TypeError на третьей строке', 'A TypeError on line 3']],
        why: ['Поиск Васьки прокрутил генератор до конца, Мурзик остался позади. Генератор проходят один раз. Для повторных проверок собери list или set.',
          'Looking for Vaska ran the generator to the end, and Murzik was already behind. A generator is a one-way trip. For repeated lookups build a list or a set.'] },

      { q: ['Декоратор надели на две страницы Flask. Вторая падает: endpoint «wrapper» уже занят. Чего не хватает?', 'Two Flask views wear this decorator. The second one fails: endpoint “wrapper” is taken. What is missing?'],
        code: 'def login_required(fn):\n  def wrapper(*args, **kwargs):\n    check_session()\n    return fn(*args, **kwargs)\n  return wrapper',
        a: [['@functools.wraps(fn) над wrapper', '@functools.wraps(fn) above wrapper'], ['@staticmethod над wrapper', '@staticmethod above wrapper'], ['nonlocal fn первой строкой wrapper', 'nonlocal fn as the first line of wrapper'], ['Скобок при вызове: @login_required()', 'Parentheses: @login_required()']],
        why: ['Без wraps каждая обёрнутая функция зовётся wrapper, а Flask различает страницы по имени функции. Заодно wraps вернёт docstring и нормальные имена в логах.',
          'Without wraps every decorated function is called wrapper, and Flask tells views apart by function name. wraps also brings back the docstring and sane names in logs.'] },

      { q: ['CPython с GIL. Восемь потоков ускорили загрузку фото в 8 раз, а их разбор на чистом Python нисколько. Почему?', 'CPython with the GIL. Eight threads sped up photo downloads 8 times and pure Python parsing not at all. Why?'],
        a: [['Пока поток ждёт сеть, GIL свободен', 'A thread waiting on the network frees the GIL'], ['У каждого сетевого потока свой GIL', 'Each network thread has its own GIL'], ['Потоки с сетью живут в отдельных процессах', 'Threads doing network I/O run as separate processes'], ['Разбор упирается в скорость памяти', 'Parsing is limited by memory speed']],
        why: ['Байткод исполняет один поток за раз, но на время ожидания сети, диска или sleep он отпускает GIL. Чтобы считать на всех ядрах, берут процессы.',
          'Only one thread runs bytecode at a time, but while it waits for network, disk or sleep it lets the GIL go. To compute on every core, use processes.'] },

      { q: ['Что выведет код, по порядку?', 'What does this print, in order?'],
        code: 'class Cat:\n  def say(self): print("cat")\nclass Loud(Cat):\n  def say(self):\n    print("loud")\n    super().say()\nclass Fat(Cat):\n  def say(self): print("fat")\nclass Murzik(Loud, Fat): pass\n\nMurzik().say()',
        a: ['loud, fat', 'loud, cat', 'loud, fat, cat', 'loud'],
        why: ['super() идёт по цепочке самого объекта: Murzik, Loud, Fat, Cat. После Loud в ней Fat, а он дальше никого не зовёт. Цепочка лежит в Murzik.__mro__.',
          'super() follows the chain of the actual object: Murzik, Loud, Fat, Cat. After Loud comes Fat, and Fat calls nobody. The chain is in Murzik.__mro__.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: 'class Point:\n  __slots__ = ("x", "y")\n\nclass Pixel(Point):\n  pass\n\np = Pixel()\np.color = "red"\nprint(p.color)',
        a: ['red', 'AttributeError', 'None', 'TypeError'],
        why: ['Наследник без своего __slots__ снова получает __dict__, а с ним любые атрибуты и прежний расход памяти. Объявлять __slots__ нужно в каждом классе цепочки.',
          'A subclass without its own __slots__ gets a __dict__ back, along with any attribute you like and the old memory bill. Every class in the chain has to declare __slots__.'] },

      { q: ['Модуль только импортируют, котов ещё нет. Что будет?', 'The module is only being imported, no cats yet. What happens?'],
        code: 'from dataclasses import dataclass\n\n@dataclass\nclass Cat:\n  name: str\n  toys: list = []',
        a: [['ValueError: значение по умолчанию изменяемое', 'A ValueError about a mutable default'], ['Ничего, но toys будет один на всех котов', 'Nothing, but all cats will share one toys list'], ['Ничего, у каждого кота будет свой список', 'Nothing, and each cat will get its own list'], ['TypeError: list нельзя в аннотации', 'A TypeError: list is not a valid annotation']],
        why: ['dataclass видит список в значении по умолчанию и отказывается сразу, пока коты не начали делить игрушки. Нужно field(default_factory=list).',
          'dataclass spots the list default and refuses right away, before the cats start sharing toys. Use field(default_factory=list).'] },

      { q: ['scale.read() бросает ошибку, а weigh молча отдаёт None. Какая строка прячет ошибку?', 'scale.read() raises, yet weigh quietly returns None. Which line hides the error?'],
        code: 'def weigh(cat):\n  scale = connect()\n  kg = None\n  try:\n    kg = scale.read(cat)\n  finally:\n    scale.close()\n    return kg',
        line: 8,
        why: ['return внутри finally выбрасывает летящее исключение, будто его не было. В finally оставляй только уборку, а return ставь после блока. Python 3.14 о таком уже предупреждает.',
          'A return inside finally throws away the exception in flight as if it never happened. Keep finally for cleanup and put the return after the block. Python 3.14 already warns about it.'] },

      { q: ['Отчёты давно отработали, а память занята. Какая строка их не отпускает?', 'The reports are done, but their memory never comes back. Which line holds on to them?'],
        code: 'from functools import lru_cache\n\nclass Report:\n  def __init__(self, rows):\n    self.rows = rows\n\n  @lru_cache(maxsize=None)\n  def total(self):\n    return sum(self.rows)',
        line: 7,
        why: ['Кэш один на весь класс и хранит аргументы вызова, а первый из них self. Пока жив кэш, жив каждый отчёт со всеми строками. Для такого метода есть cached_property.',
          'The cache belongs to the class and keeps the call arguments, the first of which is self. While it lives, so does every report. For a method like this use cached_property.'] }
    ],

    // 3. Сеньор
    [
      { q: ['Наплыв регистраций, и замирает весь сервис, даже /health. Какая строка держит цикл событий?', 'A wave of sign-ups freezes the whole service, even /health. Which line blocks the event loop?'],
        code: 'async def sign_up(req):\n  name = req.name.strip()\n  raw = req.password.encode()\n  salt = bcrypt.gensalt()\n  pw = bcrypt.hashpw(raw, salt)\n  await db.save(name, pw)\n  await mail.welcome(name)\n  return {"ok": True}',
        line: 5,
        why: ['bcrypt медленный нарочно: около четверти секунды процессора на пароль, и всё в потоке цикла событий. Остальные ждут. Хеш уносят в поток: await asyncio.to_thread(…).',
          'bcrypt is slow on purpose: about a quarter second of CPU per password, all of it on the event loop’s thread while everyone else waits. Move it out: await asyncio.to_thread(…).'] },

      { q: ['metrics упала раньше, чем закончили остальные. Что станет с charge?', 'metrics fails before the others finish. What happens to charge?'],
        code: 'async with TaskGroup() as tg:\n  tg.create_task(charge(order))\n  tg.create_task(receipt(order))\n  tg.create_task(metrics(order))',
        a: [['Её отменят на том await, где она ждёт', 'It gets cancelled at the await it’s waiting on'], ['Доработает, а ошибка всплывёт в конце', 'It finishes, and the error surfaces at the end'], ['Продолжит в фоне, ошибка всплывёт сразу', 'It runs on in the background, the error surfaces now'], ['Ничего: ошибка останется в своей задаче', 'Nothing: the error stays inside its own task']],
        why: ['Первая ошибка отменяет всю группу, а деньги при этом могли уже уйти. Метрики и оплату в одну группу не кладут. С gather соседи доработали бы в фоне.',
          'The first error cancels the whole group, and the money may already be gone. Don’t group metrics with payments. With gather the others would keep running in the background.'] },

      { q: ['Сервис не перезапускали, но изредка письмо обрывается на полпути. Чем опасна строка 3?', 'Nobody restarted the service, yet now and then an email dies halfway. What is wrong with line 3?'],
        code: 'async def on_adopt(cat):\n  await db.save(cat)\n  asyncio.create_task(mail(cat))\n  return "ok"',
        a: [['Задачу без ссылок может удалить сборщик мусора', 'A task nobody references may be garbage collected'], ['Без await корутина не запустится', 'Without await the coroutine never starts'], ['После return цикл отменит задачу', 'The loop cancels the task after return'], ['create_task уносит письмо в другой поток', 'create_task moves the email to another thread']],
        why: ['Цикл событий держит на задачи только слабые ссылки. Если задачу никто не сохранил, сборщик вправе убрать её посреди await. Клади её в set, пока не закончит.',
          'The event loop keeps only weak references to tasks. If nobody else holds one, the collector may take it in the middle of an await. Keep it in a set until it is done.'] },

      { q: ['Что выведет код?', 'What does this print?'],
        code: 'class Price:\n  def __get__(self, obj, cls):\n    return 100\n\nclass Fish:\n  price = Price()\n\ncod = Fish()\ncod.price = 5\nprint(cod.price)',
        a: ['5', '100', 'AttributeError', 'RecursionError'],
        why: ['У Price нет __set__, поэтому 5 легло в __dict__ объекта, а он важнее такого дескриптора. На этом стоит functools.cached_property. С __set__ победил бы дескриптор.',
          'Price has no __set__, so 5 lands in the instance __dict__, which outranks such a descriptor. functools.cached_property is built on this. With __set__ the descriptor would win.'] },

      { q: ['run() вернулась, а гигабайтный data всё ещё в памяти. Какая строка его держит?', 'run() has returned, but the gigabyte of data is still in memory. Which line keeps it alive?'],
        code: 'class Job:\n  def run(self):\n    self.error = None\n    data = load_big_file()\n    try:\n      process(data)\n    except Exception as e:\n      self.error = e',
        line: 8,
        why: ['Исключение несёт __traceback__, тот держит кадр run() со всеми локальными, включая data и self. Вышел ещё и цикл ссылок, ждать придётся сборщика. Храни текст из traceback.format_exc(): один str(e) бывает пустым, скажем у TimeoutError.',
          'The exception carries __traceback__, which holds the run() frame and its locals, data and self included. That is a reference cycle too, so it waits for the collector. Store the text of traceback.format_exc(): str(e) alone can be empty, as with TimeoutError.'] },

      { q: ['С fork код печатал [300, 600]. Что будет теперь, со spawn?', 'With fork this printed [300, 600]. What happens now, with spawn?'],
        code: 'import multiprocessing as mp\nrates = {}\n\ndef pay(hours):\n  return hours * rates["cat"]\n\nif __name__ == "__main__":\n  rates["cat"] = 300\n  mp.set_start_method("spawn")\n  with mp.Pool(2) as pool:\n    print(pool.map(pay, [1, 2]))',
        a: [['KeyError: в процессах пула rates пуст', 'A KeyError: rates is empty in the workers'], ['[300, 600]: rates уедет туда через pickle', '[300, 600]: rates is pickled and sent over'], ['PicklingError: функцию pay не передать', 'A PicklingError: pay can’t be sent over'], ['[300, 600], только старт медленнее', '[300, 600], just slower to start']],
        why: ['spawn запускает чистый интерпретатор и импортирует модуль заново, а блок __main__ там не выполняется. Память родителя наследует только fork, а он с Python 3.14 и на Linux уже не по умолчанию. Данные отдают через initializer.',
          'spawn starts a clean interpreter and imports the module again, skipping the __main__ block. Only fork inherits the parent’s memory, and since Python 3.14 it isn’t the default even on Linux. Pass the data through the pool’s initializer.'] },

      { q: ['Запустили python app.py. Что выведет код?', 'You run python app.py. What does it print?'],
        code: '# app.py\nhandlers = []\ndef on(fn): handlers.append(fn)\n\nif __name__ == "__main__":\n  import plugin\n  print(len(handlers))\n\n# plugin.py\nfrom app import on\n@on\ndef meow(): ...',
        a: ['0', '1', '2', ['Ошибку кругового импорта', 'A circular import error']],
        why: ['Главный файл живёт под именем __main__, а plugin импортирует app ещё раз, вторым экземпляром. Обработчик записался в чужой список. Реестр держи в отдельном модуле.',
          'The main file runs as __main__, and plugin imports app again as a second copy. The handler went into the other list. Keep the registry in a module of its own.'] },

      { q: ['Словарь на 4 ГБ загрузили до fork. Воркеры его только читают, а их память растёт. Почему?', 'A 4 GB dict is loaded before fork. The workers only read it, yet their memory grows. Why?'],
        a: [['Чтение меняет счётчики ссылок, страницы копируются', 'Reads change reference counts, so pages get copied'], ['fork сразу копирует всю память родителя', 'fork copies all of the parent’s memory up front'], ['Каждый воркер заново импортирует модуль', 'Each worker imports the module again'], ['Словарь при чтении перестраивает таблицу', 'A dict rebuilds its table on reads']],
        why: ['Память общая, пока в неё не пишут. Но счётчик ссылок лежит в самом объекте, и даже чтение его двигает: ядро копирует страницу за страницей. Массив numpy этим не страдает.',
          'Pages are shared until someone writes. But the reference count lives in the object, and even a read bumps it, so the kernel copies page after page. A numpy array doesn’t suffer from this.'] }
    ]
  ]
});
