Quiz.add({
  id: 'sql',
  name: 'SQL',
  mark: 'SQL',
  color: '#e39a45',
  levels: [

    // 0. Котёнок
    [
      { q: ['ORDER BY в запросе нет. В каком порядке придут коты?', 'There is no ORDER BY here. In what order do the cats arrive?'],
        code: 'SELECT name\nFROM cats;',
        a: [['В любом: порядок не обещан', 'Any order: none is promised'], ['В том, в каком их добавляли', 'The order they were added in'], ['По алфавиту', 'Alphabetical order'], ['По первичному ключу', 'Primary key order']],
        why: ['На маленькой таблице это похоже на порядок добавления, и к нему привыкают. Потом кто-то сделает UPDATE, и коты пересядут. Важен порядок, пиши ORDER BY.',
          'In a small table it looks like the order of insertion, and people come to rely on it. Then an UPDATE reseats the cats. If order matters, say ORDER BY.'] },

      { q: ['Нужен самый старший кот, а приходит самый младший. В какой строке ошибка?', 'You want the oldest cat but get the youngest. Which line has the bug?'],
        code: 'SELECT name, age\nFROM cats\nORDER BY age\nLIMIT 1;',
        line: 3,
        why: ['По умолчанию ORDER BY идёт от меньшего к большему, и LIMIT 1 берёт младшего. Нужно ORDER BY age DESC. Коты без возраста в PostgreSQL окажутся при этом первыми: допиши NULLS LAST.',
          'ORDER BY goes from smallest to largest by default, so LIMIT 1 takes the youngest. You want ORDER BY age DESC. In PostgreSQL cats with no age then come first: add NULLS LAST.'] },

      { q: ['Заказов дороже 5000 нет ни одного. Что вернёт запрос?', 'Not a single order is above 5000. What does the query return?'],
        code: 'SELECT COUNT(*)\nFROM orders\nWHERE total > 5000;',
        a: [['Одну строку, в ней 0', 'One row with 0 in it'], ['Ни одной строки', 'No rows at all'], ['Одну строку, в ней NULL', 'One row with NULL in it'], ['Ошибку: считать нечего', 'An error: nothing to count']],
        why: ['COUNT(*) считает подошедшие строки и без GROUP BY всегда отвечает числом, хотя бы нулём. Пустой ответ дал бы SELECT id с тем же условием.',
          'COUNT(*) counts the matching rows and, without GROUP BY, always answers with a number, even if it is zero. SELECT id with the same condition would come back empty.'] },

      { q: ['PostgreSQL ругается на FROM. А в какой строке ошибка на самом деле?', 'PostgreSQL complains about FROM. Which line actually has the bug?'],
        code: 'SELECT\n  id,\n  email,\nFROM users\nWHERE id < 100;',
        line: 3,
        why: ['После запятой база ждёт ещё одну колонку, а получает FROM. Ошибку показывают там, где разбор споткнулся. Причина часто строкой выше.',
          'After a comma the database expects another column and gets FROM. The error points to where parsing tripped. The cause is often one line up.'] },

      { q: ['PostgreSQL отвечает: колонки Murzik нет. В какой строке ошибка?', 'PostgreSQL says column Murzik does not exist. Which line has the bug?'],
        code: 'SELECT name, age\nFROM cats\nWHERE name = "Murzik"\nORDER BY age;',
        line: 3,
        why: ['В двойных кавычках пишут имена таблиц и колонок, в одинарных текст: name = \'Murzik\'. MySQL такое прощает, отсюда и привычка.',
          'Double quotes are for names of tables and columns, single quotes for text: name = \'Murzik\'. MySQL lets it slide, which is where the habit comes from.'] },

      { q: ['База не принимает запрос. Что исправить?', 'The database rejects this query. What should change?'],
        code: 'SELECT name, price\nFROM products\nORDER BY price\nWHERE price < 100;',
        a: [['Поставить WHERE перед ORDER BY', 'Move WHERE above ORDER BY'], ['Убрать price из SELECT', 'Drop price from SELECT'], ['Дописать ASC после ORDER BY price', 'Add ASC after ORDER BY price'], ['Заменить WHERE на HAVING', 'Use HAVING instead of WHERE']],
        why: ['Порядок частей жёсткий: SELECT, FROM, WHERE, ORDER BY, LIMIT. Сначала отбирают строки, потом раскладывают оставшиеся.',
          'The order of clauses is fixed: SELECT, FROM, WHERE, ORDER BY, LIMIT. First you pick the rows, then you sort what is left.'] },

      { q: ['Нужны и рыжие, и чёрные коты, а ответ пустой. Что поменять?', 'You want both ginger and black cats, but nothing comes back. What should change?'],
        code: 'SELECT name\nFROM cats\nWHERE color = \'ginger\'\n  AND color = \'black\';',
        a: [['AND на OR', 'AND to OR'], ['WHERE на HAVING', 'WHERE to HAVING'], ['Оба знака = на LIKE', 'Both = signs to LIKE'], ['Цвета местами', 'The order of the colors']],
        why: ['Условие проверяют для каждого кота отдельно, а в color одно значение. Нужно OR или короче: color IN (\'ginger\', \'black\'). Черепаховых просим не обижаться.',
          'The condition is checked cat by cat, and color holds one value. Use OR, or shorter: color IN (\'ginger\', \'black\'). Apologies to all tortoiseshells.'] },

      { q: ['Возраст умножили на 7. Что станет с таблицей cats?', 'Every age gets multiplied by 7. What happens to the cats table?'],
        code: 'SELECT name, age * 7 AS human_age\nFROM cats;',
        a: [['Ничего, она останется прежней', 'Nothing, it stays as it was'], ['Возраст вырастет в 7 раз', 'The ages grow 7 times'], ['Появится колонка human_age', 'It gains a human_age column'], ['Изменится до конца сессии', 'It changes until you disconnect']],
        why: ['SELECT только читает. human_age живёт в ответе и пропадает вместе с ним. Данные меняют UPDATE, INSERT и DELETE, вот с ними осторожнее.',
          'SELECT only reads. human_age lives in the result and is gone with it. UPDATE, INSERT and DELETE do change data, and those deserve more care.'] }
    ],

    // 1. Джун
    [
      { q: ['Сколько строк вернёт запрос?', 'How many rows does this return?'],
        code: '-- owners: Anna, Boris, Clara\n-- cats: Murzik -> Anna\n--       Vaska  -> Anna\nSELECT o.name, c.name\nFROM owners o\nLEFT JOIN cats c\n  ON c.owner_id = o.id;',
        a: ['4', '3', '2', '6'],
        why: ['У Анны два кота, значит, и строк две. Борис и Клара без котов остаются с NULL, это ещё две. INNER JOIN вернул бы только две первые.',
          'Anna has two cats, so she gets two rows. Boris and Clara have none and stay with NULL, two more. An INNER JOIN would return only the first two.'] },

      { q: ['Ищем тех, кто сделал больше трёх заказов. В какой строке ошибка?', 'Looking for users with more than three orders. Which line has the bug?'],
        code: 'SELECT user_id, COUNT(*) AS n\nFROM orders\nWHERE COUNT(*) > 3\nGROUP BY user_id\nORDER BY n DESC;',
        line: 3,
        why: ['WHERE отбирает строки до группировки, считать там ещё нечего. Условие на группу пишут после GROUP BY: HAVING COUNT(*) > 3.',
          'WHERE filters rows before grouping, when there is nothing to count yet. A condition on a group goes after GROUP BY: HAVING COUNT(*) > 3.'] },

      { q: ['Кто попадёт в ответ?', 'Who makes it into the result?'],
        code: '-- name   | owner_id\n-- Murzik | 1\n-- Vaska  | 2\n-- Barsik | NULL\nSELECT name FROM cats\nWHERE owner_id <> 1;',
        a: [['Только Vaska', 'Only Vaska'], ['Vaska и Barsik', 'Vaska and Barsik'], ['Только Barsik', 'Only Barsik'], ['Никто: NULL сломает сравнение', 'Nobody: NULL breaks the comparison']],
        why: ['Сравнение с NULL даёт «неизвестно», а WHERE берёт только истину. Бездомный Барсик выпал молча. Если он нужен, добавь OR owner_id IS NULL.',
          'Comparing with NULL gives “unknown”, and WHERE keeps only what is true. Homeless Barsik dropped out without a sound. If you need him, add OR owner_id IS NULL.'] },

      { q: ['Нужны все хозяева, рядом чёрный кот, если он есть. Часть хозяев пропала. В какой строке ошибка?', 'You want every owner, plus their black cat if any. Some owners vanished. Which line has the bug?'],
        code: 'SELECT o.name, c.name\nFROM owners o\nLEFT JOIN cats c\n  ON c.owner_id = o.id\nWHERE c.color = \'black\'\nORDER BY o.name;',
        line: 5,
        why: ['У хозяина без кота в c.color лежит NULL, и WHERE его выкидывает: LEFT JOIN тихо стал обычным. Условие на правую таблицу пишут в ON.',
          'For an owner without a cat c.color is NULL, so WHERE throws the row out and the LEFT JOIN quietly turns into an inner one. Put the condition in ON.'] },

      { q: ['Хотели переименовать одного кота, а в ответ: UPDATE 48210. Как вернуть всё без потерь?', 'You meant to rename one cat and got back UPDATE 48210. How do you undo it without losses?'],
        code: 'BEGIN;\nUPDATE cats SET name = \'Murzik\';',
        a: [['Выполнить ROLLBACK', 'Run ROLLBACK'], ['Повторить UPDATE, теперь с WHERE', 'Run the UPDATE again, with a WHERE'], ['Поднять вчерашний бэкап', 'Restore yesterday’s backup'], ['Нажать Ctrl+Z, пока никто не видел', 'Press Ctrl+Z before anyone notices']],
        why: ['Транзакция ещё открыта, до COMMIT всё можно вернуть. Повторный UPDATE старых имён не помнит. Привычка на всю жизнь: сначала SELECT с тем же WHERE, потом UPDATE внутри BEGIN.',
          'The transaction is still open, so until COMMIT it can all be undone. A second UPDATE has no idea of the old names. A habit for life: SELECT with the same WHERE first, then UPDATE inside BEGIN.'] },

      { q: ['Отчёт за январь теряет почти весь последний день. В какой строке ошибка?', 'The January report loses most of the last day. Which line has the bug?'],
        code: '-- paid_at is a timestamp\nSELECT SUM(amount)\nFROM orders\nWHERE paid_at >= \'2026-01-01\'\n  AND paid_at <= \'2026-01-31\';',
        line: 5,
        why: ['Дата без времени означает полночь. Всё, что продали днём 31-го, уже позже неё. Надёжнее полуинтервал: paid_at < \'2026-02-01\'.',
          'A date without a time means midnight, and everything sold during the day on the 31st comes after it. A half-open range is safer: paid_at < \'2026-02-01\'.'] },

      { q: ['PostgreSQL. У хозяйки с id = 1 два кота. Что сделает DELETE?', 'PostgreSQL. The owner with id = 1 has two cats. What does the DELETE do?'],
        code: 'CREATE TABLE cats (\n  name     TEXT,\n  owner_id INT REFERENCES owners\n);\n\nDELETE FROM owners WHERE id = 1;',
        a: [['Упадёт с ошибкой: на неё ссылаются коты', 'Fails with an error: cats still reference her'], ['Удалит её вместе с котами', 'Deletes her along with the cats'], ['Удалит её, а котам поставит NULL', 'Deletes her and sets the cats to NULL'], ['Удалит её, номер у котов останется', 'Deletes her, the cats keep the old id']],
        why: ['Без ON DELETE ключ охраняет строку: пока на неё ссылаются, удалить нельзя. Котов забрал бы с собой ON DELETE CASCADE, а NULL поставил бы ON DELETE SET NULL.',
          'Without ON DELETE the key guards the row: no deleting while something points at it. ON DELETE CASCADE would take the cats too, ON DELETE SET NULL would clear their owner_id.'] },

      { q: ['PostgreSQL. Что вернёт запрос?', 'PostgreSQL. What does this return?'],
        code: '-- integers: done = 3, total = 4\nSELECT done / total * 100 AS pct\nFROM sprints;',
        a: ['0', '75', '0.75', '100'],
        why: ['Деление целых отбрасывает дробь: 3 / 4 = 0, дальше умножай сколько хочешь. Пиши 100.0 * done / NULLIF(total, 0): тогда и пустой спринт не уронит отчёт делением на ноль. MySQL на этом месте дал бы 75.',
          'Integer division drops the fraction: 3 / 4 is 0, and no multiplying brings it back. Write 100.0 * done / NULLIF(total, 0), so an empty sprint won’t crash the report with a division by zero. MySQL would have said 75 here.'] }
    ],

    // 2. Мидл
    [
      { q: ['Какой индекс заставит прочитать меньше всего лишнего?', 'Which index makes the database read the least it doesn’t need?'],
        code: 'SELECT * FROM cats\nWHERE city = \'Omsk\'\n  AND born >= \'2026-01-01\';',
        a: ['(city, born)', '(born, city)', '(born)', '(city)'],
        why: ['Сначала колонка с равенством, потом с диапазоном: Омск лежит подряд, внутри он уже по датам. Если впереди born, придётся листать котят всех городов.',
          'Equality first, range second: Omsk sits in one place, already sorted by date. With born in front you leaf through the kittens of every city.'] },

      { q: ['Что окажется в колонке total, сверху вниз?', 'What ends up in the total column, top to bottom?'],
        code: '-- day | amount\n--   1 | 10\n--   1 | 20\n--   2 | 5\nSELECT day, SUM(amount)\n  OVER (ORDER BY day) AS total\nFROM sales\nORDER BY day;',
        a: ['30, 30, 35', '10, 30, 35', '30, 30, 5', '35, 35, 35'],
        why: ['По умолчанию окно берёт строки с одинаковым day разом, и обе получают 30. Для построчного итога добавь в ORDER BY уникальную колонку. Одного ROWS UNBOUNDED PRECEDING мало: порядок внутри дня случаен, и итог будет прыгать.',
          'By default the window takes rows with the same day all at once, so both get 30. For a row-by-row total add a unique column to ORDER BY. ROWS UNBOUNDED PRECEDING alone is not enough: the order within a day is random, and the total will jump around.'] },

      { q: ['Сколько строк вернёт запрос?', 'How many rows does this return?'],
        code: '-- cats.id: 1, 2, 3\n-- adopted.cat_id: 1, NULL\nSELECT id FROM cats\nWHERE id NOT IN (\n  SELECT cat_id FROM adopted\n);',
        a: ['0', '2', '3', '1'],
        why: ['id <> NULL никогда не истина, поэтому один NULL в подзапросе опустошает весь NOT IN. Пиши NOT EXISTS, он об NULL не спотыкается.',
          'id <> NULL is never true, so a single NULL in the subquery empties the whole NOT IN. Use NOT EXISTS, which doesn’t trip over NULL.'] },

      { q: ['Индекс по email есть, а план читает всю таблицу. Какая строка не даёт им пользоваться?', 'There is an index on email, yet the plan scans the whole table. Which line keeps it from being used?'],
        code: 'SELECT id, name\nFROM users\nWHERE active\n  AND lower(email) = \'cat@x.io\';',
        line: 4,
        why: ['В индексе лежит email как есть, а ищут lower(email), для базы это другое значение. В PostgreSQL строят индекс по выражению: CREATE INDEX CONCURRENTLY ON users (lower(email)). Без CONCURRENTLY запись в таблицу встанет до конца построения.',
          'The index holds email as it is, while the query looks for lower(email), a different value to the database. In PostgreSQL index the expression: CREATE INDEX CONCURRENTLY ON users (lower(email)). Without CONCURRENTLY writes wait until it is built.'] },

      { q: ['PostgreSQL. Хотели только взглянуть на план. Что стало со старыми визитами?', 'PostgreSQL. You only wanted to look at the plan. What happened to the old visits?'],
        code: 'EXPLAIN ANALYZE\nDELETE FROM visits\nWHERE visited_at < \'2020-01-01\';',
        a: [['Удалены по-настоящему', 'They are really gone'], ['Целы: EXPLAIN только оценивает', 'Safe: EXPLAIN only estimates'], ['Целы: после замера всё откатилось', 'Safe: it rolled back after timing'], ['Заблокированы, пока открыт план', 'Locked until the plan is closed']],
        why: ['ANALYZE выполняет запрос на самом деле, иначе откуда взять время. Просто EXPLAIN безобиден. BEGIN, EXPLAIN ANALYZE, ROLLBACK сбережёт данные, но нагрузка и блокировки строк будут настоящими: большой DELETE меряй на копии.',
          'ANALYZE really runs the query, that is where the timings come from. Plain EXPLAIN is harmless. BEGIN, EXPLAIN ANALYZE, ROLLBACK keeps the data, but the load and the row locks are real: time a big DELETE on a copy.'] },

      { q: ['У хозяев без единого кота отчёт показывает 1. В какой строке ошибка?', 'Owners with no cats at all show up with a 1. Which line has the bug?'],
        code: 'SELECT o.name,\n  COUNT(*) AS cats\nFROM owners o\nLEFT JOIN cats c\n  ON c.owner_id = o.id\nGROUP BY o.id, o.name;',
        line: 2,
        why: ['LEFT JOIN оставляет такому хозяину одну строку с NULL вместо кота, и COUNT(*) честно её считает. COUNT(c.id) пропускает NULL и даёт 0.',
          'LEFT JOIN leaves such an owner one row with NULL instead of a cat, and COUNT(*) dutifully counts it. COUNT(c.id) skips NULLs and gives 0.'] },

      { q: ['PostgreSQL. Удаление одного клиента по первичному ключу идёт 40 секунд. Почему?', 'PostgreSQL. Deleting one customer by primary key takes 40 seconds. Why?'],
        code: '-- orders: 90 million rows,\n-- FK: customer_id -> customers\nDELETE FROM customers\nWHERE id = 7;',
        a: [['Нет индекса на orders.customer_id', 'orders.customer_id has no index'], ['DELETE ждёт, пока пройдёт autovacuum', 'DELETE is waiting for autovacuum to finish'], ['Индекс первичного ключа строится заново', 'The primary key index is being rebuilt'], ['DELETE переписывает customers на диске', 'DELETE rewrites customers on disk']],
        why: ['При удалении база проверяет, не ссылаются ли на клиента заказы, и без индекса читает их все. Сам PostgreSQL индекс под внешний ключ не создаёт. На живой таблице строй его через CREATE INDEX CONCURRENTLY, иначе встанет запись заказов.',
          'On delete the database checks whether any order still points at the customer, and without an index it reads them all. PostgreSQL won’t create one for a foreign key. On a live table use CREATE INDEX CONCURRENTLY, or new orders will have to wait.'] },

      { q: ['Заказ один, на 100, в нём три товара. Что вернёт запрос?', 'One order for 100, with three items in it. What does the query return?'],
        code: 'SELECT SUM(o.total)\nFROM orders o\nJOIN items i ON i.order_id = o.id;',
        a: ['300', '100', '33', ['Ошибку: нет GROUP BY', 'An error: no GROUP BY']],
        why: ['JOIN повторил заказ для каждого товара, и сумма сложилась трижды. Сначала сверни товары в подзапросе, потом соединяй. SUM(DISTINCT) выручает до второго заказа на 100.',
          'The JOIN repeats the order once per item, so its total is added three times. Collapse the items in a subquery first, then join. SUM(DISTINCT) works until a second order costs 100.'] }
    ],

    // 3. Сеньор
    [
      { q: ['PostgreSQL. В ту же секунду Vaska так же отпускает себя. Сколько дежурных останется?', 'PostgreSQL. At the same moment Vaska does the same for himself. How many stay on call?'],
        code: 'BEGIN ISOLATION LEVEL\n  REPEATABLE READ;\nSELECT COUNT(*) FROM shifts\nWHERE on_call;\n-- 2, so Murzik may go home\nUPDATE shifts SET on_call = false\nWHERE cat = \'Murzik\';\nCOMMIT;',
        a: [['0: обе транзакции пройдут', '0: both transactions commit'], ['1: вторая получит ошибку сериализации', '1: the second gets a serialization error'], ['1: вторая дождётся первой и увидит 1', '1: the second waits and then sees 1'], ['2: обе откатит deadlock', '2: a deadlock rolls both back']],
        why: ['Снимки у них свои, строки разные, спорить не о чем. Это write skew, REPEATABLE READ его пропускает. Помогает SERIALIZABLE или FOR UPDATE на обе строки, всегда в одном порядке. Второй тогда получит ошибку, и код должен начать транзакцию заново.',
          'Each has its own snapshot and updates its own row, so there is no conflict to notice. That is write skew. SERIALIZABLE stops it, and so does FOR UPDATE on both rows, always in the same order. The second one gets an error, and the code has to start over.'] },

      { q: ['PostgreSQL. Два воркера обновляют пачки строк, каждый одним UPDATE без BEGIN. Откуда «deadlock detected»?', 'PostgreSQL. Two workers update batches of rows, one UPDATE each, no BEGIN. Where does “deadlock detected” come from?'],
        a: [['Строки блокируются по одной и в разном порядке', 'Rows are locked one by one, in different orders'], ['UPDATE запирает всю таблицу', 'UPDATE locks the whole table'], ['Без BEGIN блокировки живут до конца сессии', 'Without BEGIN locks last until you disconnect'], ['Строки в это время держит autovacuum', 'autovacuum is holding the rows at the time']],
        why: ['Команда одна, а блокировок много: строки запираются по ходу чтения. Открой транзакцию и сначала возьми их через SELECT … ORDER BY id FOR UPDATE, тогда порядок у всех общий. Без BEGIN этот SELECT отпустит строки сразу.',
          'One statement still takes many locks, row by row, in whatever order it reads them. Open a transaction and take them first with SELECT … ORDER BY id FOR UPDATE, so everyone queues the same way. Without BEGIN that SELECT lets go at once.'] },

      { q: ['PostgreSQL. Отчёт шестой час читает sales одним SELECT. Почему всё это время пухнет соседняя jobs?', 'PostgreSQL. One SELECT has been reading sales for six hours. Why does the jobs table next door keep bloating?'],
        a: [['VACUUM бережёт всё, что видно старому снимку', 'VACUUM keeps whatever the old snapshot can see'], ['Отчёт держит блокировку на всей базе', 'The report holds a lock on the whole database'], ['autovacuum обходит таблицы по очереди и ждёт sales', 'autovacuum goes table by table and is stuck on sales'], ['SELECT пишет временные файлы в jobs', 'The SELECT spills its temp files into jobs']],
        why: ['Отчёт видит базу шестичасовой давности, и строки, умершие позже, удалять нельзя ни в одной таблице. Виновника ищи в pg_stat_activity по самому старому backend_xmin.',
          'The report sees the database as it was six hours ago, so rows that died since can’t be removed in any table. Look for the oldest backend_xmin in pg_stat_activity.'] },

      { q: ['PostgreSQL. Мгновенный ADD COLUMN пришёлся на долгий SELECT, и вся таблица встала. Почему?', 'PostgreSQL. An instant ADD COLUMN ran into a long SELECT, and the whole table froze. Why?'],
        a: [['ALTER ждёт тот SELECT, а новые запросы ждут ALTER', 'ALTER waits for the SELECT, new queries wait for ALTER'], ['ALTER переписывает всю таблицу на диске', 'ALTER is rewriting the whole table on disk'], ['SELECT не пускает других читателей', 'The SELECT shuts out other readers'], ['Новая колонка сбросила кэш таблицы', 'The new column flushed the table’s cache']],
        why: ['ALTER нужна монопольная блокировка. Он встал в очередь за долгим SELECT, а все, кто пришёл позже, встали за ним. Ставь lock_timeout и повторяй попытку. И не в пятницу.',
          'ALTER needs an exclusive lock, so it queued behind the long SELECT, and everyone who came later queued behind it. Set lock_timeout and retry. And not on a Friday.'] },

      { q: ['PostgreSQL. Листаем по ключу, новых постов нет, но на стыке страниц посты пропадают. В какой строке ошибка?', 'PostgreSQL. Keyset paging, nothing new is posted, yet posts vanish between pages. Which line has the bug?'],
        code: '-- index: posts (posted_at, id)\nSELECT id, title, posted_at\nFROM posts\nWHERE posted_at < :last_at\nORDER BY posted_at DESC, id DESC\nLIMIT 20;',
        line: 4,
        why: ['Если страница оборвалась посреди постов с одинаковым временем, строгое «меньше» отрежет остаток. Сравнивай парой: (posted_at, id) < (:last_at, :last_id).',
          'When a page ends in the middle of posts with the same timestamp, the strict “less than” cuts off the rest. Compare the pair: (posted_at, id) < (:last_at, :last_id).'] },

      { q: ['PostgreSQL. Бывших хозяев у кота много (ended_at заполнен), текущий один. Что это гарантирует?', 'PostgreSQL. A cat has many past owners (ended_at is set) but only one current. What enforces it?'],
        a: ['UNIQUE INDEX (cat_id) WHERE ended_at IS NULL', 'UNIQUE (cat_id, ended_at)', ['CHECK с подзапросом к этой же таблице', 'A CHECK with a subquery on the same table'], ['SELECT, затем INSERT на READ COMMITTED', 'SELECT, then INSERT at READ COMMITTED']],
        why: ['Частичный индекс следит только за текущими. UNIQUE (cat_id, ended_at) пропустит двоих: NULL не равен NULL. Подзапрос в CHECK запрещён, а проверку через SELECT обгонит сосед.',
          'A partial index watches only the current ones. UNIQUE (cat_id, ended_at) lets two in, since NULLs count as different. CHECK can’t hold a subquery, and a SELECT first loses the race.'] },

      { q: ['PostgreSQL. Ночью загрузили миллион визитов за сегодня. Почему утром планировщик ждал одну строку?', 'PostgreSQL. A million of today’s visits were loaded overnight. Why did the planner expect one row?'],
        code: 'Nested Loop  (rows=1)\n             (actual rows=1000000)\n  -> Seq Scan on visits  (rows=1)\n             (actual rows=1000000)\n       Filter: day = \'2026-03-09\'\n  -> Index Scan on cats  (rows=1)\n             (actual rows=1)',
        a: [['Статистика старше загрузки и этого дня не знает', 'The statistics predate the load and don’t know this day'], ['rows=1 показывает оценку на один проход цикла', 'rows=1 is the estimate for one pass of the loop'], ['Без индекса по day строки не оценить', 'Without an index on day it can’t estimate rows'], ['Nested Loop всегда ждёт по одной строке', 'A Nested Loop always expects one row']],
        why: ['Сегодняшней даты в статистике ещё нет, отсюда rows=1 и Nested Loop на миллион проходов. После большой загрузки запускай ANALYZE сам: автоматика ждёт, пока сменится 10% таблицы, и на большой может не проснуться.',
          'Today’s date isn’t in the statistics yet, hence rows=1 and a Nested Loop with a million passes. After a bulk load run ANALYZE yourself: the automatic one waits for 10% of the table to change, and a big table may never get there.'] },

      { q: ['Двадцать воркеров берут задачи, но работают по одному. Какая строка держит остальных?', 'Twenty workers pull jobs, yet only one works at a time. Which line holds up the rest?'],
        code: 'BEGIN;\nSELECT id, payload\nFROM jobs\nWHERE state = \'new\'\nORDER BY id\nLIMIT 1\nFOR UPDATE;\n-- do the job, mark done, COMMIT',
        line: 7,
        why: ['Все хотят одну и ту же первую строку и ждут, пока её отпустит COMMIT. FOR UPDATE SKIP LOCKED пропускает занятые и берёт следующую свободную.',
          'Everyone wants the same first row and waits for a COMMIT to release it. FOR UPDATE SKIP LOCKED skips the taken ones and grabs the next free job.'] }
    ]
  ]
});
