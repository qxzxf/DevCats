/* Слово не воробей. Пять букв, шесть попыток, и каждая попытка — следующий стенд по дороге на прод.
   Слово сидит на строке воробьём: промахнулся, оно перелетело ниже */
(function () {
  'use strict';
  var D = window.DevCats, INK = '#211b28';

  /* ---------- словарь: слово с ударением | часть речи | шутка | что это такое, если из шутки не ясно ----------
     Строка N — слово дня N (день 1 — 29.12.2026). Часть слов стоит на своих датах: эпоха 1 января, «катим» в пятницу, откат в понедельник.
     Новые слова дописывать только в конец: вставка в середину сдвинет все следующие дни. */
  var RU = [
    'ве́тка|ж|По плану живёт два дня, на самом деле полгода.|своя копия кода, где можно ломать',
    'де́мон|м|Живёт в фоне, питается памятью, изгоняется через sudo.|программа без окна',
    'рели́з|м|Событие, которое на пятницу ставит тот, кто в субботу не дежурит.|новая версия ушла к людям',
    'эпо́ха|ж|Началась 1 января 1970 года. Пустые даты живут там до сих пор.|точка, от которой компьютеры считают время',
    'лежи́т|гл|Так говорят про прод и про кота. У кота это по плану.',
    'моде́м|м|Пел. Кто слышал, не забудет. Кто не слышал, не поверит.|интернет по телефонной линии',
    'ти́кет|м|Фраза «не работает», которой присвоили номер.|заявка на починку',
    'фо́рум|м|Твой вопрос там задали в 2009 году. Ответ: «разобрался сам, спасибо».',
    'винда́|ж|Обновилась, пока ты читал это определение. Перезагрузиться сейчас?',
    'деба́г|м|Три часа поисков, после которых исправляют одну букву.',
    'принт|м|Отладчик, которому доверяют.|вывести значение и посмотреть глазами',
    'пото́м|нар|Точное время, когда будут написаны тесты.',
    'мы́шка|ж|Кот уверен, что это его. По названию так и есть.',
    'ло́гин|м|Вспоминается сразу после того, как сбросил пароль.',
    'ревью́|с|На десять строк двадцать замечаний, на тысячу одно: «норм».|коллега читает твой код до того, как его вольют',
    'и́фчик|м|Маленькая проверка. Таких в функции уже сорок, одна в другой.|if, только ласково',
    'плю́сы|мн|Пишешь на них десять лет и на собеседовании говоришь: «немного знаю».|язык C++',
    'але́рт|м|Пришёл в три ночи сообщить, что проблема уже прошла.|тревога от сервера',
    'маке́т|м|Картинка, на которой у всех пользователей короткие имена.|как сайт должен выглядеть',
    'ка́рма|ж|Число на Хабре. Копят годами, теряют одним комментарием.',
    'скинь|гл|«Скинь лог». Присылают скриншот.',
    'фе́рма|ж|Видеокарты в кладовке. Греет квартиру, когда-нибудь окупится.',
    'червь|м|За ночь обошёл всю сеть. Твой скрипт деплоя так не умеет.|вирус, который ползает по сети сам',
    'фронт|м|Всё, что видно. Поэтому виноват всегда он.',
    'ка́тим|гл|Вопрос, после которого в чате все внезапно заняты.|выпускаем на прод',
    'упа́ло|гл|Полный текст заявки в поддержку.',
    'чи́ним|гл|Ответ на любой вопрос в первые сорок минут аварии.',
    'отка́т|м|Единственная функция, которую никто не тестировал.|назад, к версии, которая работала',
    'нажми́|гл|«Нажми F5». «Нажал». «Теперь Ctrl+F5».',
    'бу́фер|м|Там лежал нужный кусок кода, пока не скопировалась смешная картинка.|куда попадает всё после Ctrl+C',
    'ку́кис|м|Печенье, на которое сегодня пришлось согласиться сорок раз.|файлик, по которому сайт тебя узнаёт',
    'капо́т|м|Под него заглядывают на собеседовании и больше никогда.|«а как оно устроено под капотом?»',
    'ра́мка|ж|Добавили один пиксель, съехала вся страница.',
    'а́дрес|м|192.168.0.1. Там живёт роутер, пароль у него admin.',
    'ре́дис|м|Временный кэш. Второй год хранит всю бухгалтерию.|быстрая база, которая живёт в памяти',
    'опя́ть|нар|Первое слово в разговоре с админом.',
    'ма́гия|ж|Объяснение, на котором заканчивается код-ревью.|код работает, и никто не знает почему',
    'гу́гли|гл|Совет с форума. Гуглишь, находишь этот же форум.',
    'хо́вер|м|Красота, которую никто не увидит с телефона.|что происходит, когда навёл мышку',
    'блейм|м|Команда Git, которая обычно находит тебя.|показывает, кто написал строку',
    'сро́ки|мн|Названы до того, как прочитали задачу.',
    'легко́|нар|Сказано до того, как открыли код.',
    'пи́цца|ж|Единица измерения переработок.',
    'то́кен|м|Истекает за минуту до того, как стало ясно, в чём ошибка.|временный пропуск вместо пароля',
    'сто́ри|ж|«Как пользователь, я хочу кнопку». Пользователь об этом не знает.|задача, записанная от чужого лица',
    'ко́пия|ж|«Отчёт_финал_копия_2». Правили, конечно, другую.',
    'сброс|м|Кнопка в форме рядом с «Отправить». Нажимают её.',
    'отка́з|м|Приходит через три недели. Начинается со слов «Здравствуйте, {name}».|ответ на твоё резюме',
    'ребу́т|м|Лечит всё. Диагноз останется неизвестен.|выключить и включить',
    'си́шка|ж|Быстрая, маленькая и доверяет тебе. Зря.|язык C',
    'везде́|нар|Где используется функция, которую понадобилось переименовать.',
    'ку́рсы|мн|Три месяца до сеньора. Так написано в рекламе.',
    'ха́кер|м|В кино взламывает за минуту. В жизни просто спросил пароль, и ему сказали.',
    'то́чка|ж|Останова. Стоит, где надо, а код туда не зашёл.|место, где отладчик должен замереть',
    'ша́пка|ж|Верх сайта. Занимает пол-экрана и едет за тобой.',
    'обхо́д|м|Временное решение. Старше половины команды.',
    'носки́|мн|С логотипом. Ради них и ехали на конференцию.',
    'скрин|м|Фотография монитора на телефон, под углом и с бликом.',
    'ку́хня|ж|Главная переговорка. Вся архитектура придумана у кофемашины.',
    'ба́кет|м|Открыт на весь интернет. Внутри паспорта клиентов.|папка в облаке',
    'вы́вод|м|Начинался с «Hello, world». Теперь там одни предупреждения.|что программа печатает в консоль',
    'ска́ла|ж|Язык для тех, кому в Java было слишком понятно.',
    'ко́тик|м|Лежит на клавиатуре. Половина опечаток в проекте его.',
    'па́уза|ж|Наступает на созвоне после вопроса «а кто это делал?».',
    'заты́к|м|Два дня стоял на месте. Спросил у соседа, решили за минуту.',
    'режи́м|м|Тёмный. Остальные добавили для полноты списка.',
    'ме́сяц|м|Две недели в переводе на язык реальности.',
    'вы́ход|м|В Vim его ищут с 1991 года.',
    'про́га|ж|Так говорили, когда она помещалась на дискету.|программа',
    'ко́дек|м|Видео есть, звука нет. Поставил второй, теперь наоборот.|распаковывает звук и картинку',
    'ги́фка|ж|Документация, которую досматривают до конца.',
    'ру́чка|ж|Дёргаешь её, отвечает бэкенд. Обычно пятисотой.|адрес, по которому сайт зовёт сервер',
    'бажо́к|м|Баг в рассказе того, кто его написал.',
    'о́ффер|м|Письмо, после которого твой начальник вдруг находит деньги.|приглашение на работу',
    'ка́фка|ж|Названа в честь писателя. Кто разбирал чужой топик, знает почему.|возит сообщения между сервисами',
    'су́мма|ж|0,1 + 0,2 = 0,30000000000000004. Бухгалтерия уже звонит.',
    'зали́л|гл|Сказано бодро. На прод ушла чужая ветка.|отправил код на сервер',
    'ке́йсы|мн|Бывают крайние. Пользователь начинает сразу с них.|случаи, которые надо проверить',
    'бандл|м|Четыре мегабайта JavaScript, чтобы показать кнопку «Войти».|весь код сайта одним файлом',
    'стрим|м|Два часа кодинга, из них полтора настраивали звук.',
    'пира́т|м|У него программа запускается без интернета. У тебя, купившего, нет.',
    'по́нял|гл|В переводе с созвона: потом спрошу в личке.',
    'лими́т|м|Сто запросов в минуту. Узнаёшь об этом на сто первом.',
    'паке́т|м|Проверяет, чётное ли число. Тянет за собой ещё сорок.|чужой код, который ставят одной командой',
    'ча́тик|м|Рабочий. Сто сорок непрочитанных, два по делу.',
    'абза́ц|м|Тег p. Он же краткая оценка проекта.',
    'джойн|м|Соединил две таблицы. Сервер вспоминает об этом до сих пор.',
    'сорцы́|мн|Документация, которая не врёт.|исходный код',
    'когда́|нар|Всё, что менеджер хочет знать о задаче.',
    'вре́мя|с|Было одно, пока не вспомнили про часовые пояса.',
    'би́тый|пр|Архив, пиксель или ссылка. Всегда тот, который был нужен.',
    'авра́л|м|Плановое мероприятие в конце каждого квартала.|всё бросили и делают одно',
    'архи́в|м|final.zip, final2.zip и тот, от которого потеряли пароль.',
    'то́чно|нар|Говорят за секунду до того, как пойти и проверить.',
    'отчёт|м|Открывают один раз: проверить, что он открывается.',
    'ме́тод|м|Называется getUser. Заодно пишет в базу и шлёт письмо.|функция внутри класса',
    'ле́нта|ж|Бесконечная. Говорят, внизу есть подвал сайта, но его никто не видел.',
    'пу́сто|сост|Результат запроса, который утром возвращал всех клиентов.',
    'ма́ска|ж|255.255.255.0. Каждый раз гуглят заново.|по ней понимают, кто в твоей сети свой',
    'э́пики|мн|Задачи, которые тебя переживут.|большие, их режут на маленькие',
    'го́нка|ж|Соревнование двух потоков, в котором проигрывает дежурный.|баг, где всё решает, кто успел первым',
    'шторм|м|Среда разработки. Вентилятор ноутбука узнаёт её по значку.|WebStorm и вся его родня',
    'сета́п|м|Три монитора, подсветка и один открытый чат.|рабочее место, которым хвастаются',
    'гори́т|гл|Срок, прод и кресло под разработчиком.',
    'растр|м|На экране выглядел отлично. Потом попросили баннер на фасад.|картинка из пикселей',
    'мино́р|м|Обновление, в котором ничего не должно было сломаться.|вторая цифра версии',
    'ава́нс|м|Деньги за работу, которую начнут в последнюю ночь.',
    'фла́ги|мн|Выключатели в коде. Какой за что отвечает, знал один человек.',
    'доме́н|м|Куплен в ночь озарения, продлевается каждый год, сайта всё нет.|имя сайта в адресной строке',
    'давно́|нар|Ответ на вопрос, когда это сломалось. Заметили сегодня.',
    'ю́зеры|мн|Нажмут единственную кнопку, которую никто не проверил.',
    'о́тзыв|м|Одна звезда: «Всё нравится, спасибо».',
    'реа́кт|м|Перерисовал всю страницу, потому что кто-то моргнул.|библиотека, на которой собирают интерфейсы',
    'бейдж|м|Висит именем к животу. Всегда.',
    'хвост|м|Конец лога. На него смотрят так же пристально, как кот на свой.',
    'кни́га|ж|Лежит под монитором. Ровно нужной толщины.',
    'вдруг|нар|Так всё и сломалось. Никто ничего не трогал.',
    'ку́лер|м|Сообщает всему офису, что у тебя пошла сборка.|вентилятор на процессоре',
    'фо́кус|м|Рамка, которую дизайнер попросил убрать. Теперь Tab ведёт в никуда.',
    'ко́дер|м|Стадия между «посмотрел урок» и «боюсь обновлять зависимости».',
    'джо́ба|ж|Падает по ночам. Утром её перезапускают, и все довольны.|работа, которую сервер делает по расписанию',
    'кося́к|м|Чужой баг. Свой называется «особенность».',
    'пожа́р|м|Срочная задача. Сегодня таких шесть.',
    'вчера́|нар|Последний день, когда всё работало. Он же срок сдачи.',
    'лапша́|ж|Код, который написали до тебя. Твой называется «исторически сложилось».',
    'мита́п|м|Пицца, два доклада и вакансия в конце каждого.',
    'джа́ва|ж|Работает на трёх миллиардах устройств. На некоторых уже запустилась.|язык Java',
    'фо́рма|ж|Двадцать полей, чтобы человек мог написать «перезвоните мне».',
    'аво́сь|част|Стратегия тестирования, проверенная поколениями.',
    'связь|ж|Пропадает на словах «а теперь самое важное».',
    'иве́нт|м|Подписались все. Отписаться забыли тоже все.|событие, на которое реагирует код',
    'ви́део|с|Сорок минут ради одной команды. Она есть в описании.',
    'ата́ка|ж|Или реклама сработала. На графике не отличить.|сервер завалили запросами',
    'сти́ли|мн|Прав тот, кто последним написал !important.|CSS: цвета, отступы и обиды',
    'пру́фы|мн|Доказательства. Обычно ссылка на твой же комментарий.',
    'по́кер|м|Оценка задач картами. Выигрывает тот, кто первым согласился на восьмёрку.',
    'драфт|м|Пулреквест, за который пока можно не краснеть.|черновик',
    'пото́к|м|Сам по себе простой. Беда начинается, когда их два.|часть программы, которая работает сама по себе',
    'до́кер|м|Раз у тебя на машине работает, отправим клиенту твою машину.|упаковывает программу со всем, что ей нужно',
    'пла́та|ж|Зелёная, дорогая, сгорает молча.',
    'взлом|м|Пароль был на стикере, стикер попал в кадр.',
    'ко́нфа|ж|Чат на триста человек, созданный ради одного вопроса.',
    'ла́пки|мн|Причина, по которой задачу сделает кто-то другой.|«я бы помог, но у меня лапки»',
    'айфо́н|м|Единственное устройство, на котором баг воспроизводится. Оно у директора.',
    'пило́т|м|Пробный проект. Через год на нём держится вся компания.',
    'за́пах|м|Бывает у кода. Автор не чувствует.',
    'сме́та|ж|Документ, после которого заказчик перестал отвечать.|во сколько это обойдётся',
    'мо́жно|сост|«А можно просто добавить кнопку?» Прошло три недели.',
    'ро́бот|м|Ты не он. Докажи ещё раз.',
    'среда́|ж|Для разработки. Пока открывается, наступает четверг.|программа, в которой пишут код',
    'де́мка|ж|Работала до той секунды, пока не подключили проектор.|показ того, что получилось',
    'отве́т|м|Отмечен галочкой в 2011 году. С тех пор не работает.|на Stack Overflow, разумеется',
    'та́ска|ж|Оценена в два часа. Идёт третья неделя.|задача',
    'забы́л|гл|Честный отчёт о причинах аварии. В официальном две страницы.',
    'джу́ны|мн|Ищут работу. Работа ищет их же, но с тремя годами опыта.|те, кто только начал',
    'бо́мба|ж|Архив на 42 килобайта. Внутри четыре с половиной петабайта.|та, которую не надо распаковывать',
    'скрам|м|Встречи, между которыми иногда пишут код.|способ работать короткими заходами',
    'фрейм|м|Сайт внутри сайта. Внутри тоже просят принять cookies.',
    'аге́нт|м|Починил упавший тест. Удалил его, и всё позеленело.|нейросеть, которой дали доступ к коду',
    'бу́бен|м|Официально не поддерживается. Помогает.|с ним танцуют вокруг сервера',
    'па́пка|ж|«Новая папка (3)». Внутри вся жизнь с 2014 года.',
    'грейд|м|Повышение, при котором меняется слово в подписи.|ступенька между джуном и сеньором',
    'пито́н|м|Язык, в котором отступ важнее твоего мнения.',
    'я́корь|м|Ссылка на нужное место. Прокрутит так, что его закроет шапка.',
    'троя́н|м|Пришёл сам, представился счётом на оплату.|вирус, который прикинулся чем-то полезным',
    'ту́лза|ж|Скрипт одного человека, без которого теперь не работает отдел.',
    'кво́та|ж|Кончилась в пятницу вечером. Поддержка работает с понедельника.|сколько облака тебе можно',
    'трейс|м|Восемьдесят строк фреймворка и одна твоя. Виновата она.|цепочка вызовов, которая привела к ошибке',
    'ви́лка|ж|Зарплата от и до. «До» напечатано для красоты.',
    'дубль|м|Твой баг закрыли, потому что такой уже есть. Тот закрыли из-за твоего.',
    'попа́п|м|Вылезает поверх того самого абзаца. Крестик в другом углу.',
    'виси́т|гл|Или думает, или умерло. Подождём ещё пять минут.',
    'спе́ка|ж|Документ, в котором есть всё, кроме ответа на твой вопрос.',
    'число́|с|Было числом, пока к нему не прибавили строку.',
    'мо́нга|ж|База без схемы. Схему помнит Серёжа, он в отпуске.',
    'эйча́р|м|Пишет «внимательно изучила ваш профиль». Профиль закрыт.|ищет людей на работу',
    'стенд|м|Общий, поэтому на нём всегда чужая ветка.|копия сайта для проверок',
    'глянь|гл|«Глянь одним глазом мой PR». Сорок два файла.',
    'по́иск|м|Находит всё, кроме файла, который был открыт утром.',
    'сдвиг|м|У программиста на бит, у менеджера на квартал.',
    'ярлы́к|м|Его удалили и думают, что удалили программу.',
    'слайд|м|Серый код на белом фоне и слова «вам, наверное, не видно».',
    'ри́дми|м|Инструкция по запуску проекта, который с тех пор дважды переписали.|файл README, с него все начинают',
    'де́лаю|гл|Ответ на «как там задача». Сразу после него задачу открывают.',
    'ку́бер|м|Двести строк YAML, чтобы запустить одну картинку с котом.|Kubernetes, командует контейнерами',
    'се́тка|ж|Двенадцать колонок, и ни в одну не влезло.|линии, по которым строят страницу',
    'кранч|м|Три месяца без выходных ради срока, который всё равно перенесут.',
    'ба́йты|мн|В килобайте их 1024. Тысяча только на коробке с диском.',
    'та́чка|ж|Сервер, про который помнят одно: выключать нельзя.',
    'ника́к|нар|Подробный ответ на вопрос, как это тестировали.',
    'ви́рус|м|Единственная программа, которая поставилась с первого раза.',
    'де́йли|м|Пятнадцать минут, которые идут сорок.|утренняя встреча: кто что делает',
    'фи́гма|ж|Место, где кнопка всегда помещается.|программа, в которой рисуют макеты',
    'со́кет|м|Занят. Кем именно, система знает, но не скажет.|розетка, через которую программы говорят по сети',
    'нигде́|нар|Место, где описано, как это работает.',
    'схе́ма|ж|Квадратики и стрелки. Совпадала с кодом до первого спринта.',
    'собе́с|м|Час про красно-чёрные деревья, чтобы потом двигать кнопки.|собеседование',
    'сквош|м|Сорок коммитов «fix», которые притворились одним.|склеить коммиты перед тем, как влить',
    'права́|мн|Сначала 644, потом 755, потом 777 и молитва.|кому можно трогать файл',
    'флекс|м|Выравнивает по вертикали. Люди ждали этого двадцать лет.|способ расставить блоки в CSS',
    'зо́мби|м|Процесс умер, а родитель до сих пор не поинтересовался.',
    'войти́|гл|В айти. Джун жмёт на эту кнопку третий год.',
    'экра́н|м|Синий, белый или чёрный. Про каждый есть что рассказать.',
    'дона́т|м|Триста рублей автору библиотеки, на которой держится твой банк.',
    'и́нпут|м|Поле, куда введут что угодно, кроме того, что написано рядом.',
    'заче́м|нар|Вопрос к задаче, который задают на третьей неделе.',
    'ско́уп|м|Границы проекта. Раздвигаются фразой «и ещё маленький момент».',
    'му́сор|м|Собирается сам, но только когда пришли пользователи.|память, которая больше никому не нужна',
    'го́шка|ж|Половина кода проверяет ошибки, вторая их возвращает.|язык Go, если по-домашнему',
    'ключи́|мн|Лежат в репозитории, в папке «временно».|секретный доступ к серверам',
    'по́чта|ж|Там лежит «Re: Re: Fwd: Re: срочно». Отправлено в марте.',
    'а́льфа|ж|Версия, про которую честно сказали, что она не работает.',
    'никто́|мест|Именно он последним трогал этот файл.',
    'адми́н|м|Уже знает, что упало. Молча смотрит на тебя.',
    'фу́тер|м|Подвал сайта. Там до сих пор 2019 год.',
    'сло́во|с|Ты его только что и ловил. У процессора своё, на восемь байт.',
    'те́сты|мн|Зелёные, пока не прочитаешь, что они проверяют.|код, который проверяет код',
    'джи́ра|ж|Задачи здесь двигают вправо. Делают их где-то ещё.',
    'шама́н|м|Человек, при котором всё начинает работать само.',
    'вью́ха|ж|Запрос на четыреста строк, которому дали красивое имя.',
    'о́браз|м|Два гигабайта, из них твоего кода сорок строк.|слепок системы, из него запускают контейнер',
    'шрифт|м|На макете красивый. У пользователя Arial.',
    'класс|м|Был маленьким и делал одно дело. Сейчас в нём четыре тысячи строк.|чертёж, по которому делают объекты',
    'кла́ва|ж|Собирает крошки. Буквы тоже вводит, но не все.',
    'доска́|ж|Три колонки. В средней лежит всё.|где висят задачи: ждут, делаем, готово',
    'ско́ро|нар|Дата выхода версии 2.0. Не менялась с 2018 года.',
    'ре́тро|с|Час, чтобы договориться о том же, о чём в прошлый раз.|встреча «что у нас пошло не так»',
    'мажо́р|м|Первая цифра версии. Когда она растёт, всё ломается официально.',
    'сеа́нс|м|Истёк. Форма на сорок полей была почти заполнена.',
    'о́пция|ж|Галочка, которую включил один клиент. Поэтому она теперь навсегда.',
    'почти́|нар|Степень готовности, после которой остаётся ещё столько же.',
    'кобо́л|м|Мёртвый язык, на котором лежат все твои деньги.|родился в 1959-м, работает в банке',
    'по́рты|мн|8080 занят. Тобой, со вчерашнего дня.|двери, в которые стучатся программы',
    'долги́|мн|Технические. Берёшь ты, отдаёт тот, кто придёт после.|«сейчас быстро, потом переделаем»',
    'ка́пча|ж|Проверка, умеешь ли ты находить светофоры. Роботы уже умеют.',
    'стейт|м|То, о чём экран и сервер думают по-разному.|что программа помнит прямо сейчас',
    'вро́де|част|Отчёт о тестировании. Полная версия: «вроде работает».',
    'ауди́т|м|Неделя, когда с мониторов снимают стикеры с паролями.|проверка, приходят чужие люди'
  ];
  var EN = [
    'admin|n|Also the password.',
    'merge|v|Two opinions, one file, no survivors.|to join two branches of code',
    'cache|n|Why you can’t see your fix. Also why nobody else can see the bug.|a saved copy that makes things faster',
    'epoch|n|1 January 1970. Where every null date goes to live.|the moment computers count time from',
    'sleep|v|sleep(5). The test passes now. Don’t touch it.|makes the program wait',
    'modem|n|It sang. If you can still hum it, your back probably hurts.|internet over a phone line',
    'login|n|You remember it right after you reset the password.',
    'regex|n|It matched everything you tested. Then somebody’s name had an apostrophe.|a pattern for searching text',
    'pixel|n|One of them is off. The designer already knows.',
    'agile|adj|You may change anything except the deadline.',
    'stack|n|Last in, first blamed.|a pile: you take things off the top',
    'maybe|adv|The most accurate estimate you’ve ever given.',
    'mouse|n|Barely used by Vim people. Highly valued by cats.',
    'cloud|n|Somebody else’s computer, now with your credit card attached.',
    'major|adj|The version number that breaks everything, but officially.|the 1 in 1.2.3',
    'layer|n|One more will fix it. That’s what the last one was for.',
    'nginx|n|Pronounced “engine x”. You’ve been saying it wrong in meetings.|a web server',
    'image|n|Two gigabytes of Debian around your forty lines of code.|what a container starts from',
    'input|n|The label says “phone number”. They typed “yes”.',
    'issue|n|Opened by you in 2019. Closed by a bot for inactivity.|a bug report or a wish',
    'vibes|n|The architecture document.',
    'enter|n|The key you pressed a second before noticing there was no WHERE.',
    'badge|n|Always hangs with your name facing your stomach.',
    'class|n|It began as a Dog that extends Animal. Now it sends invoices.|a blueprint for objects',
    'works|v|On my machine.',
    'crash|n|The honest kind of failure.',
    'pager|n|It knows when you’re asleep.|wakes up whoever is on call',
    'blame|n|A Git command that usually ends with your own name.|shows who wrote each line',
    'linux|n|This is its year on the desktop. So was last year.',
    'token|n|Expires one minute before you find the bug.|a temporary pass instead of a password',
    'trust|n|Zero, according to the security team.',
    'fonts|n|The mockup has six. The user sees Arial.',
    'hacky|adj|It works. We don’t talk about how.',
    'looks|v|“Looks good to me.” Time spent looking: four seconds.',
    'point|n|Definitely not hours. One of them is two hours.|what tasks are measured in',
    'retry|v|To do the same thing again and expect a 200.',
    'macro|n|Code that writes code that nobody can step through.',
    'setup|n|Fourteen steps in the readme. Step three broke in 2021.',
    'pivot|n|What you call it when nobody wanted the first product.',
    'basic|n|10 PRINT, 20 GOTO 10. You were eight and it was perfect.|the language old home computers woke up in',
    'spawn|v|To start a child process and never call.',
    'hover|n|A beautiful effect nobody on a phone will ever see.',
    'pizza|n|Overtime, payable in slices.',
    'colon|n|Python wants one. You typed a brace out of habit.',
    'yield|kw|To pause a function and hope somebody comes back for it.',
    'alpha|n|Software whose authors are being honest.|the version before beta',
    'panic|n|What the kernel does in public and you do in private.',
    'ghost|n|A recruiter, three interviews later.',
    'babel|n|Turns the JavaScript you wrote into the JavaScript you were running from.',
    'smell|n|What your code has, according to someone with a book.',
    'kitty|n|A terminal emulator. Also whoever is asleep on the keyboard.',
    'cable|n|The answer, four hours into the investigation.',
    'guest|n|The Wi-Fi network that works better than yours.',
    'sorry|adj|A complete postmortem, if you’re brave.',
    'specs|n|Written after the code, to match it.|what the program is supposed to do',
    'stale|adj|A branch, a cache, a pull request. Never the bugs.|left alone for too long',
    'types|n|Mostly “any”.|what a value is allowed to be',
    'mocks|n|Everything passed, because nothing real was involved.|stand-ins for real services in tests',
    'ninja|n|A job title. The job is updating the year in the footer.',
    'latex|n|You moved one figure. It’s on page nine now.|typesets papers, its own way',
    'vault|n|Where secrets live, apart from the ones in the README.',
    'focus|n|An outline the designer removed. Good luck, Tab key.',
    'dummy|n|John Doe, 123 Main Street. He has an account in every production database.|fake data for testing',
    'logic|n|The business kind lives in a stored procedure nobody opens.',
    'scrum|n|Meetings, with some coding in between.',
    'stage|v|To add everything you changed, plus a file called .env.|to pick changes for the next commit',
    'event|n|Everybody subscribed. Nobody unsubscribed. There’s your leak.',
    'rails|n|It all works by magic, until the day you need to change the magic.|for websites in Ruby',
    'mount|v|It worked until the network drive went home for the night.|to plug a disk into the system',
    'lorem|n|Placeholder text. Reaches production more often than your features do.',
    'daily|n|Fifteen minutes. Bring a chair.|a morning meeting, held standing up',
    'empty|adj|What the query returned. This morning it returned all the customers.',
    'shift|n|Press it five times and Windows offers to help. Nobody has ever said yes.',
    'async|kw|It will be done at some point, by somebody, probably.|lets the rest of the code carry on',
    'users|n|They will find the one button you didn’t test.',
    'float|n|0.1 + 0.2 = 0.30000000000000004. Do not use for money.|a number with a decimal point',
    'clock|n|The server’s is four minutes ahead. Your token isn’t valid yet.',
    'build|n|Passes on the second try. Nobody asks what changed.|turning code into something that runs',
    'green|adj|The colour of the tests. Nobody has checked what they test.',
    'redux|n|Four files to change one boolean.|where a React app keeps its data',
    'chmod|cmd|777, just to see if it helps. That was four years ago.|decides who can touch a file',
    'route|n|/users/new is now the profile of a user called “new”.|which address opens which page',
    'flaky|adj|Passes if you run it again. So you run it again.|about a test that can’t decide',
    'weeks|n|“Two weeks.” Nobody said which two.',
    'bytes|n|There are 1,024 in a kilobyte, unless you’re selling the disk.',
    'shell|n|A black window that makes your family think you’re hacking.',
    'flags|n|Switches for features. One person knew which was which.',
    'kebab|n|a-name-with-a-skewer-through-it.',
    'reply|v|Meant for one person. Went to all four hundred.',
    'reset|v|Comes in soft, mixed and hard. People learn about hard the hard way.|to move a branch back in time',
    'catch|kw|Often empty inside.|the block that should deal with the error',
    'chair|n|The most expensive part of the setup. The cat has it.',
    'clone|v|The only Git command nobody has ever regretted.|to copy a whole project to your machine',
    'fixed|adj|A commit message. The next one says “fixed for real”.',
    'epics|n|Tickets that will outlive you.',
    'weird|adj|“That’s weird.” The debugging has begun.',
    'tuple|n|A list that has made up its mind.|a list you can’t change',
    'cobol|n|A dead language your salary depends on.|born in 1959, works at a bank',
    'proxy|n|The thing between you and the thing, whenever the thing isn’t working.|passes your requests along',
    'notch|n|The part of the phone your header is hiding behind.',
    'patch|n|A small fix for the big fix.',
    'demos|n|Where bugs go to meet the stakeholders.',
    'wheel|n|Reinvented quarterly.',
    'falsy|adj|Zero, null, NaN and an empty string walk up to an if. None of them gets in.',
    'robot|n|You’re not one. Prove it again.',
    'sales|n|They already promised it for Friday.',
    'swift|n|A language that changes its mind every September.|what iPhone apps are written in',
    'spike|n|Either you went viral or somebody’s retry loop did.|a sudden jump on the graph',
    'props|n|Handed down through nine components to reach one button.|what a React component is given',
    'leaks|n|Fixed by restarting the server every night at four.|memory nobody gives back',
    'brace|n|Same line or next line. Friendships have ended over it.',
    'owner|n|Listed in the file. Left the company in 2021.|whoever answers for this code',
    'perks|n|Free snacks, because the raise didn’t happen.',
    'mongo|n|No schema. Ask Dave, he remembers it.|a database',
    'trees|n|Drawn with the root at the top, by people who rarely go outside.|data that branches',
    'joins|n|Left, right, inner, outer. You type “left” and hope.|ways to combine two tables',
    'parse|v|To find out what the other team meant by “JSON”.|to turn text into data',
    'bloat|n|Everything in the app that you didn’t write.',
    'noted|adj|It will never be spoken of again.',
    'broke|v|It did this on its own, according to everyone.',
    'hooks|n|They run before every commit. Everyone knows the flag that skips them.|scripts that start on their own',
    'queue|n|Where jobs wait for someone to restart the worker.|first come, first served',
    'turbo|n|A button on old PCs. Its job was to slow them down.',
    'union|n|A or B in TypeScript. Still under discussion in the rest of tech.',
    'email|n|What this meeting could have been.',
    'gnome|n|Removed the setting you used. It’s simpler this way.|a desktop for Linux',
    'force|n|What you add to a push when you’ve run out of arguments.|overwrites whatever was there',
    'alert|n|Fires at 3 a.m. to say it’s over now.',
    'frame|n|A website inside your website. It has its own cookie banner.',
    'print|n|The debugger people actually trust.',
    'space|n|Four of them make a tab. Two make an argument.',
    'super|kw|Calls the parent. You should too.',
    'retro|n|A meeting where everyone agrees to do what the last one agreed on.',
    'proof|n|Of concept. In production since 2019.|a quick test of an idea',
    'react|n|A library for buttons. Needs two hundred megabytes to start.',
    'index|n|Makes reads fast and whoever forgot it famous.|a database’s table of contents',
    'serif|n|The little feet on letters. Removed in the last rebrand.',
    'valid|adj|Your email has a plus sign in it, so the form disagrees.',
    'slide|n|Tiny code and the words “you probably can’t read this”.',
    'later|adv|When the tests will be written.',
    'dates|n|Month first, day first, or the one that actually sorts.',
    'slack|n|Something you never get at work, so they named the chat after it.',
    'while|kw|A loop you meant to leave.',
    'maven|n|Downloads half the internet to print “Hello, world”.|builds Java projects',
    'limit|n|A hundred requests a minute. You find out on the 101st.',
    'icons|n|Hamburger, kebab, meatballs. Still not lunch.',
    'notes|n|“Bug fixes and performance improvements.”|what’s new in this release',
    'merch|n|The hoodie outlived the startup.|things with a logo on',
    'never|adv|How often this line runs, according to the comment.',
    'nulls|n|Their inventor called them a billion-dollar mistake. You’ve added a few since.',
    'xcode|n|Twelve gigabytes. Needs forty free to update.|where iPhone apps are made',
    'graph|n|Flat since March. The exporter died in March.',
    'width|n|100%, and then the scrollbar shows up.',
    'muted|adj|You’ve been talking for two minutes. Nobody heard any of it.',
    'amend|v|To rewrite history because of a typo.|to redo your last commit',
    'fatal|adj|“Not a git repository.” A bit dramatic for a wrong folder.',
    'model|n|94% accurate. Nobody asks about the other six.',
    'slash|n|There are two kinds. Windows picked the other one.',
    'label|n|“Good first issue.” It wasn’t.|a tag on a task',
    'child|n|A process. If its parent dies, init adopts it. Unix has a heart.',
    'azure|n|A cloud with two hundred services, all of them renamed last week.|Microsoft’s, naturally',
    'batch|n|Runs at night, fails at night, gets noticed on Thursday.|a pile of work done in one go',
    'theme|n|Dark. The other one is for screenshots.',
    'poker|n|Estimating with cards. The house always says eight.',
    'chore|n|A commit type for work nobody will thank you for.',
    'quote|n|The straight kind works. The curly kind came from Word.',
    'trace|n|Forty lines of framework and one line of you.|the calls that led to the error',
    'figma|n|Where every button fits.|where designers draw the app',
    'audit|n|214 vulnerabilities. Run the fix and get 230.|a check for known security holes',
    'modal|n|Are you sure you want to read this definition?|a window that blocks everything until you answer',
    'coder|n|Somewhere between “I watched a tutorial” and “who wrote this?”.',
    'phish|v|“Hi, it’s your CEO. I’m in a meeting. Buy gift cards.”|to con someone by email',
    'slice|n|A window onto somebody else’s array. Append at your own risk.',
    'prune|v|To free forty gigabytes, including the volume you needed.|to delete what looks unused',
    'clean|adj|The kind of code you’re going to write next time.',
    'today|adv|When the client needs it. It has always been today.',
    'teams|n|Microsoft’s chat app. It has opened itself again.',
    'hosts|n|A text file you edited in 2017 to test something. It’s still there.',
    'toast|n|A notification that disappears before you finish rea',
    'repro|n|Steps that make the bug happen, unless somebody is watching.',
    'story|n|As a user, I want a button, so that the points add up.|a task told from the user’s side',
    'hello|int|The first program you wrote. Possibly the last one you finished.',
    'stash|v|To bury code in the yard and forget where.|to put changes aside for now',
    'const|kw|A promise about the variable. The object inside never signed it.|a variable you can’t reassign',
    'agent|n|Fixed the failing test by deleting it.|an AI with access to your code',
    'reorg|n|The same people, the same work, a new name for the channel.',
    'redis|n|Just a cache, until you find out it’s the only copy.|a fast database that lives in memory',
    'query|n|Ran in two milliseconds on your laptop’s eleven rows.|a question for the database',
    'camel|n|aNameWithHumpsInTheMiddle.',
    'fault|n|Comes after “segmentation”. Usually yours.',
    'socks|n|With a logo on them. The real reason anyone goes to conferences.',
    'tweak|n|A change too small to test and big enough to take down login.',
    'excel|n|The most popular database in the world.',
    'touch|cmd|Creates a file with nothing in it. Popular with management.',
    'align|v|What teams do in meetings and divs refuse to do.',
    'final|adj|A file name suffix, usually followed by 2.',
    'raise|n|An exception in Python. Also an exception in your career.',
    'break|kw|Easy to forget in a switch. Easier to forget in a workday.',
    'virus|n|The one program that installed on the first try.',
    'small|adj|“Small change.” Forty-one files.',
    'emoji|n|One character long. Or seven, depending on who’s counting.',
    'board|n|Where cards move right and work moves sideways.',
    'array|n|Starts at zero. The arguments about it start at one.|a numbered list',
    'flask|n|A micro-framework, plus the thirty packages that make it macro.|for websites in Python',
    'ports|n|8080 is taken. By you, yesterday.|numbered doors into a computer',
    'click|n|Fires twice, but only on the one phone QA has.',
    'typos|n|One of them made it into the HTTP standard. It’s staying.|the header really is spelled “referer”',
    'tests|n|Written last, skipped first.|code that checks your code',
    'await|kw|The polite way to do nothing.|pauses until the answer arrives',
    'tilde|n|Home sweet home, unless it comes right after rm -rf.|the ~ sign, your home folder',
    'scala|n|For people who found Java too easy to read.|a language',
    'chaos|n|A branch of engineering, apparently.|breaking servers on purpose, to be ready',
    'field|n|Required. Nobody knows what for.',
    'infra|n|The team you message when it isn’t DNS. It’s DNS.|the people who keep the servers alive',
    'hired|adj|They loved your binary trees. You’ll be moving divs.',
    'minor|adj|The version number that wasn’t supposed to break anything.|the 2 in 1.2.3',
    'range|n|Up to, but not including, the one you needed.',
    'onion|n|An architecture with layers. It also makes you cry.',
    'stars|n|What open-source maintainers get instead of money.',
    'quick|adj|“Quick question.” There goes your afternoon.',
    'kafka|n|Named after a writer. Anyone who has debugged a consumer group knows why.|carries messages between services',
    'miner|n|The only process on your server that makes money. For somebody else.|digs for crypto',
    'style|n|The last !important wins.|CSS: colours, margins and grudges',
    'debug|v|To add print statements until the shame outweighs the bug.',
    'guess|n|What an estimate is called before it goes into the spreadsheet.',
    'draft|n|A pull request you’re still allowed to be ashamed of.',
    'throw|kw|To make it somebody else’s problem, one level up.|how code reports an error',
    'stuck|adj|Two days on your own, two minutes after you ask somebody.',
    'emacs|n|You can do anything in it. First you configure it, for about nine years.|a text editor, allegedly',
    'table|n|There’s one called users2. Nobody knows why. Nobody drops it.',
    'state|n|What the screen and the server disagree about.|what the app remembers right now',
    'offer|n|A letter that helps your current boss find the budget.',
    'smoke|n|The first test. Also what comes out if it fails.',
    'magic|n|A number in the code that nobody dares to name.',
    'scope|n|It creeps. Always in, never out.|what you agreed to build',
    'fetch|v|To collect what everybody did without having to deal with it yet.',
    'comma|n|The missing one is on line 1. The error is on line 340.',
    'cargo|n|The part of Rust that everyone agrees on.|builds Rust projects',
    'alias|n|gs, because “git status” was eating your whole day.|a short name for a long command',
    'popup|n|Asks for your email before you’ve read a single word.',
    'error|n|“Something went wrong.” Thanks.',
    'pitch|n|“It’s like Uber, but for cats.”'
  ];
  var POS = {
    ru: { 'м': 'сущ., м. р.', 'ж': 'сущ., ж. р.', 'с': 'сущ., ср. р.', 'мн': 'сущ., мн. ч.', 'нар': 'наречие', 'мест': 'местоимение', 'гл': 'глагол', 'пр': 'прил.', 'част': 'частица', 'сост': 'в знач. сказ.' },
    en: { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', kw: 'keyword', cmd: 'command', int: 'interjection' }
  };
  var BOOK = { ru: RU, en: EN };
  function plain(s) { return s.toLowerCase().replace(/\u0301/g, '').replace(/ё/g, 'е'); }
  function entry(l, i) { var q = BOOK[l][i].split('|'); return { l: l, w: plain(q[0]), a: q[0], p: q[1], d: q[2], x: q[3] || '' }; }
  var KNOWN = { ru: {}, en: {} };
  ['ru', 'en'].forEach(function (l) { BOOK[l].forEach(function (s, i) { KNOWN[l][entry(l, i).w] = 1; }); });
  /* слово дня. Тренировка берёт слова, до которых на задаче дня ещё не меньше ста дней */
  function pick(l, day, rnd) {
    var n = BOOK[l].length, far = Math.min(100, n >> 1), k = rnd ? far + rnd(n - far) : 0;
    return entry(l, (((day - 1 + k) % n) + n) % n);
  }

  /* ---------- проверка: 2 на месте, 1 есть, 0 нет; повторы букв считаем честно ---------- */
  function check(s, w) {
    var r = [0, 0, 0, 0, 0], left = {}, i;
    for (i = 0; i < 5; i++) if (s[i] === w[i]) r[i] = 2; else left[w[i]] = (left[w[i]] || 0) + 1;
    for (i = 0; i < 5; i++) if (!r[i] && left[s[i]]) { r[i] = 1; left[s[i]]--; }
    return r;
  }

  /* ---------- клавиатура: 31 клавиша, Ё живёт на Е, Ъ на Ь ---------- */
  var ROWS = { ru: ['йцукенгшщзх', 'фывапролджэ', '<ячсмитьбю>'], en: ['qwertyuiop', 'asdfghjkl', '<zxcvbnm>'] };
  var LINE = { ru: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'], en: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'] };
  var CODE = 'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Backquote'.split(' ');
  var JC = 'йцукенгшщзхъфывапролджэячсмитьбюе';
  function letter(l, e) {
    var k = e.key.toLowerCase().replace('ё', 'е');
    if (k.length === 1 && LINE[l].join('').indexOf(k) >= 0) return k;
    if (l === 'en') return /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : '';
    return JC[CODE.indexOf(e.code)] || '';
  }

  /* почему кот не примет попытку; пустая строка значит примет */
  function refuse(l, s, past) {
    var en = l === 'en', n = (s.match(en ? /[aeiouy]/g : /[аеиоуыэюя]/g) || []).length, back = s.split('').reverse().join('');
    if (past.indexOf(s) >= 0) return 'again';
    if (LINE[l].some(function (r) { return r.indexOf(s) >= 0 || r.indexOf(back) >= 0; })) return 'walk';
    if (/(.)\1\1/.test(s)) return 'three';
    if (!n) return 'mute';
    if (n === 5) return 'sing';
    if (/^[ьъы]/.test(s)) return 'soft';
    if (/ъ$/.test(s)) return 'yat';
    if (/[аеиоуыэюяй][ьъ]/.test(s)) return 'sign';
    return (en ? /[^aeiouy]{4}/.test(s) && !/ngst|^sch/.test(s) : /[^аеиоуыэюяьъ]{4}/.test(s) && !/^вткн/.test(s)) ? 'mash' : '';
  }

  /* ---------- стенды и названия состояний ---------- */
  var ENV = [['локалка', 'local'], ['дев', 'dev'], ['тест', 'test'], ['стейдж', 'staging'], ['канарейка', 'canary'], ['прод', 'prod']];
  var POSE = ['loaf', 'stare', 'judge', 'laptop', 'hunt', 'pray'];
  var NAME = [['нет', 'есть, но не тут', 'на месте'], ['not in it', 'wrong spot', 'right spot']];

  /* ---------- мысли кота: до 33 знаков, чтобы на узком телефоне влезали одной строкой ---------- */
  var SAY = {
    start: [['Любое слово из пяти букв. Я жду', 'Any five-letter word. I’ll wait'], ['Пять букв, слово любое. Начинай', 'Five letters, any word. Go on']],
    back: [['О, вернулся. Слово ещё тут', 'You’re back. So is the word']],
    again: [['Это уже было. Ответ тот же', 'Already tried. Same answer'], ['Перезапуск не поможет, уже было', 'Rerunning it won’t help']],
    walk: [['Так печатаю только я. Не считаю', 'That’s how I type. Not a word'], ['Это я прошёл по клавишам? Заново', 'Did I walk on the keys? Try again']],
    three: [['Залипла клавиша? Не считаю', 'Stuck key? That one’s free'], ['Уснул на клавише? Не считаю', 'Asleep on a key? Doesn’t count']],
    mute: [['Без гласных? Это имя переменной', 'No vowels? That’s a variable name'], ['Гласных нет, слова тоже. Заново', 'No vowels, no word. Try again']],
    sing: [['Одни гласные. Так ору я в пять', 'All vowels. That’s me at 5 a.m.']],
    soft: [['С этой буквы слов не бывает', '']],
    yat: [['Ъ на конце. До 1918 года годилось', '']],
    sign: [['Знак после гласной? Не считаю', '']],
    mash: [['Четыре согласных подряд. Не верю', 'Four consonants in a row? No way'], ['Это звук упавшего прода. А слово?', 'That’s a noise. I need a word']],
    zero: [['Пусто. Зато пять букв отпали', 'Nothing. Five letters ruled out'], ['Мимо всего. Бывает и на проде', 'All wrong. I’ve seen that ship'], ['Ни одной. Я бы лёг и подумал', 'Not one. I’d lie down and think'], ['Тоже результат. Отрицательный', 'A negative result is a result']],
    one: [['Что-то зашевелилось', 'Something moved'], ['Одна зацепка. Мне хватало', 'One clue. I’ve hunted on less'], ['Уже не пусто. Копай дальше', 'Not nothing. Keep digging'], ['Ухом повёл. Пока не встаю', 'One ear up. Not getting up yet']],
    two: [['Две есть. Уже похоже на план', 'Two. That’s nearly a plan'], ['Две буквы. Я проснулся', 'Two letters. I’m awake now'], ['Две. На собесе бы кивнули', 'Two. An interviewer would nod']],
    mix: [['Буквы те. Порядок как в конфиге', 'Right letters, config-file order'], ['Осталось отсортировать', 'Now you just have to sort it'], ['Все свои, но сели не туда', 'All here, all in the wrong seats']],
    warm: [['Тепло. Сажусь поближе', 'Warm. I’m moving closer'], ['Чую. Оно рядом', 'I can smell it'], ['Хвост уже дёргается', 'My tail has started twitching'], ['Не спугни', 'Don’t scare it off']],
    four: [['Одна буква. С ней и сидят до утра', 'One letter left. The 3 a.m. one'], ['Почти. Самое опасное слово', 'Almost. The most dangerous word'], ['Осталась одна. Как всегда', 'One left. There’s always one']],
    known: [['Наше слово. Но сегодня другое', 'One of ours. Not today’s, though'], ['Есть в словаре. Загадали не его', 'It’s in the book. Not the answer']],
    stale: [['Это вчерашнее. Кэш почисти', 'Yesterday’s word. Stale cache']],
    catty: [['Вкусное слово. Но не то', 'Tasty word. Not the answer'], ['Это ты для меня. Спасибо, мимо', 'That one was for me. Thanks, no']],
    dead: [['Вычеркнутые не возвращаются', 'Crossed-out letters stay out'], ['Этой буквы и раньше не было', 'That letter was out last time too']],
    lost: [['Буква стояла верно. Зачем трогал', 'It was in place. Why touch it'], ['Работало же. Кто трогал', 'It was working. Who touched it']],
    canary: [['Канарейка. Моё любимое окружение', 'Canary. My favourite environment'], ['Пятая попытка. Птичка нервничает', 'Fifth try. The bird looks nervous']],
    prod: [['Последняя. Дальше пользователи', 'Last one. After this, the users'], ['Последняя попытка. Я не смотрю', 'Last try. I’m not watching']],
    win: [['Кто-то подсматривал', 'You peeked'], ['Я даже не успел проснуться', 'I didn’t even wake up'], ['Хороший прыжок', 'Nice pounce'], ['Поймали. Пахнет стейджем', 'Got it. Smells like staging'], ['Вкусная была', 'It was delicious'], ['За хвост, уже в дверях', 'By the tail, halfway out the door']],
    lose: [['Вылетело. Я отвернулся', 'It’s gone. I’m looking away']]
  };
  var MOOD = { again: 'half', walk: 'squint', three: 'half', mute: 'half', sing: 'half', soft: 'half', yat: 'squint', sign: 'half', mash: 'squint', zero: 'half', mix: 'squint', warm: 'big', four: 'wide', stale: 'half', catty: 'big', dead: 'squint', lost: 'angry', canary: 'big', prod: 'wide', lose: 'sad' };
  var CATTY = { ru: 'мышка мышки рыбка рыбки кошка кошки котик птица птицы птичк миска лапка лапки хвост усики сырок', en: 'mouse kitty birds treat tails purrs meows claws tunas catty' };

  /* ---------- итог по стендам: заголовок, пояснение, что писать в чат, поза ---------- */
  var ENDS = [
    [['Поймано ещё на локалке', 'Caught on localhost'], ['С первой попытки. Дальше твоего компьютера оно не ушло. Это или телепатия, или чтение исходников.', 'First try. It never left your machine. You’re either psychic or you read the source.'], ['на локалке', 'on localhost'], 'senior'],
    [['Поймано на дев\u2060-\u2060стенде', 'Caught in dev'], ['Со второй попытки. Никто даже тикет завести не успел.', 'Second try. Nobody even had time to open a ticket.'], ['на дев-стенде', 'in dev'], 'belly'],
    [['Поймано на тесте', 'Caught in testing'], ['С третьей попытки. Тестировщик как раз открывал ноутбук.', 'Third try. QA was just opening the laptop.'], ['на тесте', 'in testing'], 'belly'],
    [['Поймано на стейдже', 'Caught on staging'], ['С четвёртой попытки, на генеральной репетиции прода. Вот, оказывается, зачем она нужна.', 'Fourth try, at the dress rehearsal for prod. So that’s what staging is for.'], ['на стейдже', 'on staging'], 'loaf'],
    [['Поймано на канарейке', 'Caught in canary'], ['С пятой попытки. Слово увидел один процент пользователей. Канарейку больше никто не увидит.', 'Fifth try. One percent of users saw the word. Nobody will see the canary again.'], ['на канарейке', 'in canary'], 'fat'],
    [['Поймано уже на проде', 'Caught in production'], ['С шестой попытки. Откатили, пока никто не заметил.', 'Sixth try. Rolled back before anyone noticed.'], ['на проде', 'in production'], 'liquid']
  ];

  /* воробей. На стенде «канарейка» перекрашивается */
  function bird(c, d) {
    return '<svg viewBox="0 0 46 38" aria-hidden="true"><path d="M20 30v6M27 30v6" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><path d="M7 21L2 12l11 3Q17 5 27 5q11 1 11 13T25 31Q12 31 7 21Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/><path class="wd-wing" d="M11 18q9 -5 16 2q-6 8 -14 4z" fill="' + d + '" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M37 13l7 4l-7 4z" fill="#ff9d1c" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="31" cy="13" r="2.4" fill="' + INK + '"/></svg>';
  }
  var ICON = {
    '<': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v8H6m5 -6l-6 6l6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="miter"/></svg>',
    '>': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h13v14H9L2 12zM12 9l6 6m0 -6l-6 6" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>'
  };

  Play.add({
    id: 'word', name: ['Слово не воробей', 'Cat got your word'], pose: 'hunt',
    about: ['Слово из пяти букв летит на прод. Поймай раньше.', 'A five-letter word is on its way to prod. Catch it.'],
    rules: [
      ['Угадай слово из словаря программиста.', 'Guess a word programmers use.'],
      ['[К2] на месте, [О1] есть, но не тут, [Т0] нет в слове.', '[C2] right spot, [A1] wrong spot, [T0] not in the word.'],
      ['Промах, и слово ближе к проду. Попыток шесть.', 'A miss moves it closer to prod. Six tries.']
    ],
    ranks: [[0, ['Конечный пользователь', 'End user']], [5, ['Дежурный по проду', 'On call']], [7, ['Тестировщик', 'QA']], [9, ['Телепат', 'Mind reader']]],
    ink: function (s) { return s.replace(/\[(.)(\d)\]/g, '<b class="wd-t s$2">$1</b>'); },
    lab: { book: BOOK, entry: entry, pick: pick, check: check, refuse: refuse, letter: letter, known: KNOWN, say: SAY },
    cover: function () {
      var tile = function (x, y, f, b, r, more) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(.8)"><path d="M-7 16v9M7 16v9" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/><path d="M-17 -3l-12 -10v16z" fill="' + b + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><rect x="-18" y="-19" width="36" height="36" rx="6" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' + (more || '') + '<path d="M18 -7l12 6l-12 5z" fill="#ff9d1c" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/><circle cx="8" cy="-6" r="3.8" fill="' + INK + '"/></g>'; };
      return '<svg viewBox="0 0 240 150" aria-hidden="true"><path d="M0 0h240v150H0z" fill="#ffc861"/><path d="M104 34h42a10 10 0 0 0 -3 -19a15 15 0 0 0 -27 -4a12 12 0 0 0 -12 23z" fill="#fffdf4"/><path d="M0 90Q120 104 240 88" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
        '<g transform="translate(46 95) scale(.56)">' + Cat.face('tabby', 'big') + '</g>' +
        tile(124, 77, '#5ac85a', '#3d9a3d', 0) + tile(173, 75, '#fffdf4', '#ddd3b6', 0, '<path d="M-1 -19h13q6 0 6 6v13z" fill="#fcd12e" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>') +
        tile(214, 62, '#a9b7bd', '#8a9aa1', -14, '<path d="M-6 4q-20 -14 -16 -38q20 10 26 32z" fill="#8a9aa1" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>') +
        '<path d="M-4 124h248v30H-4z" fill="#c17f45" stroke="' + INK + '" stroke-width="4.5"/><path d="M78 154Q76 116 92 102" fill="none" stroke="' + INK + '" stroke-width="23" stroke-linecap="round"/><path d="M78 154Q76 116 92 102" fill="none" stroke="#9b8f86" stroke-width="14" stroke-linecap="round"/><ellipse cx="94" cy="99" rx="11" ry="9.5" fill="#e9e0d4" stroke="' + INK + '" stroke-width="4"/></svg>';
    },
    start: function (api) {
      var box = api.box, l, ru, ans, S = {}, W = {}, over = false, el = {}, rows = [], keys = {}, st = {}, flip = null, said = {}, ptr = {}, rep = null, jobs = [], log = [], note = '';
      ['ru', 'en'].forEach(function (k) {
        var q = api.saved && api.saved[k], ok = q && Array.isArray(q.g);
        S[k] = { g: ok ? q.g.filter(function (s) { return typeof s === 'string' && s.length === 5; }).slice(0, 6) : [], t: ok && typeof q.t === 'string' ? q.t.slice(0, 5) : '' };
        W[k] = pick(k, api.day, api.daily ? null : api.rnd);
      });
      function later(ms, f) { var q = api.after(ms, f); jobs.push(q); return q; }
      function save() { api.save(S); }
      /* мышкой нажали EN или звук, фокус остался на кнопке: отпускаем, иначе Enter нажмёт её ещё раз */
      function free() { var a = document.activeElement; if (a && a !== document.body && !a.matches(':focus-visible')) a.blur(); }

      /* ---------- кот думает вслух: строкой в игре, а где рядом с ним есть место, ещё и облачком ---------- */
      function think(kind, loud) {
        var a = SAY[kind].filter(function (q) { return !said[q[0]]; }), q; if (!a.length) a = SAY[kind];
        q = a[Math.floor(Math.random() * a.length)]; said[q[0]] = said[kind] = 1; tell(q[ru], MOOD[kind], loud);
      }
      function tell(s, eyes, loud) {
        log.push(s); el.log.innerHTML = log.slice(-5).map(function (x, i, a) { return '<li' + (loud && i === a.length - 1 ? ' class="loud"' : '') + '>' + api.esc(x) + '</li>'; }).join('');
        el.face.innerHTML = '<svg viewBox="-76 -78 152 144" aria-hidden="true">' + Cat.face('tabby', eyes || 'open') + '</svg>';
        el.sr.textContent = note + s; note = ''; if (innerWidth > 900) D.bubble(s, 3600);
      }

      /* ---------- поле ---------- */
      function open() {
        jobs.forEach(function (q) { q(); }); if (rep) rep(); jobs = []; rep = flip = null; free();
        l = D.lang(); ru = l === 'ru' ? 0 : 1; ans = W[l].w; over = false; rows = []; keys = {}; st = {}; log = []; ptr = {};
        box.innerHTML = '<div class="wd"><div class="wd-grid" lang="' + l + '">' + ENV.map(function (q) { return '<div class="wd-row"><span class="wd-env">' + q[ru] + '</span><b></b><b></b><b></b><b></b><b></b></div>'; }).join('') + '<i class="wd-bird">' + bird('#b9793c', '#7d4d20') + '</i></div>' +
          '<div class="wd-side"><section class="wd-know"><h3>' + ['Что известно', 'So far'][ru] + '</h3>' + [2, 1, 0].map(function (m) { return '<p><b class="s' + m + '" aria-hidden="true">' + ['А', 'A'][ru] + '</b>' + NAME[ru][m] + '<span></span></p>'; }).join('') + '</section>' +
          '<div class="wd-say" aria-hidden="true"><i></i><ul class="wd-log"></ul></div><div class="wd-keys" lang="' + l + '" role="group" aria-label="' + ['Буквы', 'Letters'][ru] + '">' + ROWS[l].map(function (r) {
            return '<div>' + r.split('').map(function (c) {
              return '<button type="button" data-k="' + c + '" aria-label="' + (c === '<' ? ['Проверить', 'Submit'][ru] : c === '>' ? ['Стереть', 'Delete'][ru] : c) + '"' + (ICON[c] ? ' class="wd-big"' : '') + '><span>' + (ICON[c] || c.toUpperCase() + (c === 'е' ? '<i>Ё</i>' : c === 'ь' ? '<i>Ъ</i>' : '')) + '</span></button>';
            }).join('') + '</div>';
          }).join('') + '</div></div><p class="wd-sr" role="status"></p></div>';
        ['grid', 'keys', 'bird', 'log', 'sr'].forEach(function (n) { el[n] = box.querySelector('.wd-' + n); });
        el.root = box.firstChild; el.face = box.querySelector('.wd-say i'); el.know = box.querySelectorAll('.wd-know span');
        [].forEach.call(box.querySelectorAll('.wd-row'), function (r) { rows.push({ e: r, t: [].slice.call(r.querySelectorAll('b')) }); });
        [].forEach.call(el.keys.querySelectorAll('button'), function (b) { keys[b.dataset.k] = b; });
        S[l].g.forEach(function (s, r) { check(s, ans).forEach(function (m, i) { rows[r].t[i].textContent = s[i]; mark(r, i, m); }); });
        over = ended(); wire(); paint(); know(); perch(true); layout(api.w(), api.h());
        api.cat(POSE[Math.min(5, S[l].g.length)], 'tabby');
        if (over) later(500, finish); else think(S[l].g.length ? 'back' : 'start');
      }
      function ended() { var g = S[l].g; return g.length > 5 || g.length > 0 && g[g.length - 1] === ans; }
      function mark(r, i, m) {
        var c = S[l].g[r][i], b = keys[c]; rows[r].t[i].className = 's' + m;
        if (b && !(st[c] >= m)) { st[c] = m; b.className = 'k' + m; b.setAttribute('aria-label', c + ', ' + NAME[ru][m]); }
      }
      /* строка, которую набирают сейчас */
      function paint() {
        var r = S[l].g.length, t = S[l].t, i;
        rows.forEach(function (q, k) { q.e.classList.toggle('on', k === r && !over); q.e.classList.toggle('was', k < r); });
        if (r < 6) for (i = 0; i < 5; i++) { rows[r].t[i].textContent = t[i] || ''; rows[r].t[i].className = t[i] ? 'typed' : i === t.length ? 'next' : ''; }
        keys['<'].classList.toggle('ready', t.length === 5 && !over); hud();
      }
      function hud(free) {
        var r = S[l].g.length;
        api.hud((ru ? 'Try ' : 'Попытка ') + Math.min(6, r + !over) + (ru ? ' of 6' : ' из 6'), free ? ['попытка цела', 'try not used'][ru] : over ? '' : ['дальше ', 'next: '][ru] + (r < 5 ? ENV[r + 1] : ['пользователи', 'users'])[ru]);
      }
      /* что уже известно: буквы на местах, буквы без места, вычеркнутые */
      function know() {
        var at = ['', '', '', '', ''], need = {}, h = ['', '', ''];
        S[l].g.forEach(function (s) {
          var n = {}; check(s, ans).forEach(function (m, i) { if (m) { n[s[i]] = (n[s[i]] || 0) + 1; need[s[i]] = Math.max(need[s[i]] || 0, n[s[i]]); } if (m > 1) at[i] = s[i]; });
        });
        at.forEach(function (c) { if (c) need[c]--; h[0] += '<b' + (c ? ' class="s2"' : '') + '>' + c + '</b>'; });
        Object.keys(need).forEach(function (c) { while (need[c]-- > 0) h[1] += '<b class="s1">' + c + '</b>'; });
        h[2] = Object.keys(st).filter(function (c) { return !st[c]; }).sort().join(' ');
        h.forEach(function (x, i) { el.know[i].innerHTML = x; });
      }
      function perch(now) {
        var r = Math.min(5, S[l].g.length), b = el.bird; b.style.setProperty('--r', r);
        if (r === 4 || b.dataset.c) { b.innerHTML = r === 4 ? bird('#fce03a', '#e0a010') : bird('#b9793c', '#7d4d20'); b.dataset.c = r === 4 ? 1 : ''; }
        if (!now && !api.reduced) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
      }

      /* ---------- набор ---------- */
      function type(c, screen) {
        var q = S[l], z = q.t.slice(-1); if (over) return false;
        if (screen && c === 'ь' && (z === 'ь' || z === 'ъ')) q.t = q.t.slice(0, -1) + (z === 'ь' ? 'ъ' : 'ь');
        else if (q.t.length > 4) { nudge(keys['<']); return false; }
        else { q.t += c; if (screen && c === 'ь' && !said.hard) { said.hard = 1; tell('Ещё раз Ь, и будет Ъ'); } }
        api.sfx.move(); paint(); save(); return true;
      }
      function back() { var q = S[l]; if (over || !q.t) return; q.t = q.t.slice(0, -1); D.sound.noise(.03, 900, .25); paint(); save(); }
      function nudge(e) { if (api.reduced) return; e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }
      function no(kind, text) { api.sfx.bad(); api.buzz(40); nudge(rows[S[l].g.length].e); if (text) tell(text, 'half', true); else think(kind, true); hud(true); }
      function enter() {
        var q = S[l], n = 5 - q.t.length, why; if (over) return; settle();
        if (n) return no('', ru ? n + ' more letter' + (n > 1 ? 's' : '') : 'Ещё ' + n + ' ' + D.plural(n, ['буква', 'буквы', 'букв'], ['', '']));
        why = refuse(l, q.t, q.g); if (why) return no(why);
        q.g.push(q.t); q.t = ''; over = ended(); save(); paint(); reveal(q.g.length - 1);
      }

      /* ---------- переворот: пять щелчков за три четверти секунды ---------- */
      function reveal(r) {
        var m = check(S[l].g[r], ans), f = flip = { r: r, m: m, off: [], i: 0 };
        if (api.reduced) return settle();
        m.forEach(function (v, i) {
          f.off.push(later(i * 130, function () { rows[r].t[i].classList.add('flip'); }), later(i * 130 + 115, function () {
            mark(r, i, v); rows[r].t[i].classList.add('flop'); f.i = i + 1;
            if (v > 1) D.sound.tone(560 + i * 90, .06, { vol: .06 }); else if (v) D.sound.tone(420, .05, { type: 'triangle', vol: .09 }); else D.sound.noise(.04, 700, .4);
          }));
        });
        f.off.push(later(760, settle));
      }
      function settle() {
        if (!flip) return; var f = flip, i; flip = null; f.off.forEach(function (q) { q(); });
        for (i = f.i; i < 5; i++) mark(f.r, i, f.m[i]);
        know(); react(f.r, f.m);
      }
      function react(r, m) {
        var g = S[l].g, s = g[r], hit = 0, sum = 0, seen = {}, dead = false, lost = false;
        m.forEach(function (x) { if (x > 1) hit++; if (x) sum++; });
        note = s.split('').map(function (c, i) { return c + ': ' + NAME[ru][m[i]]; }).join(', ') + '. ';
        if (hit > 4) { rows[r].e.classList.add('won'); el.bird.classList.add('got'); api.cat(ENDS[r][3], 'tabby'); tell(SAY.win[r][ru], 'big'); later(api.reduced ? 700 : 1500, finish); return; }
        if (r > 4) { el.bird.classList.add('gone'); api.cat('butt', 'tabby'); think('lose'); later(api.reduced ? 900 : 1700, finish); return; }
        perch(); api.cat(POSE[r + 1], 'tabby');
        g.slice(0, r).forEach(function (p) { check(p, ans).forEach(function (x, i) { if (!x && ans.indexOf(p[i]) < 0) seen[p[i]] = 1; if (x > 1 && s[i] !== p[i]) lost = true; }); });
        s.split('').forEach(function (c) { if (seen[c]) dead = true; });
        think(r === 4 ? 'prod' : hit > 3 ? 'four' : api.daily && api.day > 1 && pick(l, api.day - 1).w === s ? 'stale' : CATTY[l].indexOf(s) >= 0 ? 'catty' : r === 3 ? 'canary' : lost ? 'lost' : KNOWN[l][s] && !said.known ? 'known' : sum > 2 ? hit && sum < 5 ? 'warm' : 'mix' : dead ? 'dead' : ['zero', 'one', 'two'][sum]);
      }
      function finish() {
        var g = S[l].g, n = g.length, won = g[n - 1] === ans, e = ENDS[n - 1], w = W[l].a.replace(/\u0301/g, '');
        api.end({
          win: won, score: won ? 11 - n : 0, pose: won ? e[3] : 'butt', coat: 'tabby',
          title: won ? [e[0][0] + ': ' + w, e[0][1] + ': ' + w] : ['Улетело на прод: ' + w, 'Escaped to production: ' + w],
          text: won ? e[1] : ['Слово прошло все шесть стендов, теперь оно у пользователей. Осталась запись в словаре.', 'It got through all six environments. The users have it now. All we kept is the dictionary entry.'],
          share: won ? ['Слово поймано ' + e[2][0] + ', попытка ' + n + ' из 6', 'Caught the word ' + e[2][1] + ', try ' + n + ' of 6'] : ['Слово улетело на прод', 'The word got past me and into prod'],
          rows: [[['Попытка', 'Try'], won ? [n + ' из 6' + (n > 1 ? ', минус ' + (n - 1) : ''), n + ' of 6' + (n > 1 ? ', minus ' + (n - 1) : '')] : ['все шесть мимо', 'all six missed']]],
          night: won ? ['Слово поймано ' + e[2][0] + ', попытка ' + n + ' из 6', 'Caught the word ' + e[2][1] + ', try ' + n + ' of 6'] : ['Слово улетело на прод', 'The word escaped to prod'],
          marks: g.map(function (s) { return check(s, ans).map(function (m) { return ['⬛', '🟨', '🟩'][m]; }).join(''); }).join('\n'),
          c: W[l], g: g
        });
      }

      /* ---------- экранные клавиши: берём ближайшую к пальцу, палец можно сдвинуть, не отрывая ---------- */
      function near(x, y) {
        var q = el.keys.getBoundingClientRect(), i = Math.max(0, Math.min(2, Math.floor((y - q.top) / q.height * 3))), best = null, min = 1e9;
        [].forEach.call(el.keys.children[i].children, function (b) { var z = b.getBoundingClientRect(), a = Math.max(z.left - x, x - z.right, 0) + Math.abs(x - (z.left + z.right) / 2) * .01; if (a < min) { min = a; best = b; } });
        return best;
      }
      function dip(b, on) { b.classList.toggle('down', on); }
      function press(b) {
        var c = b.dataset.k;
        if (c === '<') enter(); else if (c === '>') back(); else return type(c, true) ? S[l].t.length : 0;
        return 0;
      }
      function hold() { rep = api.after(90, function () { back(); hold(); }); }
      function lift(e) { var p = ptr[e.pointerId]; if (!p) return; dip(p.b, false); delete ptr[e.pointerId]; if (rep) { rep(); rep = null; } }
      function wire() {
        var k = el.keys;
        ['mousedown', 'contextmenu'].forEach(function (n) { k.addEventListener(n, function (e) { e.preventDefault(); }); });
        k.addEventListener('pointerdown', function (e) {
          if (e.button) return; var b = near(e.clientX, e.clientY);
          dip(b, true); ptr[e.pointerId] = { b: b, at: press(b) };
          if (b.dataset.k === '>') rep = api.after(420, hold);
        });
        k.addEventListener('pointermove', function (e) {
          var p = ptr[e.pointerId], q = S[l], b; if (!p || !p.at || q.t.length !== p.at) return; b = near(e.clientX, e.clientY);
          if (b === p.b || ICON[b.dataset.k]) return;
          dip(p.b, false); dip(b, true); p.b = b; q.t = q.t.slice(0, -1) + b.dataset.k; api.sfx.tick(); paint(); save();
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { k.addEventListener(n, lift); });
        k.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !e.detail) press(b); });
      }
      function flash(c) { var b = keys[c]; if (!b) return; dip(b, true); api.after(110, function () { dip(b, false); }); }

      /* ---------- размеры: клавиша не ниже 41, строка кота 18–22, остальное достаётся полю. Широкому экрану клавиши справа ---------- */
      function layout(w, h) {
        if (!w || !h || !el.root) return;
        var low = h < 270, tiny = w < 290, r = el.root.style, top = tiny ? 8 : 10, say = tiny ? 18 : 22, env, kh = Math.max(41, Math.min(62, Math.round(h * .117))), kw = Math.min(w - 2, 640), g, c, c2, side;
        c = (h - top - 3 * kh - say - 6) / 6; g = Math.max(3, Math.round(Math.min(c, (w - 80) / 5.5) * .1)); env = 76 + g; /* «канарейка» 72 px и отступ */ c = Math.min(72, Math.floor(c - g), Math.floor((w - 80) / 5 - g));
        c2 = Math.min(66, Math.floor((h - (low ? 12 : 22)) / 6.55), Math.floor((w - 116 - (low ? 20 : 60) - 330) / 5)); side = w > h * 1.35 && c2 >= c - 4;
        if (side) {
          top = low ? 6 : 14; env = low ? 80 : 84; c = c2; g = Math.max(2, Math.min(8, Math.floor((h - top - 6 - 6 * c) / 5)));
          say = low ? 18 : 0; kh = low ? Math.min(58, Math.floor((h - top - say - 3) / 3)) : Math.min(60, Math.floor((6 * c + 5 * g - 190) / 3)); kh = Math.max(44, kh); kw = Math.min(600, w - env - 5 * c - 4 * g - (low ? 20 : 60));
        }
        [['c', c], ['g', g], ['kh', kh], ['kw', kw], ['env', env], ['top', top], ['say', say], ['f', c >= 54 ? 48 : c >= 32 ? 32 : 24], ['kf', kw / 11 > 36 ? 32 : 24], ['log', Math.max(1, Math.floor((6 * c + 5 * g - 136 - 3 * kh) / 20)) * 20]].forEach(function (q) { r.setProperty('--' + q[0], q[1] + 'px'); });
        [['wd-wide', side && !low], ['wd-low', side && low], ['wd-tiny', tiny]].forEach(function (q) { el.root.classList.toggle(q[0], q[1]); });
      }

      open(); api.onSize(layout);
      return {
        lang: open,
        stop: function () { var b = document.getElementById('bubble'); if (b) b.classList.remove('on'); },
        key: function (e) {
          var k = e.key, c; if (e.ctrlKey || e.metaKey || e.altKey) return false;
          if (k === 'Enter' || k === ' ') { if (e.target.closest && e.target.closest('button,a')) return false; if (k === 'Enter' && !e.repeat) { flash('<'); enter(); } return true; }
          if (k === 'Backspace') { flash('>'); back(); return true; }
          c = letter(l, e); if (c) { if (!e.repeat) { free(); flash(c === 'ъ' ? 'ь' : c); type(c); } return true; }
          return k.length === 1;
        }
      };
    },
    /* разбор: карточка из словаря и твой путь к слову */
    detail: function (o) {
      var c = o.c, k = c.l === 'ru' ? 0 : 1, esc = D.esc;
      return '<div class="wd-card" lang="' + c.l + '"><h3>' + esc(c.a) + '</h3><em>' + esc(POS[c.l][c.p] || '') + '</em>' + (c.x ? '<small>' + esc(c.x) + '</small>' : '') + '<p>' + esc(c.d) + '</p></div>' +
        (c.l !== D.lang() ? '<p class="wd-note">' + D.L(['Играли по-английски, поэтому слово английское.', 'You played in Russian, so the word is Russian.']) + '</p>' : '') +
        '<div class="wd-path" lang="' + c.l + '">' + o.g.map(function (s, r) { return '<div><span>' + ENV[r][k] + '</span>' + check(s, c.w).map(function (m, i) { return '<b class="s' + m + '">' + esc(s[i]) + '</b>'; }).join('') + '</div>'; }).join('') + '</div>';
    }
  });
})();
