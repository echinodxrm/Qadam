'use strict';
(() => {
const modules = {};

modules['js/state.js'] = (() => {
const STATE_KEY = 'qadam:state';
const STEPS_KEY = 'qadam:steps';

const defaults = () => ({
  lang: 'ru',
  city: '',
  grade: 0,
  interests: [],
  time: '',
  goal: '',
  plan: '',
  quizStep: 0,
  onboarded: false,
  editing: false,
  tab: 'home',
  category: null,
  search: '',
  recentSearches: [],
  searchCategory: 'all',
  filters: {},
  stepsTab: 'prog',
});

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const state = { ...defaults(), ...read(STATE_KEY, {}) };
const steps = read(STEPS_KEY, []);

const ui = {
  openItem: null,
  heroAnimated: false,
  cityQuery: '',
  confirmReset: false,
  searchScope: 'city',
  showCities: false,
};

function save() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    localStorage.setItem(STEPS_KEY, JSON.stringify(steps));
  } catch {
  }
}

function resetAll() {
  const lang = state.lang;
  Object.assign(state, defaults(), { lang });
  steps.length = 0;
  save();
}

function rememberSearch(query) {
  const value = query.trim();
  if (value.length < 3) return;
  const list = state.recentSearches.filter((q) => q.toLowerCase() !== value.toLowerCase());
  state.recentSearches = [value, ...list].slice(0, 6);
}

const hasAllAnswers = () =>
  state.grade && state.interests.length && state.time && state.goal && state.plan;

const STATUS_ORDER = ['saved', 'sent', 'replied', 'done'];

const findStep = (id) => steps.find((s) => s.id === id);

function advanceStep(id, status) {
  const step = findStep(id);
  if (!step) {
    steps.push({ id, status, createdAt: Date.now() });
  } else if (STATUS_ORDER.indexOf(status) > STATUS_ORDER.indexOf(step.status)) {
    step.status = status;
  }
}

function setStepStatus(id, status) {
  const step = findStep(id);
  if (step) step.status = status;
}

function removeStep(id) {
  const index = steps.findIndex((s) => s.id === id);
  if (index > -1) steps.splice(index, 1);
}
return { state, steps, ui, save, resetAll, rememberSearch, hasAllAnswers, findStep, advanceStep, setStepStatus, removeStep };
})();

modules['js/i18n.js'] = (() => {
const { state } = modules['js/state.js'];

const ru = {
  hero: { a: 'Что есть в твоём', b: 'городе?' },
  heroText: 'Кружки, секции и колледжи рядом с домом. Пять вопросов — и подборка под тебя.',
  how: {
    title: 'Как это работает',
    steps: [
      ['Выбери город', 'Начни с Караганды'],
      ['Ответь на 5 вопросов', 'Класс, интересы, время, цель, планы'],
      ['Напиши или позвони', 'Готовое сообщение в WhatsApp'],
    ],
  },
  pilot: {
    badge: 'Пилотный город',
    text: '{p}: кружки, секции и колледжи с адресами и телефонами. Здесь контакты и расписание сверяем в первую очередь.',
    verified: '{n} проверено звонком',
    button: 'Начать с Караганды',
  },
  otherCities: {
    title: 'Другие города',
    button: 'Выбрать другой город',
    note: 'Базовый каталог: {p} в {c} городах. Контакты из открытых источников, без проверки звонком.',
  },
  searchNote: 'Караганда — пилотный город: контакты и расписание сверяем там в первую очередь. В остальных городах — базовые карточки из открытых источников.',
  photoBy: 'Фото: {a}, {l}',
  searchScope: { city: 'Мой город', all: 'Все города' },
  popular: 'Часто ищут',
  popularQueries: ['робототехника', 'колледж', 'футбол', 'музыка', 'медицина', 'дизайн', 'картинг'],
  recent: 'Недавние запросы',
  clearRecent: 'Очистить',
  clearSearch: 'Очистить поиск',
  celebrate: 'Шаг засчитан!',
  celebrateText: 'Ты сделал(а) реальный шаг. Так держать!',
  stepStarted: ['Шаг начат!', 'Отметь в разделе «Шаги», когда получишь ответ или сходишь на пробу.'],
  everywhere: 'во всех городах',
  pickCityTitle: 'Выбери свой город',
  findCity: 'Город, область или код региона',
  privacy: 'Без регистрации и имени. Ответы хранятся только в твоём телефоне.',
  places: ['место', 'места', 'мест'],
  cityNotFound: 'Город не найден',

  quiz: {
    grade: ['В каком ты классе?', 'Покажем то, куда тебя возьмут.'],
    interests: ['Что тебе интересно?', 'Выбери до четырёх.'],
    time: ['Когда есть время?', 'Чтобы не предлагать то, что не влезет в расписание.'],
    goal: ['Чего хочешь сейчас?', 'Можно поменять в профиле.'],
    plan: ['Что думаешь после школы?', 'Любой ответ нормальный. Уехать тоже хороший выбор.'],
  },
  gradeWord: 'класс',
  picked: 'Выбрано {n} из 4',
  next: 'Дальше',
  showResults: 'Показать подборку',
  back: 'Назад',
  close: 'Закрыть',
  time: {
    weekdays: ['После уроков', 'Будни, вечером'],
    weekends: ['По выходным', 'Суббота и воскресенье'],
    any: ['Как получится', 'Время найду'],
  },
  goal: {
    try: ['Попробовать новое', 'Разовое занятие или событие'],
    skill: ['Прокачать навык', 'Регулярные занятия'],
    practice: ['Узнать профессию', 'Колледж, экскурсия, практика'],
    mentor: ['Поговорить с человеком', 'Совет того, кто прошёл путь'],
  },
  plan: {
    stay: ['Остаться', 'Хочу строить жизнь здесь'],
    back: ['Уехать и вернуться', 'Учёба в другом городе, потом домой'],
    leave: ['Уехать', 'Хочу жить в другом месте'],
    unsure: ['Пока не знаю', 'Хочу понять варианты'],
  },

  forGrade: 'Подборка для {g} класса',
  statPlaces: ['место рядом', 'места рядом', 'мест рядом'],
  statFits: ['подходит тебе', 'подходят тебе', 'подходят тебе'],
  statSections: ['раздел', 'раздела', 'разделов'],
  bestForYou: 'Лучшее для тебя',
  sections: 'Разделы',
  moreInCity: 'Ещё в городе',
  showAll: 'Показать всё',
  leaveNote: 'Ты планируешь уехать. Колледжи и центры подготовки помогут поступить, а связь с городом пригодится.',
  banners: {
    first: ['Первый шаг за 10 секунд', 'Открой лучшее место и нажми «Написать» или «Позвонить». Что сказать, мы уже подготовили.', 'Сделать шаг'],
    college: ['После 9 класса — в колледж', 'Посмотри, какие колледжи есть в твоём городе и как туда попасть.', 'Смотреть колледжи'],
    free: ['Кружки бывают бесплатными', 'Во дворцах школьников и центрах творчества много бесплатных занятий.', 'Найти бесплатные'],
    steps: ['Отмечай, куда сходил', 'Счётчик шагов покажет, сколько возможностей ты уже попробовал.', 'Мои шаги'],
  },

  write: 'Написать',
  call: 'Позвонить',
  more: 'Подробнее',
  whatsapp: 'Написать в WhatsApp',
  telegram: 'Telegram',
  site: 'Сайт',
  route: 'Маршрут',
  share: 'Поделиться',
  save: 'Сохранить',
  saved: 'Сохранено',
  match: 'совпадение',

  nav: { home: 'Главная', search: 'Поиск', steps: 'Шаги', profile: 'Профиль' },

  searchTitle: 'Поиск',
  searchPlaceholder: 'Кружок, колледж, адрес',
  all: 'Все',
  found: 'Найдено: {n}',
  nothingFound: 'Ничего не нашли',
  nothingFoundText: 'Попробуй другое слово или сними фильтры.',
  resetFilters: 'Сбросить фильтры',
  filters: { free: 'Бесплатно', wa: 'WhatsApp', verified: 'Проверено' },
  inCity: '{n} в городе',

  types: { club: 'Кружок', practice: 'Практика', mentor: 'Наставник', event: 'Олимпиады', job: 'Подработка', college: 'Колледж' },
  verified: 'Проверено · {d}',
  baseCard: 'Базовая карточка · контакты из открытых источников',
  free: 'Бесплатно',
  paid: 'Платно',
  pricePerMonth: '{n} ₸ в месяц',
  afterGrades: 'После 9 и 11',
  months: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],

  info: { grades: 'Классы', time: 'Когда', price: 'Цена', type: 'Формат' },
  timeShort: { weekdays: 'Будни', weekends: 'Выходные', any: 'Будни и выходные' },
  unknownFacts: 'Расписание и цену спроси в сообщении или по телефону — вопросы ниже.',
  about: 'О месте',
  why: 'Почему тебе',
  reasons: {
    interestsOne: 'Совпадает с интересом: {x}',
    interestsMany: 'Совпадает с интересами: {x}',
    grade: 'Подходит для {g} класса',
    time: { weekdays: 'Занятия после уроков', weekends: 'Занятия по выходным' },
    goal: {
      try: 'Можно прийти и попробовать',
      skill: 'Регулярные занятия, чтобы прокачать навык',
      practice: 'Знакомит с профессией',
      mentor: 'Здесь есть с кем поговорить о пути',
    },
    plan: {
      stay: 'Помогает расти, не уезжая из {c}',
      back: 'Пригодится, когда вернёшься после учёбы',
      leave: 'Поможет подготовиться к поступлению',
      unsure: 'Поможет понять, что тебе подходит',
    },
  },
  howToJoin: 'Как записаться',
  join: {
    club: ['Напиши или позвони и спроси, есть ли места для твоего класса', 'Уточни расписание и можно ли прийти на пробное занятие', 'Приходи с кем-то из родителей: для записи их подпись обычно нужна'],
    sport: ['Позвони и спроси, в какие секции набирают по твоему возрасту', 'Уточни, нужен ли отбор или нормативы', 'Возьми спортивную форму на первое занятие'],
    college: ['Позвони в приёмную комиссию и спроси про день открытых дверей', 'Узнай специальности и сколько мест по гранту', 'Сходи на экскурсию с другом или родителем'],
    event: ['Спроси, какие олимпиады и проекты будут в этом году', 'Узнай, как попасть в подготовку', 'Запишись и отметь шаг в приложении'],
  },
  questionsTitle: 'Что спросить',
  questionsHint: 'Нажми, чтобы добавить вопрос в сообщение.',
  questions: {
    club: ['Можно прийти на пробное занятие?', 'Какое расписание?', 'Занятия бесплатные?', 'Берёте в {g} класс?'],
    sport: ['Набираете ребят из {g} класса?', 'Нужен отбор?', 'Какое расписание тренировок?'],
    college: ['Когда день открытых дверей?', 'Какие специальности после 9 класса?', 'Сколько мест по гранту?', 'Можно прийти на экскурсию?'],
    event: ['Какие олимпиады в этом году?', 'Как попасть в подготовку?', 'Это бесплатно?'],
  },
  message: 'Сообщение',
  messageHint: 'Можно поправить текст перед отправкой.',
  messageText: {
    club: 'Здравствуйте! Я ученик(ца) {g} класса из {c}, нашёл(ла) вас в Qadam. Подскажите, пожалуйста, есть ли места на направление {t} и когда можно прийти на пробное занятие?',
    sport: 'Здравствуйте! Я ученик(ца) {g} класса из {c}, нашёл(ла) вас в Qadam. Подскажите, пожалуйста, есть ли места в секции {t} для моего возраста и когда можно прийти на пробную тренировку?',
    college: 'Здравствуйте! Я ученик(ца) {g} класса из {c}, нашёл(ла) вас в Qadam. Подскажите, пожалуйста, когда можно прийти на экскурсию или день открытых дверей и что нужно для поступления?',
    event: 'Здравствуйте! Я ученик(ца) {g} класса из {c}, нашёл(ла) вас в Qadam. Подскажите, пожалуйста, как попасть на {t} и нужна ли подготовка?',
  },
  source: 'Источник данных',
  copied: 'Скопировано',
  addedSaved: 'Сохранено в шаги',
  removed: 'Убрано из сохранённого',

  stepsTitle: 'Мои шаги',
  stepStatus: { saved: 'Сохранено', sent: 'Написал(а)', replied: 'Ответили', done: 'Сходил(а)' },
  stepsTabs: { saved: 'Сохранено', prog: 'В процессе', done: 'Готово' },
  stepsDone: ['реальный шаг сделан', 'реальных шага сделано', 'реальных шагов сделано'],
  stepsHint: 'Шаг засчитывается, когда ты сходил(а) на занятие или встречу.',
  noSteps: 'Шагов пока нет',
  noStepsText: 'Открой подборку и напиши кому-нибудь. Шаг появится здесь.',
  toHome: 'Открыть подборку',

  profileSub: '{g} класс',
  myAnswers: 'Мои ответы',
  answers: { city: 'Город', grade: 'Класс', interests: 'Интересы', time: 'Время', goal: 'Цель', plan: 'После школы' },
  settings: 'Настройки',
  language: 'Язык',
  languageName: 'Русский',
  resetAll: 'Стереть всё и начать заново',
  resetConfirm: 'Нажми ещё раз, чтобы стереть',
  aboutProject: 'О проекте',
  aboutText: 'Процент совпадения считаем так: интересы — 40%, класс — 20%, время — 15%, цель — 15%, планы после школы — 10%. Места собраны из открытых источников: gov.kz, findh.org, esportkrg.kz и сайтов организаций. Метка «Проверено» появляется только после звонка команды.',
  creditsTitle: 'Фото и материалы',
  creditsText: 'Эмодзи — Microsoft Fluent Emoji (MIT). Иконки — Lucide (ISC) и Simple Icons (CC0). Шрифты — Rubik и Golos Text (OFL). Фото городов — Wikimedia Commons:',
  emptyTitle: 'Здесь пока пусто',
  emptyText: 'В этом разделе в твоём городе ещё ничего нет. Загляни в другие разделы.',

  test: {
    title: 'Счётчик для тестов',
    text: 'Анонимно и только на этом телефоне. Нужен, чтобы посчитать метрику на тестах со школьниками.',
    quiz: 'Прошли 5 вопросов',
    contact: 'Написали или позвонили',
    done: 'Отметили «Сходил(а)»',
    conversion: 'Конверсия в действие',
    next: 'Следующий участник',
    copy: 'Скопировать отчёт',
    send: 'Отправить результат в WhatsApp',
    copied: 'Отчёт скопирован',
    started: 'Начали заново для нового участника',
  },
};

const kk = {
  hero: { a: 'Қалаңда', b: 'не бар?' },
  heroText: 'Үйіңнің жанындағы үйірмелер, секциялар және колледждер. Бес сұрақ — және саған арналған таңдау.',
  how: {
    title: 'Бұл қалай жұмыс істейді',
    steps: [
      ['Қаланы таңда', 'Қарағандыдан баста'],
      ['5 сұраққа жауап бер', 'Сынып, қызығушылық, уақыт, мақсат, жоспар'],
      ['Жаз не қоңырау шал', 'WhatsApp-қа дайын хабарлама'],
    ],
  },
  pilot: {
    badge: 'Пилоттық қала',
    text: '{p}: мекенжайы мен телефоны бар үйірмелер, секциялар және колледждер. Байланыс пен кестені алдымен осында тексереміз.',
    verified: '{n} орын қоңыраумен тексерілген',
    button: 'Қарағандыдан бастау',
  },
  otherCities: {
    title: 'Басқа қалалар',
    button: 'Басқа қаланы таңдау',
    note: 'Базалық каталог: {c} қалада {p}. Байланыстар ашық дереккөздерден алынған, қоңыраумен тексерілмеген.',
  },
  searchNote: 'Қарағанды — пилоттық қала: байланыс пен кестені алдымен сонда тексереміз. Басқа қалаларда — ашық дереккөздерден алынған базалық карточкалар.',
  photoBy: 'Фото: {a}, {l}',
  searchScope: { city: 'Менің қалам', all: 'Барлық қала' },
  popular: 'Жиі іздейді',
  popularQueries: ['робототехника', 'колледж', 'футбол', 'музыка', 'медицина', 'дизайн', 'картинг'],
  recent: 'Соңғы іздеулер',
  clearRecent: 'Тазарту',
  clearSearch: 'Іздеуді тазарту',
  celebrate: 'Қадам есептелді!',
  celebrateText: 'Сен нақты қадам жасадың. Жарайсың!',
  stepStarted: ['Қадам басталды!', 'Жауап келгенде не сынақ сабағына барғанда «Қадамдар» бөлімінде белгіле.'],
  everywhere: 'барлық қалада',
  pickCityTitle: 'Қалаңды таңда',
  findCity: 'Қала, облыс немесе өңір коды',
  privacy: 'Тіркелусіз және атсыз. Жауаптар тек телефоныңда сақталады.',
  places: ['орын', 'орын', 'орын'],
  cityNotFound: 'Қала табылмады',

  quiz: {
    grade: ['Қай сыныптасың?', 'Сені қабылдайтын жерлерді көрсетеміз.'],
    interests: ['Не қызықтырады?', 'Төртке дейін таңда.'],
    time: ['Қашан уақытың бар?', 'Кестеңе сыймайтынды ұсынбау үшін.'],
    goal: ['Қазір не қалайсың?', 'Жеке кабинетте өзгертуге болады.'],
    plan: ['Мектептен кейін не ойлайсың?', 'Кез келген жауап дұрыс. Кету де жақсы таңдау.'],
  },
  gradeWord: 'сынып',
  picked: '4-тен {n} таңдалды',
  next: 'Әрі қарай',
  showResults: 'Таңдауды көрсету',
  back: 'Артқа',
  close: 'Жабу',
  time: {
    weekdays: ['Сабақтан кейін', 'Жұмыс күндері, кешке'],
    weekends: ['Демалыс күндері', 'Сенбі мен жексенбі'],
    any: ['Қалай болса солай', 'Уақыт табамын'],
  },
  goal: {
    try: ['Жаңа нәрсе байқау', 'Бір реттік сабақ не іс-шара'],
    skill: ['Дағдыны дамыту', 'Тұрақты сабақтар'],
    practice: ['Мамандықпен танысу', 'Колледж, экскурсия, тәжірибе'],
    mentor: ['Адаммен сөйлесу', 'Жолдан өткен адамның кеңесі'],
  },
  plan: {
    stay: ['Қалу', 'Өмірімді осында құрғым келеді'],
    back: ['Кетіп, қайту', 'Басқа қалада оқу, сосын үйге'],
    leave: ['Кету', 'Басқа жерде тұрғым келеді'],
    unsure: ['Әзірге білмеймін', 'Нұсқаларды түсінгім келеді'],
  },

  forGrade: '{g} сыныпқа арналған таңдау',
  statPlaces: ['орын жақында', 'орын жақында', 'орын жақында'],
  statFits: ['саған сай', 'саған сай', 'саған сай'],
  statSections: ['бөлім', 'бөлім', 'бөлім'],
  bestForYou: 'Саған ең жақсысы',
  sections: 'Бөлімдер',
  moreInCity: 'Қалада тағы бар',
  showAll: 'Бәрін көрсету',
  leaveNote: 'Сен кетуді жоспарлайсың. Колледждер мен дайындық орталықтары түсуге көмектеседі, ал қаламен байланыс пайдалы болады.',
  banners: {
    first: ['Алғашқы қадам 10 секундта', 'Ең жақсы орынды ашып, «Жазу» не «Қоңырау шалу» бас. Не айту керегін дайындап қойдық.', 'Қадам жасау'],
    college: ['9-сыныптан кейін колледжге', 'Қалаңда қандай колледждер бар және оларға қалай түсуге болатынын қара.', 'Колледждерді көру'],
    free: ['Үйірмелер тегін болады', 'Оқушылар сарайлары мен шығармашылық орталықтарында тегін сабақ көп.', 'Тегінін табу'],
    steps: ['Барған жеріңді белгіле', 'Қадам санағышы қанша мүмкіндікті байқағаныңды көрсетеді.', 'Қадамдарым'],
  },

  write: 'Жазу',
  call: 'Қоңырау шалу',
  more: 'Толығырақ',
  whatsapp: 'WhatsApp-қа жазу',
  telegram: 'Telegram',
  site: 'Сайт',
  route: 'Бағыт',
  share: 'Бөлісу',
  save: 'Сақтау',
  saved: 'Сақталды',
  match: 'сәйкестік',

  nav: { home: 'Басты', search: 'Іздеу', steps: 'Қадамдар', profile: 'Жеке кабинет' },

  searchTitle: 'Іздеу',
  searchPlaceholder: 'Үйірме, колледж, мекенжай',
  all: 'Бәрі',
  found: 'Табылды: {n}',
  nothingFound: 'Ештеңе табылмады',
  nothingFoundText: 'Басқа сөзді көр немесе сүзгілерді алып таста.',
  resetFilters: 'Сүзгілерді тазарту',
  filters: { free: 'Тегін', wa: 'WhatsApp', verified: 'Тексерілген' },
  inCity: 'Қалада {n}',

  types: { club: 'Үйірме', practice: 'Тәжірибе', mentor: 'Тәлімгер', event: 'Олимпиадалар', job: 'Жұмыс', college: 'Колледж' },
  verified: 'Тексерілген · {d}',
  baseCard: 'Базалық карточка · байланыстар ашық дереккөздерден',
  free: 'Тегін',
  paid: 'Ақылы',
  pricePerMonth: 'айына {n} ₸',
  afterGrades: '9 және 11-ден кейін',
  months: ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'],
  days: ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс'],

  info: { grades: 'Сыныптар', time: 'Қашан', price: 'Бағасы', type: 'Түрі' },
  timeShort: { weekdays: 'Жұмыс күндері', weekends: 'Демалыс күндері', any: 'Жұмыс және демалыс күндері' },
  unknownFacts: 'Кесте мен бағаны хабарламада не телефонмен сұра — сұрақтар төменде.',
  about: 'Орын туралы',
  why: 'Неге саған сәйкес келеді',
  reasons: {
    interestsOne: 'Қызығушылығыңа сай: {x}',
    interestsMany: 'Қызығушылықтарыңа сай: {x}',
    grade: '{g}-сыныпқа лайық',
    time: { weekdays: 'Сабақтан кейін өтеді', weekends: 'Демалыс күндері өтеді' },
    goal: {
      try: 'Келіп байқап көруге болады',
      skill: 'Дағдыны дамытуға тұрақты сабақтар',
      practice: 'Мамандықпен таныстырады',
      mentor: 'Жолың туралы сөйлесетін адам бар',
    },
    plan: {
      stay: '{c} қаласынан кетпей-ақ өсуге көмектеседі',
      back: 'Оқудан кейін оралғанда пайдалы болады',
      leave: 'Түсуге дайындалуға көмектеседі',
      unsure: 'Саған не лайық екенін түсінуге көмектеседі',
    },
  },
  howToJoin: 'Қалай жазылуға болады',
  join: {
    club: ['Жазып не қоңырау шалып, сыныбыңа орын бар ма, сұра', 'Кестені және сынақ сабағына келуге бола ма, нақтыла', 'Ата-анаңның бірімен кел: жазылу үшін әдетте олардың қолы керек'],
    sport: ['Қоңырау шалып, жасыңа қай секцияларға алатынын сұра', 'Іріктеу не нормативтер керек пе, нақтыла', 'Алғашқы сабаққа спорт киімін ал'],
    college: ['Қабылдау комиссиясына қоңырау шалып, ашық есік күнін сұра', 'Мамандықтар мен грант орындарын біл', 'Досыңмен не ата-анаңмен экскурсияға бар'],
    event: ['Биыл қандай олимпиадалар мен жобалар болатынын сұра', 'Дайындыққа қалай түсуге болатынын біл', 'Жазылып, қосымшада қадамды белгіле'],
  },
  questionsTitle: 'Не сұрауға болады',
  questionsHint: 'Сұрақты хабарламаға қосу үшін бас.',
  questions: {
    club: ['Сынақ сабағына келуге бола ма?', 'Кесте қандай?', 'Сабақтар тегін бе?', '{g}-сыныпты аласыздар ма?'],
    sport: ['{g}-сынып оқушыларын аласыздар ма?', 'Іріктеу керек пе?', 'Жаттығу кестесі қандай?'],
    college: ['Ашық есік күні қашан?', '9-сыныптан кейін қандай мамандықтар бар?', 'Грант орны қанша?', 'Экскурсияға келуге бола ма?'],
    event: ['Биыл қандай олимпиадалар бар?', 'Дайындыққа қалай түсуге болады?', 'Бұл тегін бе?'],
  },
  message: 'Хабарлама',
  messageHint: 'Жібермес бұрын мәтінді түзетуге болады.',
  messageText: {
    club: 'Сәлеметсіз бе! Мен {c} қаласындағы {g}-сынып оқушысымын, сіздерді Qadam қосымшасынан таптым. {t} бағытында орын бар ма және сынақ сабағына қашан келуге болады?',
    sport: 'Сәлеметсіз бе! Мен {c} қаласындағы {g}-сынып оқушысымын, сіздерді Qadam қосымшасынан таптым. {t} секциясында менің жасыма орын бар ма және сынақ жаттығуына қашан келуге болады?',
    college: 'Сәлеметсіз бе! Мен {c} қаласындағы {g}-сынып оқушысымын, сіздерді Qadam қосымшасынан таптым. Экскурсияға не ашық есік күніне қашан келуге болады және түсу үшін не керек?',
    event: 'Сәлеметсіз бе! Мен {c} қаласындағы {g}-сынып оқушысымын, сіздерді Qadam қосымшасынан таптым. {t} іс-шарасына қалай қатысуға болады және дайындық керек пе?',
  },
  source: 'Дерек көзі',
  copied: 'Көшірілді',
  addedSaved: 'Қадамдарға сақталды',
  removed: 'Сақталғаннан алынды',

  stepsTitle: 'Менің қадамдарым',
  stepStatus: { saved: 'Сақталды', sent: 'Жаздым', replied: 'Жауап келді', done: 'Бардым' },
  stepsTabs: { saved: 'Сақталған', prog: 'Үдерісте', done: 'Дайын' },
  stepsDone: ['нақты қадам жасалды', 'нақты қадам жасалды', 'нақты қадам жасалды'],
  stepsHint: 'Сабаққа не кездесуге барғанда қадам есептеледі.',
  noSteps: 'Әзірге қадам жоқ',
  noStepsText: 'Таңдауды ашып, біреуге жаз. Қадам осында шығады.',
  toHome: 'Таңдауды ашу',

  profileSub: '{g} сынып',
  myAnswers: 'Менің жауаптарым',
  answers: { city: 'Қала', grade: 'Сынып', interests: 'Қызығушылық', time: 'Уақыт', goal: 'Мақсат', plan: 'Мектептен кейін' },
  settings: 'Баптаулар',
  language: 'Тіл',
  languageName: 'Қазақша',
  resetAll: 'Бәрін өшіріп, қайта бастау',
  resetConfirm: 'Өшіру үшін тағы бас',
  aboutProject: 'Жоба туралы',
  aboutText: 'Сәйкестік пайызы былай есептеледі: қызығушылық — 40%, сынып — 20%, уақыт — 15%, мақсат — 15%, мектептен кейінгі жоспар — 10%. Орындар ашық дереккөздерден жиналған: gov.kz, findh.org, esportkrg.kz және ұйымдардың сайттары. «Тексерілген» белгісі команда қоңырау шалғаннан кейін ғана шығады.',
  creditsTitle: 'Фото және материалдар',
  creditsText: 'Эмодзи — Microsoft Fluent Emoji (MIT). Иконкалар — Lucide (ISC) және Simple Icons (CC0). Қаріптер — Rubik және Golos Text (OFL). Қала фотолары — Wikimedia Commons:',
  emptyTitle: 'Мұнда әзірге бос',
  emptyText: 'Бұл бөлімде қалаңда әлі ештеңе жоқ. Басқа бөлімдерге қара.',

  test: {
    title: 'Тестке арналған санағыш',
    text: 'Анонимді және тек осы телефонда. Оқушылармен тест кезінде метриканы есептеу үшін керек.',
    quiz: '5 сұраққа жауап берді',
    contact: 'Жазды не қоңырау шалды',
    done: '«Бардым» деп белгіледі',
    conversion: 'Әрекетке конверсия',
    next: 'Келесі қатысушы',
    copy: 'Есепті көшіру',
    send: 'Нәтижені WhatsApp-қа жіберу',
    copied: 'Есеп көшірілді',
    started: 'Жаңа қатысушы үшін қайта басталды',
  },
};

const texts = { ru, kk };

function t(key, vars) {
  const pick = (lang) => key.split('.').reduce((obj, part) => obj?.[part], texts[lang]);
  let value = pick(state.lang) ?? pick('ru') ?? key;
  if (vars && typeof value === 'string') {
    for (const [name, v] of Object.entries(vars)) value = value.replaceAll(`{${name}}`, v);
  }
  return value;
}

const isKazakh = () => state.lang === 'kk';

const INTERESTS = {
  it: ['IT и код', 'IT және код', 'laptop', 'tech'],
  science: ['Наука', 'Ғылым', 'testtube', 'science'],
  tech: ['Техника', 'Техника', 'gear', 'tech'],
  med: ['Медицина', 'Медицина', 'stethoscope', 'science'],
  art: ['Творчество', 'Шығармашылық', 'palette', 'art'],
  sport: ['Спорт', 'Спорт', 'basketball', 'sport'],
  lang: ['Языки', 'Тілдер', 'speech', 'art'],
  agro: ['Природа и агро', 'Табиғат және агро', 'seedling', 'nature'],
  edu: ['Работа с детьми', 'Балалармен жұмыс', 'books', 'career'],
  biz: ['Бизнес', 'Бизнес', 'briefcase', 'career'],
  civic: ['Волонтёрство', 'Еріктілік', 'heart', 'nature'],
  uni: ['Поступление', 'Түсу', 'gradcap', 'career'],
};
const INTEREST_ORDER = ['it', 'science', 'tech', 'med', 'art', 'sport', 'lang', 'agro', 'edu', 'biz', 'civic'];

const CATEGORIES = {
  tech: ['IT и робототехника', 'IT және робототехника', 'robot', 'chip'],
  career: ['Колледжи и профессии', 'Колледж және мамандық', 'gradcap', 'cap'],
  art: ['Творчество и медиа', 'Шығармашылық және медиа', 'palette', 'brush'],
  sport: ['Спорт', 'Спорт', 'soccer', 'ball'],
  science: ['Наука и олимпиады', 'Ғылым және олимпиада', 'microscope', 'atom'],
  nature: ['Природа и туризм', 'Табиғат және туризм', 'camping', 'mountain'],
};

const ANSWER_EMOJI = {
  time: { weekdays: 'alarm', weekends: 'sun', any: 'sparkles' },
  goal: { try: 'rocket', skill: 'target', practice: 'briefcase', mentor: 'handshake' },
  plan: { stay: 'house', back: 'boomerang', leave: 'airplane', unsure: 'compass' },
};

const QUESTION_EMOJI = { grade: 'backpack', interests: 'sparkles', time: 'alarm', goal: 'rocket', plan: 'compass' };

const label = (pair) => (isKazakh() ? pair[1] : pair[0]);
return { t, isKazakh, INTERESTS, INTEREST_ORDER, CATEGORIES, ANSWER_EMOJI, QUESTION_EMOJI, label };
})();

modules['data/data.js'] = (() => {
const defaultExport = {"cities":[{"id":"karaganda","ru":"Караганда","kk":"Қарағанды","region_ru":"Карагандинская обл.","region_kk":"Қарағанды обл.","plate":"09","group":"center","from_ru":"Караганды","pilot":true,"photo":{"src":"assets/photos/karaganda.webp","artist":"Grin1372Go","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:%D0%93._%D0%9A%D0%B0%D1%80%D0%B0%D0%B3%D0%B0%D0%BD%D0%B4%D0%B0._%D0%94%D0%B2%D0%BE%D1%80%D0%B5%D1%86_%D0%BA%D1%83%D0%BB%D1%8C%D1%82%D1%83%D1%80%D1%8B_%D0%B3%D0%BE%D1%80%D0%BD%D1%8F%D0%BA%D0%BE%D0%B2_%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82_%D0%91-%D0%96%D0%B8%D1%80%D0%B0%D1%83_(%D1%80%D0%B0%D0%BD%D0%B5%D0%B5_%D0%BF%D1%80.%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%B9).jpg"}},{"id":"aktobe","ru":"Актобе","kk":"Ақтөбе","region_ru":"Актюбинская обл.","region_kk":"Ақтөбе обл.","plate":"04","group":"center","from_ru":"Актобе","pilot":false,"photo":{"src":"assets/photos/aktobe.webp","artist":"User:Mheidegger","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:St._Nicolas_Cathedral_Aktobe_and_Nur_Ghasyr_mosque.jpg"}},{"id":"taraz","ru":"Тараз","kk":"Тараз","region_ru":"Жамбылская обл.","region_kk":"Жамбыл обл.","plate":"08","group":"center","from_ru":"Тараза","pilot":false,"photo":{"src":"assets/photos/taraz.webp","artist":"Yakov Fedorov","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:Karakhan_Mausoleum.JPG"}},{"id":"pavlodar","ru":"Павлодар","kk":"Павлодар","region_ru":"Павлодарская обл.","region_kk":"Павлодар обл.","plate":"14","group":"center","from_ru":"Павлодара","pilot":false,"photo":{"src":"assets/photos/pavlodar.webp","artist":"Djenalinov","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D1%86%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D1%83%D1%8E_%D0%BD%D0%B0%D0%B1%D0%B5%D1%80%D0%B5%D0%B6%D0%BD%D1%83%D1%8E_%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%B0_%D0%9F%D0%B0%D0%B2%D0%BB%D0%BE%D0%B4%D0%B0%D1%80%D0%B0.jpg"}},{"id":"oskemen","ru":"Усть-Каменогорск","kk":"Өскемен","region_ru":"ВКО","region_kk":"ШҚО","plate":"16","group":"center","from_ru":"Усть-Каменогорска","pilot":false,"photo":{"src":"assets/photos/oskemen.webp","artist":"Andriej Szypiłow","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0_%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%B0_%D0%A3%D1%81%D1%82%D1%8C-%D0%9A%D0%B0%D0%BC%D0%B5%D0%BD%D0%BE%D0%B3%D0%BE%D1%80%D1%81%D0%BA.jpg"}},{"id":"semey","ru":"Семей","kk":"Семей","region_ru":"Область Абай","region_kk":"Абай обл.","plate":"18","group":"center","from_ru":"Семея","pilot":false,"photo":{"src":"assets/photos/semey.webp","artist":"Alexey Zhadanov","license":"Attribution","licenseUrl":"","page":"https://commons.wikimedia.org/wiki/File:2-minaret_mosque_in_Semey.jpg"}},{"id":"atyrau","ru":"Атырау","kk":"Атырау","region_ru":"Атырауская обл.","region_kk":"Атырау обл.","plate":"06","group":"center","from_ru":"Атырау","pilot":false,"photo":{"src":"assets/photos/atyrau.webp","artist":"Zhanna Lorde","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:%D0%A3%D1%80%D0%B0%D0%BB_%D1%80%D0%B5%D0%BA%D0%B0.jpg"}},{"id":"kostanay","ru":"Костанай","kk":"Қостанай","region_ru":"Костанайская обл.","region_kk":"Қостанай обл.","plate":"10","group":"center","from_ru":"Костаная","pilot":false,"photo":{"src":"assets/photos/kostanay.webp","artist":"Сергей Наруков","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","page":"https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D1%81%D1%82%D0%B0%D0%BD%D0%B0%D0%B9_%D0%BD%D0%B0%D0%B1%D0%B5%D1%80%D0%B5%D0%B6%D0%BD%D0%B0%D1%8F_%D1%80._%D0%A2%D0%BE%D0%B1%D0%BE%D0%BB_-_panoramio.jpg"}},{"id":"kyzylorda","ru":"Кызылорда","kk":"Қызылорда","region_ru":"Кызылординская обл.","region_kk":"Қызылорда обл.","plate":"11","group":"center","from_ru":"Кызылорды","pilot":false,"photo":{"src":"assets/photos/kyzylorda.webp","artist":"Eurovaran","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:Kazakhstan_Qyzylorda_Central_square.jpg"}},{"id":"oral","ru":"Уральск","kk":"Орал","region_ru":"ЗКО","region_kk":"БҚО","plate":"07","group":"center","from_ru":"Уральска","pilot":false,"photo":{"src":"assets/photos/oral.webp","artist":"ArsenG","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC_%D0%B0%D1%82%D0%B0%D0%BC%D0%B0%D0%BD%D0%B0_%D0%B2_%D0%A3%D1%80%D0%B0%D0%BB%D1%8C%D1%81%D0%BA%D0%B5_-_2.jpg"}},{"id":"petropavl","ru":"Петропавловск","kk":"Петропавл","region_ru":"СКО","region_kk":"СҚО","plate":"15","group":"center","from_ru":"Петропавловска","pilot":false,"photo":{"src":"assets/photos/petropavl.webp","artist":"PlainVector","license":"CC0","licenseUrl":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","page":"https://commons.wikimedia.org/wiki/File:%C2%AB%D0%90%D0%B1%D1%8B%D0%BB%D0%B0%D0%B9_%D1%85%D0%B0%D0%BD_%D1%80%D0%B5%D0%B7%D0%B8%D0%B4%D0%B5%D0%BD%D1%86%D0%B8%D1%8F%D1%81%D1%8B%C2%BB_%D0%BC%D1%83%D0%B7%D0%B5%D0%B9_%D0%BA%D0%B5%D1%88%D0%B5%D0%BD%D1%96_05.jpg"}},{"id":"aktau","ru":"Актау","kk":"Ақтау","region_ru":"Мангистауская обл.","region_kk":"Маңғыстау обл.","plate":"12","group":"center","from_ru":"Актау","pilot":false,"photo":{"src":"assets/photos/aktau.webp","artist":"Vita86","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:Aktau_panorama_at_day.jpg"}},{"id":"turkestan","ru":"Туркестан","kk":"Түркістан","region_ru":"Туркестанская обл.","region_kk":"Түркістан обл.","plate":"13","group":"center","from_ru":"Туркестана","pilot":false,"photo":{"src":"assets/photos/turkestan.webp","artist":"Petar Milošević","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:Mausoleum_of_Khoja_Ahmed_Yasavi_in_Turkestan,_Kazakhstan.jpg"}},{"id":"kokshetau","ru":"Кокшетау","kk":"Көкшетау","region_ru":"Акмолинская обл.","region_kk":"Ақмола обл.","plate":"03","group":"center","from_ru":"Кокшетау","pilot":false,"photo":{"src":"assets/photos/kokshetau.webp","artist":"Zykov Vitaly (Зыков Виталий)","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","page":"https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D0%BA%D1%88%D0%B5%D1%82%D0%B0%D1%83.jpg"}},{"id":"taldykorgan","ru":"Талдыкорган","kk":"Талдықорған","region_ru":"Область Жетысу","region_kk":"Жетісу обл.","plate":"19","group":"center","from_ru":"Талдыкоргана","pilot":false,"photo":{"src":"assets/photos/taldykorgan.webp","artist":"Дауткулова Ақмарал","license":"CC0","licenseUrl":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","page":"https://commons.wikimedia.org/wiki/File:%D0%A2%D1%96%D0%BB_%D1%81%D0%B0%D1%80%D0%B0%D0%B9%D1%8B_(%D0%A2%D0%B0%D0%BB%D0%B4%D1%8B%D2%9B%D0%BE%D1%80%D2%93%D0%B0%D0%BD).jpg"}},{"id":"zhezkazgan","ru":"Жезказган","kk":"Жезқазған","region_ru":"Область Улытау","region_kk":"Ұлытау обл.","plate":"20","group":"center","from_ru":"Жезказгана","pilot":false,"photo":{"src":"assets/photos/zhezkazgan.webp","artist":"Almaz Tleuliev","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:Jezkazgan_02.jpg"}},{"id":"temirtau","ru":"Темиртау","kk":"Теміртау","region_ru":"Карагандинская обл.","region_kk":"Қарағанды обл.","plate":"09","group":"town","from_ru":"Темиртау","pilot":false,"photo":{"src":"assets/photos/temirtau.webp","artist":"Драгон","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:Palace_of_culture_in_Temirtau-1.jpg"}},{"id":"ekibastuz","ru":"Экибастуз","kk":"Екібастұз","region_ru":"Павлодарская обл.","region_kk":"Павлодар обл.","plate":"14","group":"town","from_ru":"Экибастуза","pilot":false,"photo":{"src":"assets/photos/ekibastuz.webp","artist":"KittenBroEeev","license":"CC0","licenseUrl":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","page":"https://commons.wikimedia.org/wiki/File:%D0%A4%D0%BE%D1%82%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F_%D0%AD%D0%BA%D0%B8%D0%B1%D0%B0%D1%81%D1%82%D1%83%D0%B7%D0%B0.png"}},{"id":"rudny","ru":"Рудный","kk":"Рудный","region_ru":"Костанайская обл.","region_kk":"Қостанай обл.","plate":"10","group":"town","from_ru":"Рудного","pilot":false,"photo":{"src":"assets/photos/rudny.webp","artist":"Morets999","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:%D0%A0%D0%98%D0%98.jpg"}},{"id":"zhanaozen","ru":"Жанаозен","kk":"Жаңаөзен","region_ru":"Мангистауская обл.","region_kk":"Маңғыстау обл.","plate":"12","group":"town","from_ru":"Жанаозена","pilot":false,"photo":{"src":"assets/photos/zhanaozen.webp","artist":"Liquorkaru","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:House_of_culture_in_Zhanaozen.jpg"}},{"id":"balkhash","ru":"Балхаш","kk":"Балқаш","region_ru":"Карагандинская обл.","region_kk":"Қарағанды обл.","plate":"09","group":"town","from_ru":"Балхаша","pilot":false,"photo":{"src":"assets/photos/balkhash.webp","artist":"ru:Участник:Юрий_Иванков","license":"Public domain","licenseUrl":"","page":"https://commons.wikimedia.org/wiki/File:Balkhash-center.jpg"}},{"id":"stepnogorsk","ru":"Степногорск","kk":"Степногор","region_ru":"Акмолинская обл.","region_kk":"Ақмола обл.","plate":"03","group":"town","from_ru":"Степногорска","pilot":false,"photo":{"src":"assets/photos/stepnogorsk.webp","artist":"Ss8545","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:%D0%A1%D1%82%D0%B5%D0%BF%D0%BD%D0%BE%D0%B3%D0%BE%D1%80%D1%81%D0%BA,_%D1%84%D0%BE%D0%BD%D1%82%D0%B0%D0%BD.jpg"}},{"id":"ridder","ru":"Риддер","kk":"Риддер","region_ru":"ВКО","region_kk":"ШҚО","plate":"16","group":"town","from_ru":"Риддера","pilot":false,"photo":{"src":"assets/photos/ridder.webp","artist":"Coopypasted","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:%D0%93%D0%BE%D1%80%D0%BE%D0%B4_%D0%A0%D0%B8%D0%B4%D0%B4%D0%B5%D1%80_%D0%BD%D0%B0_%D0%B7%D0%B0%D0%BA%D0%B0%D1%82%D0%B5.jpg"}},{"id":"kentau","ru":"Кентау","kk":"Кентау","region_ru":"Туркестанская обл.","region_kk":"Түркістан обл.","plate":"13","group":"town","from_ru":"Кентау","pilot":false,"photo":{"src":"assets/photos/kentau.webp","artist":"Yuriy75","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B5%D0%BD%D1%82%D0%B0%D1%83._%D0%92%D0%B8%D0%B4_006._2007.10.JPG"}},{"id":"aksu","ru":"Аксу","kk":"Ақсу","region_ru":"Павлодарская обл.","region_kk":"Павлодар обл.","plate":"14","group":"town","from_ru":"Аксу","pilot":false,"photo":{"src":"assets/photos/aksu.webp","artist":"User:Kei","license":"Public domain","licenseUrl":"","page":"https://commons.wikimedia.org/wiki/File:Aksu_0001.JPG"}},{"id":"satpayev","ru":"Сатпаев","kk":"Сәтбаев","region_ru":"Область Улытау","region_kk":"Ұлытау обл.","plate":"20","group":"town","from_ru":"Сатпаева","pilot":false,"photo":{"src":"assets/photos/satpayev.webp","artist":"Elmira satpaev","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","page":"https://commons.wikimedia.org/wiki/File:%D0%A1%D3%99%D1%82%D0%B1%D0%B0%D0%B5%D0%B2_%D2%9B%D0%B0%D0%BB%D0%B0%D1%81%D1%8B%D0%BD%D1%8B%D2%A3_%D0%BE%D1%80%D1%82%D0%B0%D0%BB%D1%8B%D2%9B%D1%82%D0%B0%D0%BD%D0%B4%D1%8B%D1%80%D1%8B%D0%BB%D2%93%D0%B0%D0%BD_%D0%BA%D1%96%D1%82%D0%B0%D0%BF%D1%85%D0%B0%D0%BD%D0%B0%D1%81%D1%8B.JPG"}},{"id":"shakhtinsk","ru":"Шахтинск","kk":"Шахтинск","region_ru":"Карагандинская обл.","region_kk":"Қарағанды обл.","plate":"09","group":"town","from_ru":"Шахтинска","pilot":false,"photo":{"src":"assets/photos/shakhtinsk.webp","artist":"Ибрагимов И. И.","license":"Copyrighted free use","licenseUrl":"","page":"https://commons.wikimedia.org/wiki/File:%D0%94%D0%BE%D0%BC%D0%B0_%D1%81_%D0%BB%D0%BE%D0%B7%D1%83%D0%BD%D0%B3%D0%BE%D0%BC_%C2%AB%D0%A8%D0%B0%D1%85%D1%82%D0%B8%D0%BD%D1%81%D0%BA_%D0%BB%D1%8E%D0%B1%D0%B8%D0%BC%D1%8B%D0%B9_%D0%B3%D0%BE%D1%80%D0%BE%D0%B4!%C2%BB,_2006.jpg"}},{"id":"lisakovsk","ru":"Лисаковск","kk":"Лисаков","region_ru":"Костанайская обл.","region_kk":"Қостанай обл.","plate":"10","group":"town","from_ru":"Лисаковска","pilot":false,"photo":{"src":"assets/photos/lisakovsk.webp","artist":"Talgautb","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:Lisakovsk_baiterek.jpg"}},{"id":"arkalyk","ru":"Аркалык","kk":"Арқалық","region_ru":"Костанайская обл.","region_kk":"Қостанай обл.","plate":"10","group":"town","from_ru":"Аркалыка","pilot":false,"photo":{"src":"assets/photos/arkalyk.webp","artist":"Malik Nursultan B","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","page":"https://commons.wikimedia.org/wiki/File:Main_square_of_Arqal%C4%B1q.jpg"}},{"id":"altai","ru":"Алтай","kk":"Алтай","region_ru":"ВКО","region_kk":"ШҚО","plate":"16","group":"town","from_ru":"Алтая","pilot":false,"photo":{"src":"assets/photos/altai.webp","artist":"7777777kz","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","page":"https://commons.wikimedia.org/wiki/File:Zyryanovsk,_East_Kazakhstan_-_panoramio.jpg"}}],"items":[{"id":"krg-dsh","city":"karaganda","type":"club","cat":"tech","title_ru":"Кружки Дворца школьников","title_kk":"Оқушылар сарайының үйірмелері","org":"Дворец школьников","address":"ул. Ерубаева, 44","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской дворец школьников: технические, творческие и спортивные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық оқушылар сарайы: техникалық, шығармашылық және спорттық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77212475491"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"krg-kausar","city":"karaganda","type":"club","cat":"tech","title_ru":"Робототехника, VR и веб-дизайн в «Кәусар»","title_kk":"«Кәусар»: робототехника, VR және веб-дизайн","org":"Дворец школьников «Кәусар»","address":"Пришахтинск, ул. Методическая, 63","tags":["it","tech","science","art"],"grades":[7,12],"when":null,"hours":[],"free":true,"price":null,"desc_ru":"Бесплатные кружки нового Дворца школьников в Пришахтинске: лаборатория робототехники, STEM-лаборатория, HI-TECH цех, VR-архитектура и веб-дизайн, интернет вещей, студии ТВ, фото и звукозаписи, экоцентр. Дворец сотрудничает с техническим университетом им. Сагинова.","desc_kk":"Пришахтинскідегі жаңа Оқушылар сарайының тегін үйірмелері: робототехника зертханасы, STEM-зертхана, HI-TECH цех, VR-сәулет және веб-дизайн, заттар интернеті, теледидар, фото және дыбыс жазу студиялары, экоорталық. Сарай Сағынов атындағы техникалық университетпен әріптес.","contact":{},"url":"","verified":"","src":"https://24.kz/ru/news/social/655015-dvorets-shkolnikov-k-usar-otkrylsya-v-prishakhtinske"},{"id":"krg-yunnat","city":"karaganda","type":"club","cat":"nature","title_ru":"Станция юных натуралистов","title_kk":"Жас натуралистер станциясы","org":"Станция юных натуралистов","address":"ул. Мичурина, 21а","tags":["science","agro","med"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Биология, экология и работа с растениями и животными. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Биология, экология, өсімдіктер мен жануарлармен жұмыс. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"phone":"77212304423"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"krg-assol","city":"karaganda","type":"club","cat":"tech","title_ru":"Компьютерные курсы для школьников","title_kk":"Оқушыларға компьютерлік курстар","org":"Детский компьютерный центр «Ассоль»","address":"ул. Сатыбалдина, 13","tags":["it"],"grades":[7,12],"when":null,"hours":[],"free":false,"price":null,"desc_ru":"Частный компьютерный центр для детей. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Балаларға арналған жеке компьютерлік орталық. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"phone":"77212340196"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"akt-dsh","city":"aktobe","type":"club","cat":"tech","title_ru":"Кружки Городского дворца школьников","title_kk":"Қалалық оқушылар сарайының үйірмелері","org":"Городской дворец школьников","address":"пр. Абилхаир хана, 50","tags":["it","tech","art","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Технические, творческие и спортивные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Техникалық, шығармашылық және спорттық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77132564785"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"akt-ctt","city":"aktobe","type":"club","cat":"tech","title_ru":"Техническое творчество и моделирование","title_kk":"Техникалық шығармашылық және модельдеу","org":"Городской центр технического творчества","address":"ул. Новаторов, 7","tags":["tech","it","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Технические кружки: моделирование, конструирование, электроника. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Техникалық үйірмелер: модельдеу, құрастыру, электроника. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"phone":"77132567386"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"akt-pilot","city":"aktobe","type":"club","cat":"tech","title_ru":"Школа юных лётчиков","title_kk":"Жас ұшқыштар мектебі","org":"Школа юных лётчиков им. В. И. Пацаева","address":"пр. Абая, 24","tags":["tech","science","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Авиация для школьников: устройство самолёта, авиамоделирование. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Оқушыларға авиация: ұшақ құрылысы, авиамодельдеу. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"phone":"77132564937"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"akt-yunnat","city":"aktobe","type":"club","cat":"nature","title_ru":"Станция юных натуралистов","title_kk":"Жас натуралистер станциясы","org":"Городская станция юных натуралистов","address":"Батыс-2, 24Г","tags":["science","agro"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Биология, экология, растениеводство. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Биология, экология, өсімдік шаруашылығы. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"phone":"77132907919"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"akt-akad","city":"aktobe","type":"club","cat":"art","title_ru":"Академия творчества","title_kk":"Шығармашылық академиясы","org":"Академия творчества","address":"Батыс-2, 24Г","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Танцы, вокал, музыка и изобразительное искусство. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Би, вокал, музыка және бейнелеу өнері. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"phone":"77132906570"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trz-dsh","city":"taraz","type":"club","cat":"tech","title_ru":"Кружки Дворца школьников «Бақытты болашақ»","title_kk":"«Бақытты болашақ» оқушылар сарайының үйірмелері","org":"Дворец школьников «Бақытты болашақ»","address":"пр. Толе би, 87","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"81 кружок: технические, научные, творческие и спортивные. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"81 үйірме: техникалық, ғылыми, шығармашылық және спорттық. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77012261511","phone":"77012261511"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trz-ctt","city":"taraz","type":"club","cat":"tech","title_ru":"Робототехника и техническое творчество","title_kk":"Робототехника және техникалық шығармашылық","org":"Центр технического творчества","address":"ул. Сарсенбаева, 1а","tags":["tech","it","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Робототехника, авиа-, судо- и ракетомоделирование. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Робототехника, авиа-, кеме- және зымыран модельдеу. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"wa":"77011252974","phone":"77262433770"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trz-dyutts","city":"taraz","type":"club","cat":"art","title_ru":"Центр детско-юношеского творчества","title_kk":"Балалар мен жасөспірімдер шығармашылығы орталығы","org":"Центр детско-юношеского творчества","address":"ул. Жаугаш батыра, 4","tags":["art","lang","civic"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие и гуманитарные кружки. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Шығармашылық және гуманитарлық үйірмелер. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"wa":"77073670920","phone":"77262510004"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trz-daryn","city":"taraz","type":"event","cat":"science","title_ru":"Олимпиады и научные проекты","title_kk":"Олимпиадалар және ғылыми жобалар","org":"Центр «Жамбыл дарыны»","address":"ул. Пушкина, 36","tags":["science","uni"],"grades":[8,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Областные олимпиады и научные проекты школьников. Центр работы с одарёнными школьниками: подготовка к олимпиадам, научные проекты и конкурсы. Полезно, если целишься в сильный вуз или на грант.","desc_kk":"Облыстық олимпиадалар және оқушылардың ғылыми жобалары. Дарынды оқушылармен жұмыс орталығы: олимпиадаға дайындық, ғылыми жобалар мен байқаулар. Мықты ЖОО-ға немесе грантқа ниеттенсең пайдалы.","contact":{"wa":"77073741344","phone":"77262430888"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"pvl-dsh","city":"pavlodar","type":"club","cat":"tech","title_ru":"Кружки Дворца школьников им. Катаева","title_kk":"Катаев атындағы оқушылар сарайының үйірмелері","org":"Дворец школьников им. М. М. Катаева","address":"ул. Машхур Жусупа, 27","tags":["it","tech","art","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Технические и творческие кружки, кинопланетарий. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Техникалық және шығармашылық үйірмелер, кинопланетарий. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77182328511"},"url":"http://dshk.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"pvl-tech","city":"pavlodar","type":"club","cat":"tech","title_ru":"Детская техническая школа","title_kk":"Балалар техникалық мектебі","org":"Детская техническая школа","address":"ул. Ломова, 156/2","tags":["tech","it"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Техническое творчество и конструирование. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Техникалық шығармашылық және құрастыру. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"wa":"77473255695","phone":"77473255695"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"pvl-ertis","city":"pavlodar","type":"event","cat":"science","title_ru":"Олимпиады и подготовка одарённых","title_kk":"Олимпиадалар және дарынды балаларды дайындау","org":"Центр «Ертіс дарыны»","address":"ул. Маргулана, 102","tags":["science","uni"],"grades":[8,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Подготовка к олимпиадам и научным конкурсам. Центр работы с одарёнными школьниками: подготовка к олимпиадам, научные проекты и конкурсы. Полезно, если целишься в сильный вуз или на грант.","desc_kk":"Олимпиадалар мен ғылыми байқауларға дайындық. Дарынды оқушылармен жұмыс орталығы: олимпиадаға дайындық, ғылыми жобалар мен байқаулар. Мықты ЖОО-ға немесе грантқа ниеттенсең пайдалы.","contact":{"phone":"77182651265"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"pvl-daryn","city":"pavlodar","type":"event","cat":"science","title_ru":"Центр развития одарённости «Павлодар Дарыны»","title_kk":"«Павлодар Дарыны» дарындылықты дамыту орталығы","org":"Центр «Павлодар Дарыны»","address":"пл. Победы, 13","tags":["science","uni"],"grades":[8,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Развитие одарённых школьников и олимпиадные программы. Центр работы с одарёнными школьниками: подготовка к олимпиадам, научные проекты и конкурсы. Полезно, если целишься в сильный вуз или на грант.","desc_kk":"Дарынды оқушыларды дамыту және олимпиадалық бағдарламалар. Дарынды оқушылармен жұмыс орталығы: олимпиадаға дайындық, ғылыми жобалар мен байқаулар. Мықты ЖОО-ға немесе грантқа ниеттенсең пайдалы.","contact":{"wa":"77021031412","phone":"77021031412"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"pvl-zhiger","city":"pavlodar","type":"club","cat":"sport","title_ru":"Подростковый клуб «Жігер»","title_kk":"«Жігер» жасөспірімдер клубы","org":"Детско-подростковый клуб «Жігер»","address":"ул. Чокина, 32/2","tags":["sport","art","civic"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Досуг, спорт и творчество рядом с домом. Клуб рядом с домом: спорт, творчество и досуг с ровесниками. Обычно можно просто прийти и познакомиться.","desc_kk":"Үйдің жанындағы демалыс, спорт және шығармашылық. Үйдің жанындағы клуб: құрдастармен спорт, шығармашылық және демалыс. Әдетте жай келіп танысуға болады.","contact":{"wa":"77715598121","phone":"77715598121"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"pvl-eco","city":"pavlodar","type":"club","cat":"nature","title_ru":"Экология и туризм","title_kk":"Экология және туризм","org":"Детско-юношеский центр экологии и туризма","address":"ул. Саматова, 1/2","tags":["agro","science","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Экология, походы и краеведение. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Экология, жорықтар және өлкетану. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"wa":"77016231834","phone":"77016231834"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ukg-syut","city":"oskemen","type":"club","cat":"tech","title_ru":"Станция юных техников и центр «Зерек»","title_kk":"Жас техниктер станциясы және «Зерек» орталығы","org":"Станция юных техников","address":"пр. Ауэзова, 5","tags":["tech","it","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Около 60 кружков по 18 техническим направлениям: программирование, дроны, робототехника, STEAM. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"18 техникалық бағыт бойынша 60-қа жуық үйірме: бағдарламалау, дрондар, робототехника. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"phone":"77232251674"},"url":"","verified":"","src":"https://kazpravda.kz/n/dlya-smekalistyh-i-masterovityh"},{"id":"ukg-eco","city":"oskemen","type":"club","cat":"nature","title_ru":"Эколого-биологический центр","title_kk":"Экология-биология орталығы","org":"Эколого-биологический центр","address":"ул. Горького, 66","tags":["science","agro","med"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Биология и экология для школьников. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Оқушыларға биология және экология. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"phone":"77232263634"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ukg-dts","city":"oskemen","type":"club","cat":"art","title_ru":"Кружки Дворца творчества школьников","title_kk":"Оқушылар шығармашылығы сарайының үйірмелері","org":"Дворец творчества школьников","address":"ул. Чехова, 63","tags":["art","lang","civic"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие кружки и студии. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Шығармашылық үйірмелер мен студиялар. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77232265653"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ukg-zhiger","city":"oskemen","type":"club","cat":"tech","title_ru":"Подростковые клубы «Жігер»: IT, дебаты, робототехника","title_kk":"«Жігер» клубтары: IT, дебат, робототехника","org":"Объединение детско-подростковых клубов «Жігер»","address":"ул. Михаэлиса, 18","tags":["it","tech","civic","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Сеть клубов по районам: робототехника, коворкинг, дебатные и IT-площадки, музыка, фитнес. Клуб рядом с домом: спорт, творчество и досуг с ровесниками. Обычно можно просто прийти и познакомиться.","desc_kk":"Аудандардағы клубтар желісі: робототехника, коворкинг, дебат және IT алаңдары. Үйдің жанындағы клуб: құрдастармен спорт, шығармашылық және демалыс. Әдетте жай келіп танысуға болады.","contact":{"phone":"77232751571"},"url":"","verified":"","src":"https://www.inform.kz/ru/v-ust-kamenogorske-prezentovany-detsko-podrostkovye-kluby-novogo-formata_a3565138"},{"id":"sem-robo","city":"semey","type":"club","cat":"tech","title_ru":"Бесплатный центр робототехники","title_kk":"Тегін робототехника орталығы","org":"Дворец творчества детей и молодёжи","address":"ул. Абая Кунанбаева, 73","tags":["it","tech","science"],"grades":[7,11],"when":null,"hours":[],"free":true,"price":null,"desc_ru":"Центр робототехники фонда «Саби»: Arduino, интернет вещей, 3D-принтер. Клуб «Роботрек». Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"«Саби» қорының робототехника орталығы: Arduino, заттар интернеті, 3D-принтер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77222568432"},"url":"","verified":"","src":"https://digitalbusiness.kz/2022-09-23/v-semee-otkrylsya-czentr-robototehniki-dlya-shkolnikov/"},{"id":"sem-sport","city":"semey","type":"club","cat":"sport","title_ru":"Бассейн, бокс и единоборства","title_kk":"Бассейн, бокс және күрес","org":"Дворец творчества детей и молодёжи","address":"ул. Абая Кунанбаева, 73","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Плавание, бокс, единоборства, настольный теннис. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Жүзу, бокс, күрес, үстел теннисі. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77222568432"},"url":"","verified":"","src":"https://semey.city/spravochnik/doma-kultury-doma-detskogo-tvorchestva/dvorecz-tvorchestva-detej-i-molodezhi-kgkp.html"},{"id":"atr-cvr","city":"atyrau","type":"club","cat":"art","title_ru":"Кружки Центра внешкольной работы","title_kk":"Сыныптан тыс жұмыс орталығының үйірмелері","org":"Центр внешкольной работы","address":"пр. Азаттык, 9","tags":["art","tech","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие, технические и спортивные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Шығармашылық, техникалық және спорттық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77122323203"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"atr-yunnat","city":"atyrau","type":"club","cat":"nature","title_ru":"Станция юных натуралистов","title_kk":"Жас натуралистер станциясы","org":"Станция юных натуралистов","address":"ул. Нажмеденова, 71","tags":["science","agro"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Биология и экология. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Биология және экология. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"phone":"77122290714"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"kst-iq","city":"kostanay","type":"club","cat":"tech","title_ru":"Робототехника, VR и 3D в IQostanay","title_kk":"IQostanay: робототехника, VR және 3D","org":"SMART-центр «IQostanay»","address":"мкр. Юбилейный","tags":["it","tech","science"],"grades":[7,12],"when":null,"hours":[],"free":true,"price":null,"desc_ru":"24 кружка: робототехника, инженерия, VR, 3D, авиамоделирование, киберспорт, гидропоника, альтернативная энергетика.","desc_kk":"24 үйірме: робототехника, инженерия, VR, 3D, авиамодельдеу, киберспорт, гидропоника.","contact":{"wa":"77474675444","phone":"77142390484"},"url":"","verified":"","src":"https://kazpravda.kz/n/prezident-posetil-smart-tsentr-dlya-detey-iqostanay"},{"id":"kst-shtt","city":"kostanay","type":"club","cat":"tech","title_ru":"Школа технического творчества","title_kk":"Техникалық шығармашылық мектебі","org":"Школа технического творчества детей и юношества","address":"","tags":["tech","it"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Техническое творчество и моделирование. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Техникалық шығармашылық және модельдеу. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"wa":"77022380651","phone":"77142730053"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"kst-shdt","city":"kostanay","type":"club","cat":"art","title_ru":"Школа детского творчества","title_kk":"Балалар шығармашылығы мектебі","org":"Школа детского творчества","address":"","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие кружки и студии. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Шығармашылық үйірмелер мен студиялар. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"wa":"77774128383","phone":"77142501930"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"kst-daryn","city":"kostanay","type":"event","cat":"science","title_ru":"Научные проекты и олимпиады","title_kk":"Ғылыми жобалар және олимпиадалар","org":"Научно-практический центр «Дарын»","address":"","tags":["science","uni"],"grades":[8,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Олимпиады и научно-практические проекты школьников. Центр работы с одарёнными школьниками: подготовка к олимпиадам, научные проекты и конкурсы. Полезно, если целишься в сильный вуз или на грант.","desc_kk":"Олимпиадалар және оқушылардың ғылыми жобалары. Дарынды оқушылармен жұмыс орталығы: олимпиадаға дайындық, ғылыми жобалар мен байқаулар. Мықты ЖОО-ға немесе грантқа ниеттенсең пайдалы.","contact":{"wa":"77776160660","phone":"77142393015"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"kst-dvor","city":"kostanay","type":"club","cat":"sport","title_ru":"Детский дворовый клуб","title_kk":"Балалар аула клубы","org":"Детский дворовый клуб","address":"","tags":["sport","civic"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спорт и досуг рядом с домом. Клуб рядом с домом: спорт, творчество и досуг с ровесниками. Обычно можно просто прийти и познакомиться.","desc_kk":"Үйдің жанындағы спорт және демалыс. Үйдің жанындағы клуб: құрдастармен спорт, шығармашылық және демалыс. Әдетте жай келіп танысуға болады.","contact":{"wa":"77011482460","phone":"77142267675"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"kzo-dsh","city":"kyzylorda","type":"club","cat":"art","title_ru":"Кружки Дворца школьников","title_kk":"Оқушылар сарайының үйірмелері","org":"Дворец школьников","address":"ул. Токмагамбетова, 9","tags":["art","science","tech"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие и научные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Шығармашылық және ғылыми үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77242276166"},"url":"https://taplink.cc/balaorda.kzo","verified":"","src":"https://kz.bebeshka.info/kyzylorda/dvorets-shkolnikov-831193/"},{"id":"kzo-new","city":"kyzylorda","type":"club","cat":"tech","title_ru":"Техноцентр, эколаборатория и телестудия","title_kk":"Техноорталық, экозертхана және телестудия","org":"Новый Дворец школьников (Левый берег)","address":"Левый берег, зд. 117А","tags":["tech","it","science","art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"50 кружков и секций: 3D-проектирование, моделирование, естественные науки, телестудия. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"50 үйірме мен секция: 3D-жобалау, модельдеу, жаратылыстану, телестудия. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77771711556","phone":"77771711556"},"url":"","verified":"","src":"https://24.kz/ru/news/social/673411-sovremennyj-dvorets-shkolnikov-postroili-v-kyzylorde"},{"id":"orl-dsh","city":"oral","type":"club","cat":"tech","title_ru":"Робототехника и кружки Дворца школьников","title_kk":"Оқушылар сарайы: робототехника және үйірмелер","org":"Дворец школьников","address":"ул. Кадыр Мырза Али, 18","tags":["it","tech","art","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Робототехника, творческие и спортивные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Робототехника, шығармашылық және спорттық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77755702831","phone":"77112304415"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"orl-ctt","city":"oral","type":"club","cat":"tech","title_ru":"Техническое творчество","title_kk":"Техникалық шығармашылық","org":"Областной центр детского технического творчества","address":"ул. Мухита, 78/1","tags":["tech","it","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Технические кружки и конструирование. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Техникалық үйірмелер және құрастыру. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"wa":"77759010088","phone":"77112301486"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"orl-eco","city":"oral","type":"club","cat":"nature","title_ru":"Эколого-биологический центр","title_kk":"Экология-биология орталығы","org":"Областной эколого-биологический центр","address":"ул. Рыскулбекова, 49","tags":["science","agro","med"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Биология, экология, живой уголок. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Биология, экология, тірі бұрыш. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"wa":"77756557679","phone":"77756557679"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"orl-daryn","city":"oral","type":"event","cat":"science","title_ru":"Олимпиады и развитие одарённых","title_kk":"Олимпиадалар және дарындыларды дамыту","org":"Центр дополнительного образования «Дарын»","address":"п. Деркул, ул. Ескалиева, 72","tags":["science","uni"],"grades":[8,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Олимпиадные и научные программы. Центр работы с одарёнными школьниками: подготовка к олимпиадам, научные проекты и конкурсы. Полезно, если целишься в сильный вуз или на грант.","desc_kk":"Олимпиадалық және ғылыми бағдарламалар. Дарынды оқушылармен жұмыс орталығы: олимпиадаға дайындық, ғылыми жобалар мен байқаулар. Мықты ЖОО-ға немесе грантқа ниеттенсең пайдалы.","contact":{"wa":"77028019126","phone":"77028019126"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"orl-atameken","city":"oral","type":"club","cat":"nature","title_ru":"Туризм и экология «Атамекен»","title_kk":"«Атамекен» туризм және экология","org":"Городской центр туризма и экологии «Атамекен»","address":"мкр. Самал-1, 200","tags":["sport","agro","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Походы, краеведение и экология. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Жорықтар, өлкетану және экология. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"wa":"77771801750","phone":"77771801750"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ptr-dsh","city":"petropavl","type":"club","cat":"tech","title_ru":"IT и лаборатории Digital URPAQ","title_kk":"Digital URPAQ: IT және зертханалар","org":"Дворец школьников «Digital URPAQ»","address":"ул. Ж. Жабаева, 55а","tags":["it","tech","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"IT-центр и современные лаборатории, робоспорт. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"IT-орталық және заманауи зертханалар, робоспорт. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77152330662"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ptr-octdu","city":"petropavl","type":"club","cat":"tech","title_ru":"Робототехника в центре творчества","title_kk":"Шығармашылық орталығындағы робототехника","org":"Областной центр творчества детей и юношества","address":"ул. Конституции Казахстана, 60","tags":["tech","it","art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Кружок робототехники: робоспорт, сумо, траектория. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Робототехника үйірмесі: робоспорт, сумо, траектория. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"phone":"77152464598"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ptr-cvr","city":"petropavl","type":"club","cat":"art","title_ru":"Центр внешкольной работы","title_kk":"Сыныптан тыс жұмыс орталығы","org":"Городской детско-юношеский центр внешкольной работы","address":"ул. Театральная, 55","tags":["art","sport","civic"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие и спортивные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Шығармашылық және спорттық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77152525131"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ptr-planeta","city":"petropavl","type":"club","cat":"nature","title_ru":"Туристический центр «Планета»","title_kk":"«Планета» туристік орталығы","org":"Туристический центр «Планета»","address":"ул. Букетова, 58","tags":["sport","agro"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Туризм и походы для школьников. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Оқушыларға туризм және жорықтар. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"wa":"77779262876","phone":"77779262876"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"aku-dsh","city":"aktau","type":"club","cat":"tech","title_ru":"Кружки нового Дворца школьников","title_kk":"Жаңа оқушылар сарайының үйірмелері","org":"Дворец школьников","address":"17 мкр.","tags":["tech","it","art","sport"],"grades":[7,12],"when":null,"hours":[],"free":true,"price":null,"desc_ru":"Компьютерный класс, авиамоделирование, студия дизайна, хор и оркестр, бассейн. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Компьютер сыныбы, авиамодельдеу, дизайн студиясы, хор, бассейн. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77292301527"},"url":"","verified":"","src":"https://bizmedia.kz/2023-09-15-v-aktau-novyj-dvorecz-shkolnikov-dolzhen-ohvatit-svyshe-5-tysyach-detej-dopobrazovaniem/"},{"id":"aku-shkolnik","city":"aktau","type":"club","cat":"art","title_ru":"Центр «Школьник» и дворовые клубы","title_kk":"«Школьник» орталығы және аула клубтары","org":"Центр «Школьник»","address":"3 мкр., здание 208","tags":["art","sport","tech"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Кружки по интересам в центре и дворовых клубах при школах. Клуб рядом с домом: спорт, творчество и досуг с ровесниками. Обычно можно просто прийти и познакомиться.","desc_kk":"Орталықта және мектеп жанындағы аула клубтарында үйірмелер. Үйдің жанындағы клуб: құрдастармен спорт, шығармашылық және демалыс. Әдетте жай келіп танысуға болады.","contact":{"phone":"77292501707"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trk-dsh","city":"turkestan","type":"club","cat":"tech","title_ru":"Дроны, программирование и ИИ","title_kk":"Дрондар, бағдарламалау және ЖИ","org":"Дворец школьников","address":"г. Туркестан","tags":["it","tech","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"48 кружков, класс AirHub: управление дронами, программирование, искусственный интеллект, робототехника. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"48 үйірме, AirHub сыныбы: дрондар, бағдарламалау, жасанды интеллект. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77765283939","phone":"77765283939"},"url":"","verified":"","src":"https://finance.kz/news/shkolniki-osvaivayut-drony-i-ii-dvoriec-shkolnikov"},{"id":"trk-rcdo","city":"turkestan","type":"club","cat":"art","title_ru":"Региональный центр доп. образования","title_kk":"Қосымша білім берудің өңірлік орталығы","org":"Региональный центр развития дополнительного образования","address":"ул. Байконур, 2а","tags":["art","tech","civic"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Кружки и программы дополнительного образования. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қосымша білім беру үйірмелері мен бағдарламалары. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77056820655","phone":"77253376296"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trk-craft","city":"turkestan","type":"club","cat":"art","title_ru":"Детская ремесленная школа","title_kk":"Балалар қолөнер мектебі","org":"Детская ремесленная школа Туркестана","address":"ул. Мусрепова, 3","tags":["art","tech"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Ремёсла и прикладное творчество. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Қолөнер және қолданбалы шығармашылық. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"wa":"77718852856","phone":"77253331749"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"trk-eco","city":"turkestan","type":"club","cat":"nature","title_ru":"Туризм, краеведение и экология","title_kk":"Туризм, өлкетану және экология","org":"Центр детско-юношеского туризма, краеведения и экологии","address":"ул. Мусрепова, 3","tags":["agro","science","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Походы, краеведение и экология. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Жорықтар, өлкетану және экология. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"wa":"77753353174","phone":"77253331510"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ksh-ctt","city":"kokshetau","type":"club","cat":"tech","title_ru":"Робототехника и техническое творчество","title_kk":"Робототехника және техникалық шығармашылық","org":"Центр технического творчества города Кокшетау","address":"","tags":["tech","it","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Робототехника, робо-сумо, технические проекты. Конструирование, моделирование и технические проекты. Здесь можно собрать что-то своими руками и выступить на соревнованиях. Спроси, есть ли робототехника.","desc_kk":"Робототехника, робо-сумо, техникалық жобалар. Құрастыру, модельдеу және техникалық жобалар. Мұнда өз қолыңмен бір нәрсе жасап, жарыстарға қатысуға болады. Робототехника бар ма, сұра.","contact":{"wa":"77055977727","phone":"77162401707"},"url":"http://vs0005.kokshetau.aqmoedu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ksh-bs","city":"kokshetau","type":"club","cat":"tech","title_ru":"Кружки Bolashaq Saraiy","title_kk":"Bolashaq Saraiy үйірмелері","org":"Дворец школьников «Bolashaq saraiy»","address":"","tags":["it","tech","art","sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Областной дворец школьников: технические, творческие и спортивные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Облыстық оқушылар сарайы: техникалық, шығармашылық және спорттық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77016721273","phone":"77162722117"},"url":"https://bolashaqsaraiy.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ksh-aulet","city":"kokshetau","type":"club","cat":"art","title_ru":"Центр внешкольной работы «Әулет»","title_kk":"«Әулет» сыныптан тыс жұмыс орталығы","org":"ЦВР «Әулет»","address":"","tags":["art","civic","lang"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Творческие и гуманитарные кружки. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Шығармашылық және гуманитарлық үйірмелер. Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77025485902","phone":"77162514041"},"url":"http://vs0002.kokshetau.aqmoedu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ksh-daryn","city":"kokshetau","type":"event","cat":"science","title_ru":"Олимпиады «Ақмола дарыны»","title_kk":"«Ақмола дарыны» олимпиадалары","org":"Центр «Ақмола дарыны»","address":"","tags":["science","uni"],"grades":[8,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Выявление и поддержка одарённых детей, олимпиады. Центр работы с одарёнными школьниками: подготовка к олимпиадам, научные проекты и конкурсы. Полезно, если целишься в сильный вуз или на грант.","desc_kk":"Дарынды балаларды анықтау және қолдау, олимпиадалар. Дарынды оқушылармен жұмыс орталығы: олимпиадаға дайындық, ғылыми жобалар мен байқаулар. Мықты ЖОО-ға немесе грантқа ниеттенсең пайдалы.","contact":{"wa":"77011359214","phone":"77162722482"},"url":"http://pt0020.kokshetau.aqmoedu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ksh-tur","city":"kokshetau","type":"club","cat":"nature","title_ru":"Туризм и краеведение","title_kk":"Туризм және өлкетану","org":"Центр туризма и физической культуры","address":"","tags":["sport","agro"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Туризм, походы, физкультура. Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Туризм, жорықтар, дене шынықтыру. Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"wa":"77024396460","phone":"77162256723"},"url":"http://ocdutke.aqmoedu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"tld-dsh","city":"taldykorgan","type":"club","cat":"tech","title_ru":"Кружки Дворца школьников","title_kk":"Оқушылар сарайының үйірмелері","org":"Дворец школьников","address":"ул. Конаева, 51","tags":["it","tech","art","lang","science"],"grades":[7,12],"when":null,"hours":[],"free":true,"price":null,"desc_ru":"Бесплатные кружки и студии: звукозапись, языковые курсы, «Звёздный зал», изостудии. Это городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Тегін үйірмелер мен студиялар: дыбыс жазу, тіл курстары, «Жұлдызды зал». Бұл қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77282412074"},"url":"http://bala-alemi.kz","verified":"","src":"http://bala-alemi.kz/contacts/"},{"id":"krg-art","city":"karaganda","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа № 1","address":"пр. Бухар жырау, 61а","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"phone":"77212424254"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"akt-art","city":"aktobe","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Городской художественный лицей","address":"пр. Абулхаир хана, 81","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"phone":"77132514964"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"trz-art","city":"taraz","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"мкр. Астана, 32","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"wa":"77472989696","phone":"77262542592"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"pvl-art","city":"pavlodar","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа № 1","address":"ул. Бектурова, 12","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"phone":"77182556443"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"sem-art","city":"semey","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская школа искусств","address":"ул. Байтурсынова, 67А","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"phone":"77222325924"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"atr-art","city":"atyrau","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская школа искусств «Асет»","address":"5 мкр., 17","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"phone":"77122363367"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"kst-art","city":"kostanay","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Художественная школа им. А. И. Никифорова","address":"ул. Байтурсынова, 51","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"wa":"77051301678","phone":"77142543246"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"kzo-art","city":"kyzylorda","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Школа искусств","address":"ул. Айтеке би, 7","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна. Творческие студии и кружки: музыка, танцы, рисунок, театр, рукоделие. Хорошее место, чтобы попробовать себя и найти своих.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама. Шығармашылық студиялар мен үйірмелер: музыка, би, сурет, театр, қолөнер. Өзіңді байқап, өз ортаңды табуға жақсы орын.","contact":{"phone":"77242301486"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"orl-art","city":"oral","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа им. С. Гумарова","address":"ул. Некрасова, 16/1","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"phone":"77112305488"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"ptr-art","city":"petropavl","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Художественный лицей","address":"ул. Алтынсарина, 169","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"phone":"77152362663"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"ksh-art","city":"kokshetau","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"ул. Абая, 126","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"wa":"77014844893","phone":"77162257244"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"tld-art","city":"taldykorgan","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"ул. Каблиса жырау, 174","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры и дизайна.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет пен дизайнға жақсы бастама.","contact":{"phone":"77282221128"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"ksh-med","city":"kokshetau","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Кокшетауский высший медицинский колледж","address":"ул. Глинина, 54","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77162315621"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ksh-tech","city":"kokshetau","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Высший технический колледж","address":"ул. Ташенова, 115","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77162328930"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ksh-ped","city":"kokshetau","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Высший казахский педколледж им. Ж. Мусина","address":"мкр. Боровской, 76","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"phone":"77162329242"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"akt-med","city":"aktobe","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Актюбинский медицинский колледж им. М. Маметовой","address":"ул. Шернияза, 18","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77132400482"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"akt-poly","city":"aktobe","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Актюбинский высший политехнический колледж","address":"ул. Рыскулова, 267","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77132562051"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"krg-poly","city":"karaganda","type":"college","cat":"career","title_ru":"Политехколледж: IT-специальности и поступление","title_kk":"Политехникалық колледж: IT мамандықтары және түсу","org":"Карагандинский высший политехнический колледж","address":"пр. Бухар-Жырау, 9","tags":["tech","it","uni"],"grades":[9,11],"when":"any","hours":[[1,5,"08:00","18:00"],[6,6,"08:00","14:00"]],"free":null,"price":null,"desc_ru":"Информационные системы, вычислительная техника, микроэлектроника и мобильные устройства, радиоэлектроника и связь. Поступление после 9 или 11 класса. Спроси про экскурсию и ближайший день открытых дверей.","desc_kk":"Ақпараттық жүйелер, есептеу техникасы, микроэлектроника және мобильді құрылғылар, радиоэлектроника және байланыс. 9 немесе 11-сыныптан кейін түсуге болады. Экскурсия мен жақын ашық есік күні туралы сұра.","contact":{"phone":"77212411718"},"url":"https://kvptk.edu.kz/ru","verified":"","src":"https://kvptk.edu.kz/ru"},{"id":"krg-agro","city":"karaganda","type":"college","cat":"career","title_ru":"Аграрный колледж: экскурсия и поступление","title_kk":"Аграрлық колледж: экскурсия және түсу","org":"Карагандинский агротехнический колледж","address":"ул. Арман, 3","tags":["agro","tech","uni"],"grades":[9,11],"when":"weekdays","hours":[[1,5,"09:00","18:00"]],"free":null,"price":null,"desc_ru":"Агрономия, ветеринария, техника. Спроси про экскурсию и поступление.","desc_kk":"Агрономия, ветеринария, техника. Экскурсия мен түсу туралы сұра.","contact":{"phone":"77212532394"},"url":"http://katk.edu.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-teh","city":"karaganda","type":"club","cat":"tech","title_ru":"Авиамоделизм и картинг","title_kk":"Авиамодельдеу және картинг","org":"Школа технических видов спорта и технического творчества","address":"ул. Алиханова, 19","tags":["tech","sport"],"grades":[7,12],"when":"weekdays","hours":[[1,5,"09:00","18:30"]],"free":null,"price":null,"desc_ru":"Областная школа технических видов спорта: авиамоделизм (10–19 лет) и картинг (9–21 год). Собираешь модели своими руками и выступаешь на соревнованиях.","desc_kk":"Техникалық спорт түрлерінің облыстық мектебі: авиамодельдеу (10–19 жас) және картинг (9–21 жас). Модельдерді өз қолыңмен құрастырып, жарыстарға қатысасың.","contact":{"phone":"77212410558"},"url":"","verified":"","src":"https://esportkrg.kz/ru/firm/view/kgu-oblastnaya-specializirovannaya-sportivnaya-shkola-po-tehnicheskim-vidam-sporta-i-tehnicheskomu-tvorchestvu"},{"id":"krg-kstu","city":"karaganda","type":"college","cat":"career","title_ru":"Колледж КарТУ: инновационные технологии","title_kk":"ҚарТУ колледжі: инновациялық технологиялар","org":"Колледж инновационных технологий КарТУ им. А. Сагинова","address":"пр. Н. Назарбаева, 56/1","tags":["tech","it","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Колледж при техническом университете. Спроси, какие специальности набирают после 9 и 11 класса и можно ли потом продолжить учёбу в КарТУ по сокращённой программе.","desc_kk":"Техникалық университет жанындағы колледж. 9 және 11-сыныптан кейін қандай мамандықтарға қабылдайтынын және кейін ҚарТУ-да қысқартылған бағдарламамен оқуды жалғастыруға бола ма, соны сұра.","contact":{"phone":"77212564648"},"url":"https://www.kstu.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-digital","city":"karaganda","type":"college","cat":"career","title_ru":"Колледж цифровых технологий и дизайна","title_kk":"Цифрлық технологиялар және дизайн колледжі","org":"Карагандинский колледж цифровых технологий и дизайна","address":"ул. Ермекова, 15","tags":["it","art","tech","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Колледж с цифровыми и дизайнерскими направлениями. Спроси про специальности, экскурсию и поступление после 9 класса.","desc_kk":"Цифрлық және дизайн бағыттары бар колледж. Мамандықтар, экскурсия және 9-сыныптан кейін түсу туралы сұра.","contact":{"phone":"77212425025"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"krg-mining","city":"karaganda","type":"college","cat":"career","title_ru":"Горно-индустриальный колледж","title_kk":"Тау-кен индустриялық колледжі","org":"Карагандинский горно-индустриальный колледж","address":"ул. Магнитогорская, 24/1","tags":["tech","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Профессии для горной и угольной промышленности — главной отрасли региона. Спроси про специальности, практику на предприятиях и поступление после 9 или 11 класса.","desc_kk":"Өңірдің басты саласы — тау-кен және көмір өнеркәсібіне арналған мамандықтар. Мамандықтар, кәсіпорындағы практика және 9 немесе 11-сыныптан кейін түсу туралы сұра.","contact":{"phone":"77212355081"},"url":"http://kgik.edu.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-med","city":"karaganda","type":"college","cat":"career","title_ru":"Медколледж: сестринское дело","title_kk":"Медколледж: мейіргер ісі","org":"Карагандинский областной высший сестринский колледж","address":"ул. Чкалова, 9","tags":["med","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Колледж готовит медсестёр и медбратьев. Спроси, какие ещё медицинские специальности есть, какие нужны экзамены и когда день открытых дверей.","desc_kk":"Колледж мейіргерлерді даярлайды. Басқа қандай медициналық мамандықтар бар екенін, қандай емтихандар керек екенін және ашық есік күні қашан екенін сұра.","contact":{"phone":"77212780095"},"url":"https://karmedkolledzh.edu.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-hum","city":"karaganda","type":"college","cat":"career","title_ru":"Гуманитарный колледж: стать педагогом","title_kk":"Гуманитарлық колледж: педагог болу","org":"Карагандинский высший гуманитарный колледж","address":"пр. Н. Назарбаева, 22","tags":["edu","lang","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Педагогические и гуманитарные специальности. Подойдёт, если тебе нравится работать с детьми или языками. Спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Педагогикалық және гуманитарлық мамандықтар. Балалармен немесе тілдермен жұмыс істегенді ұнатсаң, саған лайық. Мамандықтар және 9 немесе 11-сыныптан кейін түсу туралы сұра.","contact":{"phone":"77212569229"},"url":"https://kgk.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-rail","city":"karaganda","type":"college","cat":"career","title_ru":"Железнодорожный колледж","title_kk":"Темір жол колледжі","org":"Карагандинский железнодорожный колледж","address":"ул. Локомотивная, 122А","tags":["tech","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Профессии для железной дороги. Спроси про специальности, практику и поступление после 9 или 11 класса.","desc_kk":"Темір жолға арналған мамандықтар. Мамандықтар, практика және 9 немесе 11-сыныптан кейін түсу туралы сұра.","contact":{"phone":"77212472760"},"url":"https://kqdk.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-mash","city":"karaganda","type":"college","cat":"career","title_ru":"Машиностроительный колледж","title_kk":"Машина жасау колледжі","org":"Карагандинский машиностроительный колледж","address":"ул. Ермекова, 27","tags":["tech","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Технические специальности для заводов и производства. Спроси про мастерские, практику и поступление после 9 или 11 класса.","desc_kk":"Зауыттар мен өндіріске арналған техникалық мамандықтар. Шеберханалар, практика және 9 немесе 11-сыныптан кейін түсу туралы сұра.","contact":{"phone":"77212430122"},"url":"http://kgukmk.edu.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-tattimbet","city":"karaganda","type":"college","cat":"art","title_ru":"Колледж искусств им. Таттимбета","title_kk":"Тәттімбет атындағы өнер колледжі","org":"Карагандинский колледж искусств им. Таттимбета","address":"ул. Муканова, 1/11","tags":["art","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Если занимаешься музыкой или другим искусством, здесь его можно сделать профессией. Спроси про специальности, творческие экзамены и консультации для поступающих.","desc_kk":"Музыкамен немесе басқа өнермен айналыссаң, оны осында мамандыққа айналдыруға болады. Мамандықтар, шығармашылық емтихандар және түсушілерге арналған кеңестер туралы сұра.","contact":{"phone":"77212770062"},"url":"","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"krg-dmsh1","city":"karaganda","type":"club","cat":"art","title_ru":"Музыкальная школа № 1","title_kk":"№1 музыка мектебі","org":"Детская музыкальная школа № 1","address":"ул. Ерубаева, 45а","tags":["art"],"grades":[7,9],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Обучение музыке в государственной музыкальной школе. Спроси, берут ли подростков без подготовки и на какие инструменты есть места.","desc_kk":"Мемлекеттік музыка мектебінде музыкаға оқыту. Дайындығы жоқ жасөспірімдерді қабылдай ма және қандай аспаптарға орын бар екенін сұра.","contact":{"phone":"77004992564"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"krg-dshi1","city":"karaganda","type":"club","cat":"art","title_ru":"Школа искусств № 1","title_kk":"№1 өнер мектебі","org":"Детская школа искусств № 1","address":"мкр Орбита-1, 15","tags":["art"],"grades":[7,9],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Государственная школа искусств в микрорайоне Орбита. Спроси, какие отделения набирают подростков и сколько раз в неделю занятия.","desc_kk":"Орбита шағынауданындағы мемлекеттік өнер мектебі. Жасөспірімдерді қай бөлімдерге қабылдайтынын және сабақ аптасына неше рет өтетінін сұра.","contact":{"phone":"77212300288"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"krg-kron","city":"karaganda","type":"club","cat":"art","title_ru":"Художественная школа «Крон»","title_kk":"«Крон» көркемсурет мектебі","org":"Художественная школа «Крон»","address":"ул. Сатыбалдина, 1","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":false,"price":null,"desc_ru":"Частная художественная школа: рисунок и живопись. Спроси про группы для подростков, подготовку к поступлению на дизайн и стоимость.","desc_kk":"Жеке көркемсурет мектебі: сурет және кескіндеме. Жасөспірімдер топтары, дизайнға түсуге дайындық және бағасы туралы сұра.","contact":{"phone":"77212342217"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"krg-football","city":"karaganda","type":"club","cat":"sport","title_ru":"Футбол в школе «Жастар»","title_kk":"«Жастар» мектебінде футбол","org":"Областная ДЮСШ по футболу «Жастар»","address":"пр. Республики, 13","tags":["sport"],"grades":[7,10],"when":"weekdays","hours":[[1,5,"09:00","18:30"]],"free":null,"price":null,"desc_ru":"Футбол и мини-футбол для детей 8–16 лет: группы на стадионах «Шахтёр» (8–16 лет), «Строитель» (8–14), «Жигер» (10–16) и в ФОК им. Г. Головкина (8–13).","desc_kk":"8–16 жастағы балаларға футбол және мини-футбол: «Шахтер» (8–16 жас), «Строитель» (8–14), «Жігер» (10–16) стадиондарында және Г. Головкин атындағы спорт кешенінде (8–13) топтар бар.","contact":{"phone":"77212213470"},"url":"","verified":"","src":"https://esportkrg.kz/ru/firm/view/kgu-oblastnaya-specializirovannaya-detsko-yunosheskaya-shkola-po-futbolu-zhastar"},{"id":"krg-sdush","city":"karaganda","type":"club","cat":"sport","title_ru":"Спортшкола: дзюдо, каратэ, водное поло","title_kk":"Спорт мектебі: дзюдо, карате, су добы","org":"Областная комплексная СДЮСШ","address":"ул. Бухар-Жырау, 53, спорткомбинат им. Н. Абдирова","tags":["sport"],"grades":[7,12],"when":"weekdays","hours":[[1,5,"09:00","18:30"]],"free":null,"price":null,"desc_ru":"20 секций: водное поло, дзюдо, каратэ, пауэрлифтинг, тяжёлая атлетика, синхронное плавание, президентское многоборье и қазақ күресі. Возраст — от 7–14 до 18 лет, зависит от секции.","desc_kk":"20 секция: су добы, дзюдо, карате, пауэрлифтинг, ауыр атлетика, синхронды жүзу, президенттік көпсайыс және қазақ күресі. Жасы — секцияға байланысты 7–14 жастан 18 жасқа дейін.","contact":{"phone":"77212503594"},"url":"","verified":"","src":"https://esportkrg.kz/ru/firm/view/kgkp-oblastnaya-kompleksnaya-specializirovannaya-detsko-yunosheskaya-sportivnaya-shkola"},{"id":"krg-sportcol","city":"karaganda","type":"college","cat":"sport","title_ru":"Спортивный колледж олимпийского резерва","title_kk":"Олимпиадалық резерв спорт колледжі","org":"Школа-интернат-колледж олимпийского резерва им. А. Молдагуловой","address":"ул. Комиссарова, 34А","tags":["sport","uni"],"grades":[7,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Учёба и тренировки в одном месте для спортсменов с результатами. Спроси, по каким видам спорта набор и какие нужны спортивные разряды.","desc_kk":"Нәтижесі бар спортшыларға оқу мен жаттығу бір жерде. Қай спорт түрлеріне қабылдайтынын және қандай спорттық разряд керек екенін сұра.","contact":{"phone":"77212507141"},"url":"http://www.sport-internat.edu.kz","verified":"","src":"https://findh.org/2477-spisok-kolledzhey-i-uchilishh-v-kazahstane.html?region=karaganda"},{"id":"trz-med","city":"taraz","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Жамбылский высший медицинский колледж","address":"ул. Ниеткалиева, 20","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"wa":"77072745979","phone":"77262450320"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"trz-poly","city":"taraz","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Жамбылский политехнический высший колледж","address":"пр. Толе би, 66","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"wa":"77011049641","phone":"77262542838"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"pvl-med","city":"pavlodar","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Павлодарский высший медицинский колледж","address":"ул. Исы Байзакова, 151","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77182674971"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"pvl-poly","city":"pavlodar","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Павлодарский политехнический высший колледж","address":"ул. Ломова, 164/11","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77182602600"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"pvl-ped","city":"pavlodar","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Педагогический высший колледж им. Б. Ахметова","address":"ул. Есеналиева, 6/9","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"phone":"77182618163"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"aku-med","city":"aktau","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Медицинский колледж «Меирбике»","address":"35 мкр.","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77292416418"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"aku-poly","city":"aktau","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Мангистауский высший политехнический колледж","address":"3б мкр.","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77292507616"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"aku-ped","city":"aktau","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Мангистауский высший педагогический колледж","address":"2 мкр.","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"phone":"77292507259"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"atr-med","city":"atyrau","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Атырауский высший медицинский колледж","address":"ул. Курмангазы, 7","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77122281038"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"atr-poly","city":"atyrau","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Атырауский политехнический высший колледж им. С. Мукашева","address":"ул. Баймуханова, 45","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77122365626"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"atr-agro","city":"atyrau","type":"college","cat":"career","title_ru":"Аграрный колледж: экскурсия и поступление","title_kk":"Аграрлық колледж: экскурсия және түсу","org":"Атырауский аграрно-технический колледж","address":"ул. Баймуханова, 45б","tags":["agro","tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Агрономия, ветеринария, техника. Спроси про экскурсию и поступление.","desc_kk":"Агрономия, ветеринария, техника. Экскурсия мен түсу туралы сұра.","contact":{"phone":"77122363810"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"kst-med","city":"kostanay","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Костанайский высший медицинский колледж","address":"ул. Баймагамбетова, 181","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"wa":"77772720830","phone":"77142547764"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"kst-poly","city":"kostanay","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Костанайский политехнический высший колледж","address":"ул. Кобыланды батыра, 3","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"wa":"77019799631","phone":"77142560881"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"kst-ped","city":"kostanay","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Костанайский высший педагогический колледж","address":"ул. Быковского, 9","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"wa":"77054606536","phone":"77142263644"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"kzo-med","city":"kyzylorda","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Кызылординский медицинский высший колледж","address":"ул. Жахаева, 18","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77242301424"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"kzo-poly","city":"kyzylorda","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Кызылординский политехнический колледж им. М. Иксанова","address":"пр. Назарбаева, 16","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77242212040"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"kzo-agro","city":"kyzylorda","type":"college","cat":"career","title_ru":"Аграрный колледж: экскурсия и поступление","title_kk":"Аграрлық колледж: экскурсия және түсу","org":"Кызылординский аграрно-технический высший колледж","address":"ул. Жахаева, 8","tags":["agro","tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Агрономия, ветеринария, техника. Спроси про экскурсию и поступление.","desc_kk":"Агрономия, ветеринария, техника. Экскурсия мен түсу туралы сұра.","contact":{"phone":"77242262705"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"orl-med","city":"oral","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Западно-Казахстанский высший медицинский колледж","address":"ул. Жангир хана, 67","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77112516652"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"orl-poly","city":"oral","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Уральский политехнический колледж","address":"ул. Евразия, 238","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77112543534"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"orl-ped","city":"oral","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Высший педагогический колледж им. Ж. Досмухамедова","address":"пр. Назарбаева, 173","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"phone":"77112510681"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ukg-med","city":"oskemen","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Усть-Каменогорский медицинский колледж","address":"ул. 30-й Гвардейской дивизии, 44","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77232540902"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ukg-poly","city":"oskemen","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Усть-Каменогорский политехнический колледж","address":"ул. Серикбаева, 5","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77232540603"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ukg-build","city":"oskemen","type":"college","cat":"career","title_ru":"Строительный колледж: экскурсия и поступление","title_kk":"Құрылыс колледжі: экскурсия және түсу","org":"Усть-Каменогорский колледж строительства","address":"ул. Ворошилова, 79","tags":["tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Строительство и архитектурные специальности. Спроси про экскурсию и поступление.","desc_kk":"Құрылыс және сәулет мамандықтары. Экскурсия мен түсу туралы сұра.","contact":{"phone":"77232752942"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"sem-med","city":"semey","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Высший медицинский колледж им. Д. Калматаева","address":"ул. Мухамедханова, 38","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"wa":"77028638385","phone":"77028638385"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"sem-poly","city":"semey","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Политехнический колледж","address":"ул. Декоративная, 26","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"wa":"77072012556","phone":"77072012556"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"sem-ped","city":"semey","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Педагогический колледж им. М. О. Ауэзова","address":"ул. Валиханова, 150","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"wa":"77011071000","phone":"77011071000"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ptr-med","city":"petropavl","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Северо-Казахстанский высший медицинский колледж","address":"","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77152508560"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ptr-tech","city":"petropavl","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Колледж машиностроения и транспорта им. Б. Ашимова","address":"ул. Медведева, 1А","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77152374598"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ptr-ped","city":"petropavl","type":"college","cat":"career","title_ru":"Педколледж: экскурсия и поступление","title_kk":"Педколледж: экскурсия және түсу","org":"Северо-Казахстанский профессионально-педагогический колледж","address":"ул. Студенческая, 1","tags":["edu","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай про профессию учителя и воспитателя, день открытых дверей и гранты.","desc_kk":"Мұғалім мамандығы, ашық есік күні және гранттар туралы біл.","contact":{"phone":"77152371922"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"trk-med","city":"turkestan","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Туркестанский высший медицинский колледж","address":"ул. Кожанова, 42","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"trk-tech","city":"turkestan","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Многопрофильный индустриально-технический колледж","address":"ул. Есенберлина, 2а","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"akt-chess","city":"aktobe","type":"club","cat":"sport","title_ru":"Шахматы и тогызкумалак","title_kk":"Шахмат және тоғызқұмалақ","org":"ОСДЮСШ по интеллектуальным видам спорта","address":"пр. Абылхайыр хана, 56б","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Шахматы, шашки и тогызкумалак. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Шахмат, дойбы және тоғызқұмалақ. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{"phone":"77132548690"},"url":"","verified":"","src":"https://www.gov.kz/memleket/entities/aktobe-sport/documents/details/225154"},{"id":"akt-sport2","city":"aktobe","type":"club","cat":"sport","title_ru":"Спортивные секции ОСДЮСШ № 2","title_kk":"№ 2 ОМБЖСМ спорт секциялары","org":"Областная ДЮСШ № 2","address":"ул. Шернияза, 61","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Областная спортивная школа. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Облыстық спорт мектебі. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{"phone":"77132221673"},"url":"","verified":"","src":"https://www.gov.kz/memleket/entities/aktobe-sport/documents/details/225154"},{"id":"ptr-swim","city":"petropavl","type":"club","cat":"sport","title_ru":"Плавание и водное поло","title_kk":"Жүзу және су добы","org":"ДЮСШ «Дельфин»","address":"ул. Жамбыла, 175","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Плавание и водное поло. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Жүзу және су добы. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{"phone":"77152314245"},"url":"","verified":"","src":"https://www.gov.kz/memleket/entities/sko/press/article/details/1511"},{"id":"ptr-box","city":"petropavl","type":"club","cat":"sport","title_ru":"Бокс и кикбоксинг","title_kk":"Бокс және кикбоксинг","org":"Областная ДЮСШ олимпийского резерва по боксу","address":"ул. Парковая, 141","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Бокс и кикбоксинг. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Бокс және кикбоксинг. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{"phone":"77152362506"},"url":"","verified":"","src":"https://www.gov.kz/memleket/entities/sko/press/article/details/1511"},{"id":"ptr-acro","city":"petropavl","type":"club","cat":"sport","title_ru":"Спортивная акробатика","title_kk":"Спорттық акробатика","org":"ДЮСШ по спортивной акробатике","address":"ул. Чайковского, 2А","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спортивная акробатика. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Спорттық акробатика. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{"phone":"77152314655"},"url":"","verified":"","src":"https://www.gov.kz/memleket/entities/sko/press/article/details/1511"},{"id":"kst-dyussh1","city":"kostanay","type":"club","cat":"sport","title_ru":"Секции ДЮСШ № 1","title_kk":"№ 1 БЖСМ секциялары","org":"ДЮСШ № 1 им. К. Оспанова","address":"пр. Назарбаева, 137а","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Детско-юношеская спортивная школа. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Балалар-жасөспірімдер спорт мектебі. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{},"url":"","verified":"","src":"https://statsnet.co/companies/kz/14060529"},{"id":"ukg-nat","city":"oskemen","type":"club","cat":"sport","title_ru":"Национальные виды спорта","title_kk":"Ұлттық спорт түрлері","org":"ДЮСШ по национальным и неолимпийским видам спорта","address":"ул. Потанина, 25","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Казак курес, асык ату и другие национальные виды. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Қазақ күресі, асық ату және басқа ұлттық түрлер. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{},"url":"","verified":"","src":"https://statsnet.co/companies/kz/23148264"},{"id":"trz-sport7","city":"taraz","type":"club","cat":"sport","title_ru":"Секции ОСДЮСШ № 7","title_kk":"№ 7 ОМБЖСМ секциялары","org":"Областная ДЮСШ № 7","address":"ул. Дурумбетова, 37а","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Областная спортивная школа. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Облыстық спорт мектебі. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{},"url":"","verified":"","src":"https://statsnet.co/companies/kz/9151769"},{"id":"orl-ice","city":"oral","type":"club","cat":"sport","title_ru":"Хоккей, шорт-трек и коньки","title_kk":"Хоккей, шорт-трек және коньки","org":"ДЮСШ по зимним видам спорта (Ледовый дворец)","address":"пр. Абая, 236","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Зимние виды спорта на льду. Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Мұздағы қысқы спорт түрлері. Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{},"url":"","verified":"","src":"https://statsnet.co/companies/kz/8306461"},{"id":"zhz-cdyut","city":"zhezkazgan","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Центр детско-юношеского творчества","address":"ул. С. Сейфуллина, 55","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77102410259"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"zhz-poly","city":"zhezkazgan","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Жезказганский высший политехнический колледж","address":"ул. Байконуров, 19","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77102903514"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"zhz-hum","city":"zhezkazgan","type":"college","cat":"career","title_ru":"Гуманитарный колледж: экскурсия и поступление","title_kk":"Гуманитарлық колледж: экскурсия және түсу","org":"Жезказганский гуманитарный колледж","address":"ул. Гагарина, 74","tags":["edu","lang","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Педагогика, языки, право и социальная работа. Спроси про день открытых дверей и гранты.","desc_kk":"Педагогика, тілдер, құқық және әлеуметтік жұмыс. Ашық есік күні мен гранттар туралы сұра.","contact":{"phone":"77102410761"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"zhz-med","city":"zhezkazgan","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Высший медицинский колледж г. Жезказган","address":"ул. Сейфуллина, 12","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77102778166"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"tmr-alem","city":"temirtau","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Детско-юношеский центр «Әлем»","address":"70 квартал, 10/1","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77213984341"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"tmr-techpark","city":"temirtau","type":"club","cat":"tech","title_ru":"Детский технопарк: техника и робототехника","title_kk":"Балалар технопаркі: техника және робототехника","org":"Школа технического творчества «Детский технопарк»","address":"пр. Мира, 102/4","tags":["tech","it","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Технопарк для школьников: конструирование, моделирование и инженерные проекты. Можно собрать своё устройство и выступить на соревнованиях.","desc_kk":"Оқушыларға арналған технопарк: құрастыру, модельдеу және инженерлік жобалар. Өз құрылғыңды жасап, жарыстарға қатысуға болады.","contact":{"phone":"77213959680"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"tmr-am","city":"temirtau","type":"club","cat":"sport","title_ru":"Секции и кружки центра «АрселорМиттал»","title_kk":"«АрселорМиттал» орталығының секциялары","org":"Детско-юношеский центр АО «АрселорМиттал Темиртау»","address":"пр. Республики, 39/3","tags":["sport","art","tech"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Центр, который поддерживает крупнейший завод города: спортивные секции и творческие кружки для школьников.","desc_kk":"Қаланың ең ірі зауыты қолдайтын орталық: оқушыларға арналған спорт секциялары мен шығармашылық үйірмелер.","contact":{"phone":"77213916480"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"tmr-poly","city":"temirtau","type":"college","cat":"career","title_ru":"Колледж металлургии: экскурсия и поступление","title_kk":"Металлургия колледжі: экскурсия және түсу","org":"Темиртауский высший политехнический колледж","address":"пр. Республики, 26","tags":["tech","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Металлургия, энергетика и механика: профессии для крупных заводов региона. Спроси про практику на предприятии и гранты.","desc_kk":"Металлургия, энергетика және механика: өңірдің ірі зауыттарына арналған мамандықтар. Кәсіпорындағы тәжірибе мен грант туралы сұра.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"tmr-tech","city":"temirtau","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Темиртауский технический колледж","address":"71 квартал, 5","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ekb-samgau","city":"ekibastuz","type":"club","cat":"tech","title_ru":"Кружки центра «Самғау»","title_kk":"«Самғау» орталығының үйірмелері","org":"Центр детского творчества «Самғау»","address":"ул. Машхур Жусупа, 54а","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77788389357","phone":"77788389357"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ekb-kainar","city":"ekibastuz","type":"club","cat":"tech","title_ru":"Досуговый комплекс «Кайнар»","title_kk":"«Қайнар» демалыс кешені","org":"Образовательно-досуговый комплекс «Кайнар»","address":"ул. Абая, 121А","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77712770550","phone":"77712770550"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ekb-art","city":"ekibastuz","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"ул. Ленина, 37А","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"phone":"77187342575"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"ekb-poly","city":"ekibastuz","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Экибастузский политехнический колледж","address":"ул. Естая Беркимбаева, 120","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"phone":"77187740450"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ekb-med","city":"ekibastuz","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Экибастузский медицинский колледж","address":"ул. Ломоносова, 5","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"phone":"77187754462"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"rdn-dvorec","city":"rudny","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дворец развития и творчества детей и молодёжи","address":"","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77772486338","phone":"77143198110"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"rdn-art","city":"rudny","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"ул. 40 лет Октября, 5","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"wa":"77053018433","phone":"77143126301"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"rdn-mining","city":"rudny","type":"college","cat":"career","title_ru":"Горный колледж: экскурсия и поступление","title_kk":"Тау-кен колледжі: экскурсия және түсу","org":"Рудненский горно-технологический колледж","address":"ул. Ленина, 151","tags":["tech","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Горное дело, геология, электромеханика: профессии, которые нужны предприятиям прямо в твоём городе. Спроси про экскурсию и гранты.","desc_kk":"Тау-кен ісі, геология, электромеханика: қалаңдағы кәсіпорындарға қажет мамандықтар. Экскурсия мен грант туралы сұра.","contact":{"wa":"77011864289","phone":"77143150800"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"rdn-build","city":"rudny","type":"college","cat":"career","title_ru":"Строительный колледж: экскурсия и поступление","title_kk":"Құрылыс колледжі: экскурсия және түсу","org":"Рудненский колледж строительства и транспорта","address":"ул. Мира, 117","tags":["tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Строительство, транспорт и архитектурные специальности. Спроси про экскурсию и поступление.","desc_kk":"Құрылыс, көлік және сәулет мамандықтары. Экскурсия мен түсу туралы сұра.","contact":{"wa":"77073637494","phone":"77143139136"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"zhn-dts","city":"zhanaozen","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дом творчества школьников","address":"мкр. Өркен, ул. К. Сатбаева, 1а","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77293448389"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"zhn-med","city":"zhanaozen","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Мангистауский высший медицинский колледж","address":"мкр. Шугыла, 21Б","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"wa":"77072467474","phone":"77293432646"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"zhn-poly","city":"zhanaozen","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Мангистауский индустриально-технический колледж им. О. Турмаганбетулы","address":"мкр. Коктем","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"wa":"77782028080"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"zhn-service","city":"zhanaozen","type":"college","cat":"career","title_ru":"Колледж сервиса: экскурсия и поступление","title_kk":"Сервис колледжі: экскурсия және түсу","org":"Жанаозенский колледж сервиса и новых технологий","address":"","tags":["biz","tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Ресторанное дело, туризм, IT-сервис и новые технологии. Профессии, с которыми можно открыть своё дело.","desc_kk":"Мейрамхана ісі, туризм, IT-сервис және жаңа технологиялар. Өз ісіңді ашуға болатын мамандықтар.","contact":{"wa":"77029972510","phone":"77293441629"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"blh-dsh","city":"balkhash","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дворец школьников","address":"ул. Агыбай батыра, 32","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77103641181"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"blh-build","city":"balkhash","type":"college","cat":"career","title_ru":"Строительный колледж: экскурсия и поступление","title_kk":"Құрылыс колледжі: экскурсия және түсу","org":"Карагандинский техника-строительный колледж (Балхаш)","address":"ул. Караменде би, 17","tags":["tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Строительство, транспорт и архитектурные специальности. Спроси про экскурсию и поступление.","desc_kk":"Құрылыс, көлік және сәулет мамандықтары. Экскурсия мен түсу туралы сұра.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"blh-service","city":"balkhash","type":"college","cat":"career","title_ru":"Колледж сервиса: экскурсия и поступление","title_kk":"Сервис колледжі: экскурсия және түсу","org":"Карагандинский колледж питания и сервиса (Балхаш)","address":"ул. Мира, 7","tags":["biz","tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Ресторанное дело, туризм, IT-сервис и новые технологии. Профессии, с которыми можно открыть своё дело.","desc_kk":"Мейрамхана ісі, туризм, IT-сервис және жаңа технологиялар. Өз ісіңді ашуға болатын мамандықтар.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"stp-cdyut","city":"stepnogorsk","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Центр детско-юношеского творчества","address":"","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77712823423","phone":"77164553200"},"url":"https://stepnogorsk-cdyt.edu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"stp-batyr","city":"stepnogorsk","type":"club","cat":"sport","title_ru":"Спортивные секции ДЮСШ «Батыр»","title_kk":"«Батыр» БЖСМ спорт секциялары","org":"Детско-юношеская спортивная школа «Батыр»","address":"","tags":["sport"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Государственная спортивная школа с тренерами и соревнованиями. В секции набирают по возрасту, иногда через отбор и нормативы.","desc_kk":"Жаттықтырушылары мен жарыстары бар мемлекеттік спорт мектебі. Секцияларға жасына қарай, кейде іріктеу мен нормативтер арқылы алады.","contact":{"wa":"77023784428","phone":"77164560807"},"url":"http://duk-2006.edu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"stp-mupk","city":"stepnogorsk","type":"practice","cat":"career","title_ru":"Попробовать рабочую профессию в МУПК","title_kk":"МОӨК-те жұмысшы мамандығын байқау","org":"Межшкольный учебно-производственный комбинат","address":"","tags":["tech","biz","uni"],"grades":[9,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Здесь старшеклассники осваивают рабочие профессии на практике: мастерские, оборудование, настоящие задачи. Хороший способ понять, нравится ли профессия, до поступления.","desc_kk":"Мұнда жоғары сынып оқушылары жұмысшы мамандықтарын тәжірибеде меңгереді: шеберханалар, жабдық, нақты тапсырмалар. Түсер алдында мамандық ұнай ма, түсінуге жақсы мүмкіндік.","contact":{"phone":"77164574728"},"url":"https://mupk.edu.kz","verified":"","src":"https://www.gov.kz/article/717"},{"id":"stp-art","city":"stepnogorsk","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"мкр. 6, 43","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"phone":"77164558300"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"stp-college","city":"stepnogorsk","type":"college","cat":"career","title_ru":"Колледж: экскурсия и поступление","title_kk":"Колледж: экскурсия және түсу","org":"Высший колледж г. Степногорск","address":"мкр. 4, 130/1","tags":["tech","biz","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай, какие специальности есть после 9 и 11 класса, сколько мест по гранту и когда день открытых дверей.","desc_kk":"9 және 11 сыныптан кейін қандай мамандықтар бар, грант орны қанша және ашық есік күні қашан екенін біл.","contact":{"phone":"77164575561"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"stp-maksat","city":"stepnogorsk","type":"college","cat":"career","title_ru":"Колледж: экскурсия и поступление","title_kk":"Колледж: экскурсия және түсу","org":"Колледж «Максат»","address":"мкр. 4, 50","tags":["tech","biz","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай, какие специальности есть после 9 и 11 класса, сколько мест по гранту и когда день открытых дверей.","desc_kk":"9 және 11 сыныптан кейін қандай мамандықтар бар, грант орны қанша және ашық есік күні қашан екенін біл.","contact":{"phone":"77164573003"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"rdr-dsh","city":"ridder","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дом школьников","address":"ул. Семипалатинская, 10","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77233645868"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"rdr-art","city":"ridder","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"пр. Независимости, 10","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"wa":"77051578333","phone":"77233644344"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"rdr-college","city":"ridder","type":"college","cat":"career","title_ru":"Колледж: экскурсия и поступление","title_kk":"Колледж: экскурсия және түсу","org":"Риддерский колледж","address":"ул. Островского, 65","tags":["tech","biz","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай, какие специальности есть после 9 и 11 класса, сколько мест по гранту и когда день открытых дверей.","desc_kk":"9 және 11 сыныптан кейін қандай мамандықтар бар, грант орны қанша және ашық есік күні қашан екенін біл.","contact":{"wa":"77057628065","phone":"77233656815"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"rdr-olymp","city":"ridder","type":"college","cat":"sport","title_ru":"Колледж олимпийского резерва: поступление","title_kk":"Олимпиадалық резерв колледжі: түсу","org":"Республиканский специализированный колледж олимпийского резерва","address":"","tags":["sport","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Учёба и профессиональные тренировки в одном месте. Узнай, по каким видам спорта идёт набор и какие нормативы нужно сдать.","desc_kk":"Оқу мен кәсіби жаттығу бір жерде. Қай спорт түрлері бойынша қабылдау бар және қандай нормативтер керегін біл.","contact":{"wa":"77773385897","phone":"77233630346"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"knt-tour","city":"kentau","type":"club","cat":"nature","title_ru":"Туризм и походы","title_kk":"Туризм және жорықтар","org":"Станция юных туристов","address":"ул. Жамбыла, 27","tags":["sport","agro","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Походы, ориентирование, краеведение и экология. Хороший способ узнать свой край, научиться выживать на природе и найти друзей.","desc_kk":"Жорықтар, бағдарлау, өлкетану және экология. Өз өлкеңді танып, табиғатта өмір сүруді үйреніп, дос табуға жақсы мүмкіндік.","contact":{"wa":"77754445404","phone":"77253630640"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"knt-art","city":"kentau","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Кентауская детская художественная школа","address":"ул. Жамбыла, 27","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"wa":"77715945168"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"knt-college","city":"kentau","type":"college","cat":"career","title_ru":"Колледж: экскурсия и поступление","title_kk":"Колледж: экскурсия және түсу","org":"Колледж №7","address":"ул. С. Ерубаева, 15","tags":["tech","biz","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай, какие специальности есть после 9 и 11 класса, сколько мест по гранту и когда день открытых дверей.","desc_kk":"9 және 11 сыныптан кейін қандай мамандықтар бар, грант орны қанша және ашық есік күні қашан екенін біл.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"aks-eco","city":"aksu","type":"club","cat":"tech","title_ru":"Эко-техноцентр: техника и экология","title_kk":"Эко-техноорталық: техника және экология","org":"Детский эко-техноцентр «Аксу»","address":"ул. Чкалова, 35","tags":["tech","science","agro"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Центр, где соединили технику и природу: технические кружки, опыты и экологические проекты.","desc_kk":"Техника мен табиғатты біріктірген орталық: техникалық үйірмелер, тәжірибелер және экологиялық жобалар.","contact":{"phone":"77183765604"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"aks-ddt","city":"aksu","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дом детского творчества","address":"ул. Астана, 37","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"aks-metal","city":"aksu","type":"college","cat":"career","title_ru":"Колледж металлургии: экскурсия и поступление","title_kk":"Металлургия колледжі: экскурсия және түсу","org":"Аксуский колледж чёрной металлургии","address":"ул. Ауэзова, 6","tags":["tech","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Металлургия, энергетика и механика: профессии для крупных заводов региона. Спроси про практику на предприятии и гранты.","desc_kk":"Металлургия, энергетика және механика: өңірдің ірі зауыттарына арналған мамандықтар. Кәсіпорындағы тәжірибе мен грант туралы сұра.","contact":{"phone":"77183765765"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"aks-multi","city":"aksu","type":"college","cat":"career","title_ru":"Колледж: экскурсия и поступление","title_kk":"Колледж: экскурсия және түсу","org":"Аксуский высший многопрофильный колледж им. Жаяу Мусы","address":"ул. Астаны, 1","tags":["tech","biz","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай, какие специальности есть после 9 и 11 класса, сколько мест по гранту и когда день открытых дверей.","desc_kk":"9 және 11 сыныптан кейін қандай мамандықтар бар, грант орны қанша және ашық есік күні қашан екенін біл.","contact":{"phone":"77183755725"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"stv-dsh","city":"satpayev","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дворец школьников","address":"ул. Абая Кунанбаева, 66А","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77106335678"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"stv-ind","city":"satpayev","type":"college","cat":"career","title_ru":"Горный колледж: экскурсия и поступление","title_kk":"Тау-кен колледжі: экскурсия және түсу","org":"Сатпаевский индустриальный колледж","address":"ул. Кусайынова, 23А","tags":["tech","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Горное дело, геология, электромеханика: профессии, которые нужны предприятиям прямо в твоём городе. Спроси про экскурсию и гранты.","desc_kk":"Тау-кен ісі, геология, электромеханика: қалаңдағы кәсіпорындарға қажет мамандықтар. Экскурсия мен грант туралы сұра.","contact":{"phone":"77106335270"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"stv-kazakhmys","city":"satpayev","type":"college","cat":"career","title_ru":"Горный колледж: экскурсия и поступление","title_kk":"Тау-кен колледжі: экскурсия және түсу","org":"Технологический колледж корпорации «Казахмыс»","address":"ул. Абая, 1","tags":["tech","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Горное дело, геология, электромеханика: профессии, которые нужны предприятиям прямо в твоём городе. Спроси про экскурсию и гранты.","desc_kk":"Тау-кен ісі, геология, электромеханика: қалаңдағы кәсіпорындарға қажет мамандықтар. Экскурсия мен грант туралы сұра.","contact":{"phone":"77106323160"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"shk-dsh","city":"shakhtinsk","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Дворец школьников","address":"пр. Абая, 52","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"phone":"77215665403"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"shk-art","city":"shakhtinsk","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа им. А. Исмаилова","address":"ул. Казахстанская, 119","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"phone":"77215623597"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"shk-arts","city":"shakhtinsk","type":"college","cat":"career","title_ru":"Колледж искусств: прослушивание и поступление","title_kk":"Өнер колледжі: тыңдалым және түсу","org":"Карагандинский колледж искусств им. Таттимбета","address":"ул. Абая, 9","tags":["art","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Музыка, хореография, театр и изобразительное искусство. Спроси, когда творческие экзамены и как к ним подготовиться.","desc_kk":"Музыка, хореография, театр және бейнелеу өнері. Шығармашылық емтихан қашан және оған қалай дайындалу керегін сұра.","contact":{},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"lsk-cdyut","city":"lisakovsk","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Центр детского и юношеского творчества","address":"","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77051592762","phone":"77143332732"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"lsk-art","city":"lisakovsk","type":"club","cat":"art","title_ru":"Рисунок, живопись и дизайн","title_kk":"Сурет, кескіндеме және дизайн","org":"Детская художественная школа","address":"2 мкр., 8","tags":["art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Рисунок, живопись, композиция и дизайн. Хороший старт для архитектуры, дизайна и иллюстрации.","desc_kk":"Сурет, кескіндеме, композиция және дизайн. Сәулет, дизайн және иллюстрацияға жақсы бастама.","contact":{"wa":"77779000330","phone":"77143333541"},"url":"","verified":"","src":"https://www.gov.kz/article/716"},{"id":"lsk-tech","city":"lisakovsk","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Лисаковский технический колледж","address":"6 мкр., 56","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"wa":"77479830584","phone":"77143332801"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ark-cdo","city":"arkalyk","type":"club","cat":"tech","title_ru":"Кружки и студии","title_kk":"Үйірмелер мен студиялар","org":"Центр дополнительного образования","address":"","tags":["it","tech","art","sport","science"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Городской центр дополнительного образования: кружки по технике, науке, творчеству и спорту. Многие занятия бесплатные. Спроси, есть ли места для твоего класса прямо сейчас.","desc_kk":"Қалалық қосымша білім беру орталығы: техника, ғылым, шығармашылық және спорт үйірмелері. Көп сабақ тегін. Сыныбыңа қазір орын бар ма, сұра.","contact":{"wa":"77755324587","phone":"77143072024"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ark-zhasulan","city":"arkalyk","type":"club","cat":"sport","title_ru":"Детско-юношеский центр «Жас Ұлан»","title_kk":"«Жас Ұлан» балалар-жасөспірімдер орталығы","org":"Детско-юношеский центр «Жас Ұлан»","address":"","tags":["sport","civic","art"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Центр для подростков: спорт, волонтёрство и творческие проекты вместе с ровесниками.","desc_kk":"Жасөспірімдерге арналған орталық: құрдастармен спорт, еріктілік және шығармашылық жобалар.","contact":{"wa":"77052356114","phone":"77143070943"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"ark-poly","city":"arkalyk","type":"college","cat":"career","title_ru":"Политехколледж: экскурсия и поступление","title_kk":"Политехколледж: экскурсия және түсу","org":"Аркалыкский политехнический колледж","address":"пр. Абая, 112","tags":["tech","it","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Посмотри мастерские и лаборатории, спроси про специальности и поступление после 9 или 11 класса.","desc_kk":"Шеберханалар мен зертханаларды көр, мамандықтар мен түсу туралы сұра.","contact":{"wa":"77759674448","phone":"77143076177"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ark-med","city":"arkalyk","type":"college","cat":"career","title_ru":"Медколледж: экскурсия и поступление","title_kk":"Медколледж: экскурсия және түсу","org":"Аркалыкский медицинский колледж","address":"пр. Абая, 25","tags":["med","science","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Спроси про день открытых дверей и экскурсию. Узнай, как поступить после 9 или 11 класса и какие есть гранты.","desc_kk":"Ашық есік күні мен экскурсия туралы сұра. 9 немесе 11 сыныптан кейін қалай түсуге болатынын біл.","contact":{"wa":"77780190001","phone":"77143072302"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"ark-hum","city":"arkalyk","type":"college","cat":"career","title_ru":"Гуманитарный колледж: экскурсия и поступление","title_kk":"Гуманитарлық колледж: экскурсия және түсу","org":"Торгайский гуманитарный колледж им. Н. Кулжановой","address":"пр. Абая, 23","tags":["edu","lang","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Педагогика, языки, право и социальная работа. Спроси про день открытых дверей и гранты.","desc_kk":"Педагогика, тілдер, құқық және әлеуметтік жұмыс. Ашық есік күні мен гранттар туралы сұра.","contact":{"wa":"77759675888","phone":"77143071462"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"alt-yunnat","city":"altai","type":"club","cat":"nature","title_ru":"Станция юных натуралистов","title_kk":"Жас натуралистер станциясы","org":"Станция юных натуралистов","address":"ул. Спортивная, 82","tags":["science","agro","med"],"grades":[7,12],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Биология и экология на практике: опыты, уход за растениями и животными, походы и исследовательские проекты для конкурсов.","desc_kk":"Биология мен экология тәжірибеде: тәжірибелер, өсімдіктер мен жануарларды күту, жорықтар және байқауларға зерттеу жобалары.","contact":{"phone":"77233561648"},"url":"","verified":"","src":"https://www.gov.kz/article/717"},{"id":"alt-college","city":"altai","type":"college","cat":"career","title_ru":"Колледж: экскурсия и поступление","title_kk":"Колледж: экскурсия және түсу","org":"Алтайский высший колледж","address":"ул. Курчатова, 10","tags":["tech","biz","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Узнай, какие специальности есть после 9 и 11 класса, сколько мест по гранту и когда день открытых дверей.","desc_kk":"9 және 11 сыныптан кейін қандай мамандықтар бар, грант орны қанша және ашық есік күні қашан екенін біл.","contact":{"phone":"77233571002"},"url":"","verified":"","src":"https://www.gov.kz/article/707"},{"id":"alt-agro","city":"altai","type":"college","cat":"career","title_ru":"Аграрный колледж: экскурсия и поступление","title_kk":"Аграрлық колледж: экскурсия және түсу","org":"Аграрно-технический колледж","address":"ул. Пролетарская, 82","tags":["agro","tech","uni"],"grades":[8,11],"when":null,"hours":[],"free":null,"price":null,"desc_ru":"Агрономия, ветеринария, техника. Спроси про экскурсию и поступление.","desc_kk":"Агрономия, ветеринария, техника. Экскурсия мен түсу туралы сұра.","contact":{"phone":"77233579139"},"url":"","verified":"","src":"https://www.gov.kz/article/707"}]};
return { default: defaultExport };
})();

modules['js/catalog.js'] = (() => {
const data = modules['data/data.js'].default;
const { state } = modules['js/state.js'];

const cities = data.cities;
const items = data.items;

const findCity = (id = state.city) => cities.find((c) => c.id === id);
const cityName = (id = state.city) => findCity(id)?.[state.lang] ?? '';
const itemsInCity = (id) => items.filter((item) => item.city === id);
const findItem = (id) => items.find((item) => item.id === id);

const localized = (obj, field) => obj[`${field}_${state.lang}`] || obj[`${field}_ru`] || '';

const normalize = (text) => String(text ?? '').toLowerCase().replaceAll('ё', 'е').replaceAll('\u00a0', ' ');
return { cities, items, findCity, cityName, itemsInCity, findItem, localized, normalize };
})();

modules['js/icon-paths.js'] = (() => {
const ICONS = {
 "code": "<path d=\"m16 18 6-6-6-6\" /><path d=\"m8 6-6 6 6 6\" />",
 "pulse": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" /><path d=\"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />",
 "gear": "<path d=\"M11 10.27 7 3.34\" /><path d=\"m11 13.73-4 6.93\" /><path d=\"M12 22v-2\" /><path d=\"M12 2v2\" /><path d=\"M14 12h8\" /><path d=\"m17 20.66-1-1.73\" /><path d=\"m17 3.34-1 1.73\" /><path d=\"M2 12h2\" /><path d=\"m20.66 17-1.73-1\" /><path d=\"m20.66 7-1.73 1\" /><path d=\"m3.34 17 1.73-1\" /><path d=\"m3.34 7 1.73 1\" /><circle cx=\"12\" cy=\"12\" r=\"2\" /><circle cx=\"12\" cy=\"12\" r=\"8\" />",
 "heart": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />",
 "chat": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />",
 "atom": "<circle cx=\"12\" cy=\"12\" r=\"1\" /><path d=\"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5\" /><path d=\"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5\" />",
 "leaf": "<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\" /><path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\" />",
 "brush": "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\" /><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />",
 "ball": "<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\" /><path d=\"m2.5 21.5 1.4-1.4\" /><path d=\"m20.1 3.9 1.4-1.4\" /><path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\" /><path d=\"m9.6 14.4 4.8-4.8\" />",
 "hands": "<path d=\"M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\" /><path d=\"m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95\" /><path d=\"m2 15 6 6\" /><path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91\" />",
 "chart": "<path d=\"M13 17V9\" /><path d=\"M18 17V5\" /><path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M8 17v-3\" />",
 "target": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><circle cx=\"12\" cy=\"12\" r=\"6\" /><circle cx=\"12\" cy=\"12\" r=\"2\" />",
 "spark": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /><path d=\"M20 2v4\" /><path d=\"M22 4h-4\" /><circle cx=\"4\" cy=\"20\" r=\"2\" />",
 "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />",
 "home": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />",
 "plane": "<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\" />",
 "search": "<path d=\"m21 21-4.34-4.34\" /><circle cx=\"11\" cy=\"11\" r=\"8\" />",
 "back": "<path d=\"m12 19-7-7 7-7\" /><path d=\"M19 12H5\" />",
 "check": "<path d=\"M20 6 9 17l-5-5\" />",
 "close": "<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />",
 "cap": "<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" /><path d=\"M22 10v6\" /><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />",
 "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /><path d=\"M2 12h20\" />",
 "share": "<circle cx=\"18\" cy=\"5\" r=\"3\" /><circle cx=\"6\" cy=\"12\" r=\"3\" /><circle cx=\"18\" cy=\"19\" r=\"3\" /><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\" /><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\" />",
 "user": "<circle cx=\"12\" cy=\"8\" r=\"5\" /><path d=\"M20 21a8 8 0 0 0-16 0\" />",
 "trash": "<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />",
 "info": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 16v-4\" /><path d=\"M12 8h.01\" />",
 "chevron": "<path d=\"m9 18 6-6-6-6\" />",
 "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"m9 12 2 2 4-4\" />",
 "lang": "<path d=\"m5 8 6 6\" /><path d=\"m4 14 6-6 2-3\" /><path d=\"M2 5h12\" /><path d=\"M7 2h1\" /><path d=\"m22 22-5-10-5 10\" /><path d=\"M14 18h6\" />",
 "arrow": "<path d=\"M5 12h14\" /><path d=\"m12 5 7 7-7 7\" />",
 "coin": "<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\" /><path d=\"M15 6h1v4\" /><path d=\"m6.134 14.768.866-.5 2 3.464\" /><circle cx=\"16\" cy=\"8\" r=\"6\" />",
 "plus": "<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />",
 "history": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" /><path d=\"M12 7v5l4 2\" />",
 "star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\" />",
 "trophy": "<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\" /><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\" /><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\" /><path d=\"M4 22h16\" /><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\" /><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\" />",
 "chip": "<path d=\"M12 20v2\" /><path d=\"M12 2v2\" /><path d=\"M17 20v2\" /><path d=\"M17 2v2\" /><path d=\"M2 12h2\" /><path d=\"M2 17h2\" /><path d=\"M2 7h2\" /><path d=\"M20 12h2\" /><path d=\"M20 17h2\" /><path d=\"M20 7h2\" /><path d=\"M7 20v2\" /><path d=\"M7 2v2\" /><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\" /><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\" />",
 "grid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" />",
 "layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />",
 "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />",
 "send": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /><path d=\"M20.7 3.3 9.34 14.66\" />",
 "users": "<path d=\"M18 21a8 8 0 0 0-16 0\" /><circle cx=\"10\" cy=\"8\" r=\"5\" /><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\" />",
 "party": "<path d=\"M10 2.015a3 3 0 0 1 .836 3.216\" /><path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\" /><path d=\"M15 2h.01\" /><path d=\"M21 16h.01\" /><path d=\"M22 11.764a3 3 0 0 0-4.246.247\" /><path d=\"M22 7h.01\" /><path d=\"M3.828 15.828 8.13 20.13\" /><path d=\"m5.46 11.462 7.001 7\" /><path d=\"M6 3h.01\" /><path d=\"M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z\" />",
 "xcircle": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m15 9-6 6\" /><path d=\"m9 9 6 6\" />",
 "bell": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />",
 "wallet": "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />",
 "loop": "<path d=\"m17 2 4 4-4 4\" /><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\" /><path d=\"m7 22-4-4 4-4\" /><path d=\"M21 13v1a4 4 0 0 1-4 4H3\" />",
 "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\" /><path d=\"M12 2v2\" /><path d=\"M12 20v2\" /><path d=\"m4.93 4.93 1.41 1.41\" /><path d=\"m17.66 17.66 1.41 1.41\" /><path d=\"M2 12h2\" /><path d=\"M20 12h2\" /><path d=\"m6.34 17.66-1.41 1.41\" /><path d=\"m19.07 4.93-1.41 1.41\" />",
 "filter": "<path d=\"M10 5H3\" /><path d=\"M12 19H3\" /><path d=\"M14 3v4\" /><path d=\"M16 17v4\" /><path d=\"M21 12h-9\" /><path d=\"M21 19h-5\" /><path d=\"M21 5h-7\" /><path d=\"M8 10v4\" /><path d=\"M8 12H3\" />",
 "phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />",
 "pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /><circle cx=\"12\" cy=\"10\" r=\"3\" />",
 "steps": "<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" /><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" /><path d=\"M16 17h4\" /><path d=\"M4 13h4\" />",
 "calendar": "<path d=\"M8 2v3\" /><path d=\"M16 2v3\" /><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /><path d=\"M3 9h18\" /><path d=\"M8 13h.01\" /><path d=\"M12 13h.01\" /><path d=\"M16 13h.01\" /><path d=\"M8 17h.01\" /><path d=\"M12 17h.01\" /><path d=\"M16 17h.01\" />",
 "building": "<path d=\"M10 12h4\" /><path d=\"M10 8h4\" /><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />",
 "map": "<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /><path d=\"M15 5.764v15\" /><path d=\"M9 3.236v15\" />",
 "school": "<path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /><path d=\"M18 4.933V21\" /><path d=\"m4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6\" /><path d=\"m6 11-3.52 2.147a1 1 0 0 0-.48.854V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a1 1 0 0 0-.48-.853L18 11\" /><path d=\"M6 4.933V21\" /><circle cx=\"12\" cy=\"9\" r=\"2\" />",
 "mountain": "<path d=\"m4.557 12.585 3.161 3.1a1 1 0 0 0 1.475-.082l1.835-2.248a1 1 0 0 1 1.49-.068l1.407 1.438a1 1 0 0 0 1.347.076l3.821-3.114\" /><path d=\"M9.895 2.553a1 1 0 0 0-1.777-.021l-.06.135-6 17A1 1 0 0 0 3.001 21h18a1 1 0 0 0 .941-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z\" />",
 "flame": "<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />",
 "navigation": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" />",
 "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />",
 "compass": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" />"
};

const BRANDS = {
 "whatsapp": "<path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/>",
 "telegram": "<path d=\"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z\"/>",
 "instagram": "<path d=\"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077\"/>",
 "googlemaps": "<path d=\"M19.527 4.799c1.212 2.608.937 5.678-.405 8.173-1.101 2.047-2.744 3.74-4.098 5.614-.619.858-1.244 1.75-1.669 2.727-.141.325-.263.658-.383.992-.121.333-.224.673-.34 1.008-.109.314-.236.684-.627.687h-.007c-.466-.001-.579-.53-.695-.887-.284-.874-.581-1.713-1.019-2.525-.51-.944-1.145-1.817-1.79-2.671L19.527 4.799zM8.545 7.705l-3.959 4.707c.724 1.54 1.821 2.863 2.871 4.18.247.31.494.622.737.936l4.984-5.925-.029.01c-1.741.601-3.691-.291-4.392-1.987a3.377 3.377 0 0 1-.209-.716c-.063-.437-.077-.761-.004-1.198l.001-.007zM5.492 3.149l-.003.004c-1.947 2.466-2.281 5.88-1.117 8.77l4.785-5.689-.058-.05-3.607-3.035zM14.661.436l-3.838 4.563a.295.295 0 0 1 .027-.01c1.6-.551 3.403.15 4.22 1.626.176.319.323.683.377 1.045.068.446.085.773.012 1.22l-.003.016 3.836-4.561A8.382 8.382 0 0 0 14.67.439l-.009-.003zM9.466 5.868L14.162.285l-.047-.012A8.31 8.31 0 0 0 11.986 0a8.439 8.439 0 0 0-6.169 2.766l-.016.018 3.665 3.084z\"/>"
};
return { ICONS, BRANDS };
})();

modules['js/icons.js'] = (() => {
const { ICONS, BRANDS } = modules['js/icon-paths.js'];

const BRAND_NAMES = { wa: 'whatsapp', tg: 'telegram', instagram: 'instagram', maps: 'googlemaps' };

function icon(name, attrs = '') {
  if (BRAND_NAMES[name]) {
    return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" ${attrs}>${BRANDS[BRAND_NAMES[name]] ?? ''}</svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${attrs}>${ICONS[name] ?? ''}</svg>`;
}

const emoji = (name, className = 'emo') =>
  `<img class="${className}" src="assets/emoji/${name}.webp" width="320" height="320" alt="" loading="lazy" decoding="async">`;

const logoMark = () => `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="10" fill="#6C3CFF"/>
    <path d="M8 23h5.5v-5.5H19V12h5.5" fill="none" stroke="#FFD23F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
return { icon, emoji, logoMark };
})();

modules['js/metrics.js'] = (() => {
const KEY = 'qadam:metrics';
const EVENTS = { quiz_complete: 'quiz', contact_click: 'contact', step_done: 'done' };

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? { sessions: [] };
  } catch {
    return { sessions: [] };
  }
}

const data = load();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
  }
}

const newSession = () => ({ quiz: false, contact: false, done: false, day: new Date().toISOString().slice(0, 10) });

function currentSession() {
  if (!data.sessions.length) data.sessions.push(newSession());
  return data.sessions[data.sessions.length - 1];
}

function track(event) {
  const field = EVENTS[event];
  if (!field) return;
  currentSession()[field] = true;
  persist();
}

function startNextParticipant() {
  if (data.sessions.length && !currentSession().quiz) data.sessions.pop();
  data.sessions.push(newSession());
  persist();
}

function summary() {
  const finished = data.sessions.filter((s) => s.quiz);
  const acted = finished.filter((s) => s.contact || s.done);
  return {
    quiz: finished.length,
    contact: finished.filter((s) => s.contact).length,
    done: finished.filter((s) => s.done).length,
    conversion: finished.length ? Math.round((acted.length / finished.length) * 100) : 0,
  };
}

function report() {
  const { quiz, contact, done, conversion } = summary();
  const rows = data.sessions
    .filter((s) => s.quiz)
    .map((s, i) => `${i + 1}. ${s.day}: анкета да, написал/позвонил ${s.contact ? 'да' : 'нет'}, сходил ${s.done ? 'да' : 'нет'}`);
  return [
    'Qadam — счётчик для тестов',
    `Прошли 5 вопросов: ${quiz}`,
    `Написали или позвонили: ${contact}`,
    `Отметили «Сходил(а)»: ${done}`,
    `Конверсия в действие: ${conversion}%`,
    '',
    ...rows,
  ].join('\n');
}
return { track, startNextParticipant, summary, report };
})();

modules['js/utils.js'] = (() => {
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

function plural(n, [one, few, many]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function formatPhone(digits = '') {
  if (digits.length !== 11) return digits;
  const isCityNumber = /^7(71|72)/.test(digits);
  if (isCityNumber) {
    return `+7 (${digits.slice(1, 5)}) ${digits.slice(5, 7)}-${digits.slice(7, 9)}-${digits.slice(9)}`;
  }
  return `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
}

const isMobile = (digits = '') => /^77[04567]\d{8}$/.test(digits);

const whatsappLink = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
const mapLink = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const hostOf = (url) => url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
return { esc, plural, formatPhone, isMobile, whatsappLink, mapLink, hostOf };
})();

modules['js/views/common.js'] = (() => {
const { state, findStep } = modules['js/state.js'];
const { t, isKazakh, CATEGORIES } = modules['js/i18n.js'];
const { findCity, cityName, localized } = modules['js/catalog.js'];
const { icon, emoji, logoMark } = modules['js/icons.js'];
const { esc, whatsappLink, isMobile } = modules['js/utils.js'];

const user = () => ({
  grade: state.grade,
  interests: state.interests,
  time: state.time,
  goal: state.goal,
  plan: state.plan,
});

const TITLE_EMOJI = [
  [/робот/i, 'robot'],
  [/программ|компьютер|IT-|IT |веб|кибер|цифров|информати/i, 'laptop'],
  [/журнал|медиа|блог|видео|фото|кино/i, 'megaphone'],
  [/медицин|медколледж|фармац|сестрин/i, 'stethoscope'],
  [/лётчик|летчик|авиа/i, 'airplane'],
  [/косм|ракет|астроном/i, 'rocket'],
  [/музык|вокал|гитар|домбр|оркестр|хор|искусств|хореограф|танц/i, 'guitar'],
  [/рисов|художеств|изобраз|дизайн|декоратив|ремесл|рукодел|творч/i, 'palette'],
  [/футбол/i, 'soccer'],
  [/баскетбол|волейбол/i, 'basketball'],
  [/шахмат|тогыз/i, 'bulb'],
  [/плаван|бокс|борьб|дзюдо|самбо|тхэквондо|спорт|олимпийск|ДЮСШ|секци|хоккей|коньк/i, 'medal'],
  [/эколог|юннат|натурал|аграр|сельск|агро|лесн/i, 'seedling'],
  [/турист|туризм|краевед|поход/i, 'camping'],
  [/олимпиад|конкурс/i, 'trophy'],
  [/биолог/i, 'microscope'],
  [/физик|хими|наук|научн|исследов/i, 'testtube'],
  [/язык|англ/i, 'speech'],
  [/бизнес|экономик|финанс|бухгалт|предприним|професси/i, 'briefcase'],
  [/педагог|гуманитар|вожат/i, 'books'],
  [/нефт|газ|энерг|горн|металл|машин|техни|строит|транспорт|сварщ|электр/i, 'gear'],
  [/колледж|училищ|университет/i, 'gradcap'],
  [/дворц|дворец|кружки|центр/i, 'school'],
];

const categoryOf = (item) => (CATEGORIES[item.cat] ? item.cat : 'tech');
function categoryEmoji(item) {
  const rule = TITLE_EMOJI.find(([pattern]) => pattern.test(item.title_ru));
  return rule ? rule[1] : CATEGORIES[categoryOf(item)][2];
}
const categoryIcon = (item) => CATEGORIES[categoryOf(item)][3];
const colorClass = (item) => `c-${categoryOf(item)}`;

function kindOf(item) {
  if (item.type === 'college') return 'college';
  if (item.type === 'event') return 'event';
  if (item.cat === 'sport') return 'sport';
  return 'club';
}

const quoted = (text) => (text.includes('«') ? text : `«${text}»`);

function messageFor(item) {
  const city = findCity(item.city);
  return t(`messageText.${kindOf(item)}`, {
    g: state.grade,
    c: isKazakh() ? city.kk : city.from_ru,
    t: quoted(localized(item, 'title')),
  });
}

const whatsappNumber = (item) => item.contact.wa || (isMobile(item.contact.phone) ? item.contact.phone : '');

function verifiedText(item) {
  if (!item.verified) return '';
  const [year, month] = item.verified.split('-').map(Number);
  return t('verified', { d: `${t('months')[month - 1]} ${year}` });
}

function hoursText(item) {
  const days = t('days');
  if (item.hours?.length) {
    return item.hours.map(([first, last, from, to]) => {
      const range = first === last ? days[first - 1] : `${days[first - 1]}–${days[last - 1]}`;
      return `${range} ${from}–${to}`;
    }).join(', ');
  }
  return item.when ? t(`timeShort.${item.when}`) : '';
}

function priceText(item) {
  if (item.free === true) return t('free');
  if (item.price) return t('pricePerMonth', { n: item.price.toLocaleString('ru-RU') });
  if (item.free === false) return t('paid');
  return '';
}

function plate(cityId = state.city, size = '') {
  const code = findCity(cityId)?.plate ?? '';
  return `<span class="plate ${size}" aria-label="Регион ${code}"><i></i><b>${code}</b></span>`;
}

function cityPhoto(cityId = state.city, className = 'photo') {
  const photo = findCity(cityId)?.photo;
  return photo ? `<img class="${className}" src="${photo.src}" alt="" loading="lazy" decoding="async">` : '';
}

function photoCredit(cityId = state.city) {
  const photo = findCity(cityId)?.photo;
  if (!photo) return '';
  const text = t('photoBy', { a: esc(photo.artist), l: esc(photo.license) });
  return `<a class="credit" href="${esc(photo.page)}" target="_blank" rel="noopener">${text}</a>`;
}

const logo = () => `<div class="logo">${logoMark()}qadam</div>`;

const langSwitch = () => `
  <div class="seg-lang" role="group" aria-label="Язык">
    <button data-action="lang" data-value="ru" aria-pressed="${state.lang === 'ru'}">RU</button>
    <button data-action="lang" data-value="kk" aria-pressed="${state.lang === 'kk'}">ҚАЗ</button>
  </div>`;

function topbar() {
  const right = state.onboarded
    ? `<button class="citychip" data-action="change-city">${plate(state.city, 'sm')}<span>${esc(cityName())}</span></button>`
    : langSwitch();
  return `<header class="top">${logo()}<div class="grow"></div>${right}</header>`;
}

const matchBadge = (percent) =>
  `<span class="match">${percent}%<small>${t('match')}</small></span>`;

const typeBadge = (item) =>
  `<span class="kindw">${icon(categoryIcon(item))}${t(`types.${item.type}`)}</span>`;

function emptyState(emojiName, title, text, button = '') {
  return `
    <div class="empty">
      <div class="blob">${emoji(emojiName)}</div>
      <h3>${title}</h3>
      <p>${text}</p>
      ${button}
    </div>`;
}

function highlight(text, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return esc(text);
  const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(pattern).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join('');
}

function itemRow({ item, percent }, { showPercent = true, query = '', showCity = false } = {}) {
  const step = findStep(item.id);
  let side = '';
  if (step?.status === 'done') side = `<span class="side-r ok">${icon('check')}</span>`;
  else if (step) side = `<span class="side-r fav">${icon('bookmark', 'fill="currentColor"')}</span>`;
  else if (showPercent && percent >= 30) side = `<span class="side-r">${percent}%</span>`;

  const sub = showCity ? `${esc(cityName(item.city))} · ${esc(item.org)}` : esc(item.org);
  return `
    <button class="item ${colorClass(item)}" data-action="open" data-value="${esc(item.id)}">
      <span class="thumb">${emoji(categoryEmoji(item))}</span>
      <span class="txt">
        <span class="t">${highlight(localized(item, 'title'), query)}</span>
        <span class="o">${sub}</span>
      </span>
      ${side}
    </button>`;
}

function whatsappButton(item, className = 'btn wa', compact = false) {
  const number = whatsappNumber(item);
  return `<a class="${className}" data-action="contact" data-value="${esc(item.id)}" data-wa="${number}"
    href="${esc(whatsappLink(number, messageFor(item)))}" target="_blank" rel="noopener"
    ${compact ? `aria-label="${t('whatsapp')}"` : ''}>${icon('wa')}${compact ? '' : `<span>${t('whatsapp')}</span>`}</a>`;
}

const callButton = (item, className = 'btn', compact = false) =>
  `<a class="${className}" data-action="contact" data-value="${esc(item.id)}" href="tel:+${item.contact.phone}"
    ${compact ? `aria-label="${t('call')}"` : ''}>${icon('phone')}${compact ? '' : `<span>${t('call')}</span>`}</a>`;

function mainAction(item) {
  if (item.contact.wa) return whatsappButton(item);
  if (item.contact.phone) return callButton(item);
  return `<button class="btn" data-action="open" data-value="${esc(item.id)}">${t('more')}</button>`;
}

function saveButton(item) {
  const saved = Boolean(findStep(item.id));
  return `
    <button class="save" data-action="save" data-value="${esc(item.id)}" aria-pressed="${saved}"
      aria-label="${saved ? t('saved') : t('save')}">${icon('bookmark')}</button>`;
}
return { user, categoryOf, categoryEmoji, categoryIcon, colorClass, kindOf, messageFor, whatsappNumber, verifiedText, hoursText, priceText, plate, cityPhoto, photoCredit, logo, langSwitch, topbar, matchBadge, typeBadge, emptyState, highlight, itemRow, whatsappButton, callButton, mainAction, saveButton };
})();

modules['js/views/start.js'] = (() => {
const { state, ui } = modules['js/state.js'];
const { t } = modules['js/i18n.js'];
const { cities, items, itemsInCity, normalize } = modules['js/catalog.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc, plural } = modules['js/utils.js'];
const { topbar, emptyState, plate, cityPhoto } = modules['js/views/common.js'];

const HERO_EMOJI = ['robot', 'palette', 'gradcap', 'soccer', 'rocket', 'microscope'];
const HOW_EMOJI = ['map', 'bulb', 'mobile'];

const countText = (n) => `${n} ${plural(n, t('places'))}`;

function tiles() {
  return `<div class="tiles" aria-hidden="true">${HERO_EMOJI.map((name) => `<span class="tile">${emoji(name)}</span>`).join('')}</div>`;
}

function howItWorks() {
  const steps = t('how.steps').map(([title, text], i) => `
    <li class="how-step">
      <span class="how-emo">${emoji(HOW_EMOJI[i])}<i>${i + 1}</i></span>
      <span><b>${title}</b><small>${text}</small></span>
    </li>`).join('');
  return `<ol class="how" aria-label="${t('how.title')}">${steps}</ol>`;
}

function pilotCard() {
  const city = cities.find((c) => c.pilot);
  if (!city) return '';
  const list = itemsInCity(city.id);
  const verified = list.filter((item) => item.verified).length;

  return `
    <section class="pilot">
      <div class="pilot-photo">
        ${cityPhoto(city.id, 'pilot-img')}
        <span class="pilot-badge">${emoji('star')}${t('pilot.badge')}</span>
      </div>
      <div class="pilot-body">
        <div class="pilot-name">${plate(city.id, 'lg')}<h2>${esc(city[state.lang])}</h2></div>
        <p>${t('pilot.text', { p: countText(list.length) })}</p>
        ${verified ? `<p class="pilot-ok">${icon('shield')}${t('pilot.verified', { n: verified })}</p>` : ''}
        <button class="btn" data-action="pick-city" data-value="${city.id}">${t('pilot.button')}${icon('arrow')}</button>
      </div>
    </section>`;
}

function cityRow(city) {
  return `
    <button class="cityrow" data-action="pick-city" data-value="${city.id}">
      ${plate(city.id, 'sm')}
      <span><b>${esc(city[state.lang])}</b><small>${countText(itemsInCity(city.id).length)}</small></span>
    </button>`;
}

function cityList() {
  const query = normalize(ui.cityQuery.trim());
  const found = cities.filter((c) => (query
    ? normalize(`${c.ru} ${c.kk} ${c.region_ru} ${c.region_kk} ${c.plate}`).includes(query)
    : !c.pilot));
  if (!found.length) return emptyState('magnifier', t('cityNotFound'), '');
  return `<div class="cityrows">${found.map(cityRow).join('')}</div>`;
}

function startScreen() {
  const others = cities.filter((c) => !c.pilot);
  const otherItems = items.filter((item) => others.some((c) => c.id === item.city)).length;

  return `
    <div class="wrap start">
      ${topbar()}
      <section class="hero-start">
        <div class="hs-text">
          <h1 class="disp">${t('hero.a')} <span class="accent">${t('hero.b')}</span></h1>
          <p>${t('heroText')}</p>
        </div>
        ${tiles()}
      </section>
      ${pilotCard()}
      ${howItWorks()}
      <section class="others">
        ${ui.showCities ? `
          <h2 class="h2">${t('otherCities.title')}</h2>
          <p class="muted">${t('otherCities.note', { p: countText(otherItems), c: others.length })}</p>
          <label class="field">
            ${icon('search')}
            <input id="city-search" type="search" autocomplete="off" placeholder="${t('findCity')}" value="${esc(ui.cityQuery)}">
          </label>
          <div id="city-list">${cityList()}</div>`
        : `<button class="btn ghost" data-action="toggle-cities">${icon('pin')}${t('otherCities.button')}</button>`}
      </section>
      <p class="privacy">${icon('shield')}${t('privacy')}</p>
    </div>`;
}
return { cityList, startScreen };
})();

modules['js/views/quiz.js'] = (() => {
const { state } = modules['js/state.js'];
const { t, label, INTERESTS, INTEREST_ORDER, ANSWER_EMOJI, QUESTION_EMOJI } = modules['js/i18n.js'];
const { icon, emoji } = modules['js/icons.js'];

const QUESTIONS = ['grade', 'interests', 'time', 'goal', 'plan'];
const QUESTION_COUNT = QUESTIONS.length;

const gradeOptions = () => [7, 8, 9, 10, 11, 12].map((g) => {
  const selected = state.grade === g;
  return `
    <button class="choice grade ${selected ? 'sel' : ''}" data-action="answer" data-field="grade" data-value="${g}" aria-pressed="${selected}">
      <b>${g}</b><span>${t('gradeWord')}</span>
    </button>`;
}).join('');

const interestOptions = () => INTEREST_ORDER.map((key) => {
  const [, , emojiName, color] = INTERESTS[key];
  const selected = state.interests.includes(key);
  return `
    <button class="choice int c-${color} ${selected ? 'sel' : ''}" data-action="toggle-interest" data-value="${key}" aria-pressed="${selected}">
      <span class="ic">${emoji(emojiName)}</span><span>${label(INTERESTS[key])}</span>
      <i class="tick">${icon('check')}</i>
    </button>`;
}).join('');

const listOptions = (field) => Object.entries(t(field)).map(([key, [title, hint]]) => {
  const selected = state[field] === key;
  return `
    <button class="choice opt ${selected ? 'sel' : ''}" data-action="answer" data-field="${field}" data-value="${key}" aria-pressed="${selected}">
      <span class="ic">${emoji(ANSWER_EMOJI[field][key])}</span>
      <span class="opt-text"><b>${title}</b><span>${hint}</span></span>
      <i class="tick">${icon('check')}</i>
    </button>`;
}).join('');

function quizScreen() {
  const step = state.quizStep;
  const field = QUESTIONS[step - 1];
  const [title, subtitle] = t(`quiz.${field}`);

  let body;
  if (field === 'grade') body = `<div class="grades">${gradeOptions()}</div>`;
  else if (field === 'interests') body = `<div class="ints">${interestOptions()}</div><p class="count">${t('picked', { n: state.interests.length })}</p>`;
  else body = `<div class="opts">${listOptions(field)}</div>`;

  const answered = field === 'interests' ? state.interests.length > 0 : Boolean(state[field]);
  const buttonText = state.editing ? t('save') : step === QUESTION_COUNT ? t('showResults') : t('next');
  const progress = (step / QUESTION_COUNT) * 100;

  return `
    <div class="wrap">
      <div class="quiz">
        <div class="qhead">
          <button class="iconbtn" data-action="quiz-back" aria-label="${t('back')}">${icon('back')}</button>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${QUESTION_COUNT}" aria-valuenow="${step}">
            <i style="width:${progress}%"></i>
          </div>
          <span class="qcount">${step}/${QUESTION_COUNT}</span>
        </div>
        <div class="qtitle">
          <span class="q-emo">${emoji(QUESTION_EMOJI[field])}</span>
          <div>
            <h1 class="disp q">${title}</h1>
            <p class="qsub">${subtitle}</p>
          </div>
        </div>
        ${body}
      </div>
    </div>
    <div class="dock"><div>
      <button class="btn" data-action="quiz-next" ${answered ? '' : 'disabled'}>${buttonText}</button>
    </div></div>`;
}
return { QUESTION_COUNT, quizScreen };
})();

modules['js/match.js'] = (() => {
const { t, label, isKazakh, INTERESTS } = modules['js/i18n.js'];
const { findCity } = modules['js/catalog.js'];

const WEIGHTS = { interests: 40, grade: 20, time: 15, goal: 15, plan: 10 };

const GOAL_TYPES = {
  try: ['club', 'event'],
  skill: ['club', 'practice'],
  practice: ['college', 'practice', 'job'],
  mentor: ['mentor', 'event', 'college'],
};

const PLAN_FIT = {
  stay: { college: 1, practice: 1, job: 1, club: 0.8, mentor: 0.8, event: 0.6 },
  back: { mentor: 1, practice: 0.8, event: 0.8, college: 0.6, club: 0.6, job: 0.6 },
  leave: { event: 1, mentor: 1, club: 0.6, practice: 0.5, college: 0.3, job: 0.3 },
  unsure: { practice: 1, event: 1, mentor: 1, college: 0.8, club: 0.8, job: 0.6 },
};

const MAX_WITH_WRONG_GRADE = 25;

function interestScore(item, user) {
  const shared = item.tags.filter((tag) => user.interests.includes(tag));
  const needed = Math.min(2, Math.max(1, user.interests.length));
  return { shared, value: Math.min(1, shared.length / needed) };
}

function timeScore(item, user) {
  if (user.time === 'any' || item.when === 'any') return 1;
  if (!item.when) return 0.5;
  return item.when === user.time ? 1 : 0;
}

function cityForm(cityId) {
  const city = findCity(cityId);
  return isKazakh() ? city.kk : city.from_ru;
}

function scoreItem(item, user) {
  const interests = interestScore(item, user);
  const [minGrade, maxGrade] = item.grades;
  const gradeFits = user.grade >= minGrade && user.grade <= maxGrade;
  const time = timeScore(item, user);
  const goalFits = GOAL_TYPES[user.goal]?.includes(item.type) ?? false;
  const plan = PLAN_FIT[user.plan]?.[item.type] ?? 0.6;

  let percent = WEIGHTS.interests * interests.value
    + WEIGHTS.grade * (gradeFits ? 1 : 0)
    + WEIGHTS.time * time
    + WEIGHTS.goal * (goalFits ? 1 : 0)
    + WEIGHTS.plan * plan;
  if (!gradeFits) percent = Math.min(percent, MAX_WITH_WRONG_GRADE);
  percent = Math.min(99, Math.round(percent));

  const reasons = [];
  if (interests.shared.length) {
    const names = interests.shared.map((tag) => label(INTERESTS[tag])).join(', ');
    reasons.push(t(interests.shared.length > 1 ? 'reasons.interestsMany' : 'reasons.interestsOne', { x: names }));
  }
  if (gradeFits) reasons.push(t('reasons.grade', { g: user.grade }));
  if (time === 1 && user.time !== 'any' && item.when) reasons.push(t(`reasons.time.${user.time}`));
  if (plan >= 0.8) reasons.push(t(`reasons.plan.${user.plan}`, { c: cityForm(item.city) }));
  if (goalFits) reasons.push(t(`reasons.goal.${user.goal}`));

  return { item, percent, reasons: reasons.slice(0, 4) };
}

const contactRank = (item) => (item.verified ? 4 : 0) + (item.contact.wa ? 2 : 0) + (item.contact.phone ? 1 : 0);

function rankItems(items, user) {
  return items
    .map((item) => scoreItem(item, user))
    .sort((a, b) => b.percent - a.percent || contactRank(b.item) - contactRank(a.item));
}
return { WEIGHTS, scoreItem, rankItems };
})();

modules['js/views/home.js'] = (() => {
const { state, ui, steps } = modules['js/state.js'];
const { t, label, CATEGORIES } = modules['js/i18n.js'];
const { cityName, itemsInCity, localized } = modules['js/catalog.js'];
const { rankItems } = modules['js/match.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc, plural } = modules['js/utils.js'];
const { user, topbar, emptyState, itemRow, mainAction, saveButton, plate, cityPhoto, matchBadge, typeBadge, colorClass, categoryEmoji } = modules['js/views/common.js'];

const CATEGORY_ORDER = Object.keys(CATEGORIES);
const PICKS = 6;

const rankedForCity = () => rankItems(itemsInCity(state.city), user());

function hero(ranked, categories) {
  const fits = ranked.filter((r) => r.percent >= 50).length;
  const animate = !ui.heroAnimated;
  ui.heroAnimated = true;

  return `
    <section class="hero ${animate ? 'reveal' : ''}">
      ${cityPhoto(state.city, 'hero-photo')}
      <div class="hero-shade"></div>
      <div class="deco" aria-hidden="true">
        <span class="sticker s1">${emoji('star')}</span>
        <span class="sticker s2">${emoji('sparkles')}</span>
      </div>
      <div class="row1">${plate(state.city)}<span class="pill">${icon('target')}${t('forGrade', { g: state.grade })}</span></div>
      <h1 id="hero-title">${esc(cityName()).replace('-', '-<br>')}</h1>
      <div class="stats">
        <div class="stat"><b>${ranked.length}</b>${plural(ranked.length, t('statPlaces'))}</div>
        <div class="stat"><b>${fits}</b>${plural(fits, t('statFits'))}</div>
        <div class="stat"><b>${categories.length}</b>${plural(categories.length, t('statSections'))}</div>
      </div>
    </section>`;
}

function banners(ranked) {
  const list = [];
  const firstWithContact = ranked.find((r) => r.item.contact.wa || r.item.contact.phone);
  if (firstWithContact) list.push({ key: 'first', color: 'b-green', art: ['mobile', 'sparkles'], action: 'open', value: firstWithContact.item.id });
  if (ranked.some((r) => r.item.cat === 'career')) list.push({ key: 'college', color: 'b-blue', art: ['gradcap', 'books'], action: 'open-category', value: 'career' });
  if (ranked.some((r) => r.item.free === true)) list.push({ key: 'free', color: 'b-yellow', art: ['gift', 'star'], action: 'show-free', value: '' });
  list.push({ key: 'steps', color: 'b-pink', art: ['trophy', 'footprints'], action: 'tab', value: 'steps' });

  const cards = list.map(({ key, color, art: [main, extra], action, value }) => {
    const [title, text, cta] = t(`banners.${key}`);
    return `
      <button class="banner-card ${color}" data-action="${action}" data-value="${value}">
        <span class="b-text">
          <b>${title}</b>
          <span>${text}</span>
          <span class="b-cta">${cta}${icon('arrow')}</span>
        </span>
        <span class="b-art" aria-hidden="true">
          <span class="b-glow"></span>
          ${emoji(main, 'emo b-main')}
          ${emoji(extra, 'emo b-extra')}
        </span>
      </button>`;
  }).join('');

  return `<div class="banners">${cards}</div>`;
}

function pickCard({ item, percent, reasons }) {
  return `
    <article class="pick ${colorClass(item)}">
      <div class="cover">
        <span class="cover-emo">${emoji(categoryEmoji(item))}</span>
        ${typeBadge(item)}${matchBadge(percent)}
      </div>
      <div class="body">
        <button class="pick-title" data-action="open" data-value="${esc(item.id)}"><h3>${esc(localized(item, 'title'))}</h3></button>
        <div class="org">${icon('pin')}${esc(item.org)}</div>
        <p class="desc">${esc(localized(item, 'desc'))}</p>
        ${reasons[0] ? `<div class="reason">${icon('check')}<span>${esc(reasons[0])}</span></div>` : ''}
        <div class="row">${mainAction(item)}${saveButton(item)}</div>
      </div>
    </article>`;
}

function categoryTiles(ranked, categories) {
  return categories.map((key) => {
    const count = ranked.filter((r) => r.item.cat === key).length;
    return `
      <button class="cat c-${key}" data-action="open-category" data-value="${key}">
        <b>${label(CATEGORIES[key])}</b>
        <small>${t('inCity', { n: count })}</small>
        <span class="cat-emo">${emoji(CATEGORIES[key][2])}</span>
      </button>`;
  }).join('');
}

function progressStrip() {
  if (!steps.length) return '';
  const done = steps.filter((s) => s.status === 'done').length;
  return `
    <button class="progress-strip" data-action="tab" data-value="steps">
      ${emoji(done ? 'trophy' : 'footprints')}
      <span><b>${done} / ${steps.length}</b> ${plural(done, t('stepsDone'))}</span>
      ${icon('chevron')}
    </button>`;
}

function homeScreen() {
  const ranked = rankedForCity();
  if (!ranked.length) return topbar() + emptyState('compass', t('emptyTitle'), t('emptyText'));

  const categories = CATEGORY_ORDER.filter((key) => ranked.some((r) => r.item.cat === key));
  const rest = ranked.slice(PICKS, PICKS + 6);

  return `
    ${topbar()}
    ${hero(ranked, categories)}
    ${progressStrip()}
    ${state.plan === 'leave' ? `<div class="note">${emoji('airplane')}<span>${t('leaveNote')}</span></div>` : ''}
    ${banners(ranked)}

    <div class="sec"><h2 class="h2">${t('bestForYou')}</h2></div>
    <div class="rail">${ranked.slice(0, PICKS).map(pickCard).join('')}</div>

    <div class="sec"><h2 class="h2">${t('sections')}</h2></div>
    <div class="cats">${categoryTiles(ranked, categories)}</div>

    ${rest.length ? `
      <div class="sec">
        <h2 class="h2">${t('moreInCity')}</h2>
        <button class="more" data-action="tab" data-value="search">${t('showAll')}</button>
      </div>
      <div class="list two">${rest.map((r) => itemRow(r)).join('')}</div>` : ''}`;
}
return { rankedForCity, homeScreen };
})();

modules['js/views/category.js'] = (() => {
const { state } = modules['js/state.js'];
const { t, label, CATEGORIES } = modules['js/i18n.js'];
const { cityName } = modules['js/catalog.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc } = modules['js/utils.js'];
const { emptyState, itemRow, plate } = modules['js/views/common.js'];
const { rankedForCity } = modules['js/views/home.js'];

function categoryScreen() {
  const key = state.category;
  const [, , emojiName] = CATEGORIES[key];
  const list = rankedForCity().filter((r) => r.item.cat === key);

  return `
    <div class="qhead">
      <button class="iconbtn" data-action="back" aria-label="${t('back')}">${icon('back')}</button>
      <div class="grow"></div>
      ${plate(state.city, 'sm')}
    </div>
    <section class="banner c-${key}">
      <span class="banner-emo">${emoji(emojiName)}</span>
      <h1 class="disp">${label(CATEGORIES[key])}</h1>
      <p>${esc(cityName())}, ${t('inCity', { n: list.length }).toLowerCase()}</p>
    </section>
    ${list.length
      ? `<div class="list two">${list.map((r) => itemRow(r)).join('')}</div>`
      : emptyState(emojiName, t('emptyTitle'), t('emptyText'))}`;
}
return { categoryScreen };
})();

modules['js/views/search.js'] = (() => {
const { state, ui } = modules['js/state.js'];
const { t, label, CATEGORIES, INTERESTS } = modules['js/i18n.js'];
const { items, findCity, normalize } = modules['js/catalog.js'];
const { rankItems } = modules['js/match.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc } = modules['js/utils.js'];
const { topbar, emptyState, itemRow, user, plate } = modules['js/views/common.js'];
const { rankedForCity } = modules['js/views/home.js'];

const FILTERS = [
  ['free', 'coin', (item) => item.free === true],
  ['wa', 'wa', (item) => Boolean(item.contact.wa)],
  ['verified', 'shield', (item) => Boolean(item.verified)],
];

const searchIndex = new Map();

function indexText(item) {
  if (!searchIndex.has(item.id)) {
    const city = findCity(item.city);
    const parts = [
      item.title_ru, item.title_kk, item.org, item.address, item.desc_ru, item.desc_kk,
      ...item.tags.flatMap((tag) => INTERESTS[tag]?.slice(0, 2) ?? []),
      ...(CATEGORIES[item.cat]?.slice(0, 2) ?? []),
      city?.ru, city?.kk, city?.region_ru, city?.region_kk,
    ];
    searchIndex.set(item.id, normalize(parts.join(' ')));
  }
  return searchIndex.get(item.id);
}

function matchesQuery(item, words) {
  if (!words.length) return true;
  const text = indexText(item);
  return words.every((word) => text.includes(word));
}

function baseList() {
  return ui.searchScope === 'all' ? rankItems(items, user()) : rankedForCity();
}

function filteredResults() {
  const words = normalize(state.search).trim().split(/\s+/).filter(Boolean);
  const activeFilters = FILTERS.filter(([key]) => state.filters[key]);

  return baseList().filter(({ item }) =>
    (state.searchCategory === 'all' || item.cat === state.searchCategory)
    && activeFilters.every(([, , test]) => test(item))
    && matchesQuery(item, words));
}

function groupedByCity(results) {
  const groups = new Map();
  for (const result of results) {
    if (!groups.has(result.item.city)) groups.set(result.item.city, []);
    groups.get(result.item.city).push(result);
  }
  const ordered = [...groups.entries()].sort(([a, listA], [b, listB]) =>
    (b === state.city) - (a === state.city) || listB.length - listA.length);

  return ordered.map(([cityId, list]) => `
    <section class="result-group">
      <h3 class="group-h">${plate(cityId, 'sm')}${esc(findCity(cityId)?.[state.lang] ?? '')}<span>${list.length}</span></h3>
      <div class="list two">${list.map((r) => itemRow(r, { query: state.search })).join('')}</div>
    </section>`).join('');
}

function suggestions() {
  if (state.search.trim()) return '';
  const popular = t('popularQueries').map((q) =>
    `<button class="chip ghosty" data-action="use-query" data-value="${esc(q)}">${icon('search')}${esc(q)}</button>`).join('');
  const recent = state.recentSearches.map((q) =>
    `<button class="chip ghosty" data-action="use-query" data-value="${esc(q)}">${icon('history')}${esc(q)}</button>`).join('');

  return `
    <div class="suggest">
      <div class="suggest-h">${emoji('fire')}<b>${t('popular')}</b></div>
      <div class="chips wrapchips">${popular}</div>
      ${recent ? `
        <div class="suggest-h">${emoji('magnifier')}<b>${t('recent')}</b>
          <button class="link" data-action="clear-recent">${t('clearRecent')}</button>
        </div>
        <div class="chips wrapchips">${recent}</div>` : ''}
    </div>`;
}

function searchResults() {
  const results = filteredResults();
  const head = suggestions();
  if (!results.length) {
    return head + emptyState('magnifier', t('nothingFound'), t('nothingFoundText'),
      `<button class="btn ghost" data-action="reset-filters">${t('resetFilters')}</button>`);
  }
  const where = ui.searchScope === 'all' ? ` ${t('everywhere')}` : '';
  const list = ui.searchScope === 'all'
    ? groupedByCity(results)
    : `<div class="list two">${results.map((r) => itemRow(r, { query: state.search })).join('')}</div>`;

  return `${head}<p class="found">${t('found', { n: results.length })}${where}</p>${list}`;
}

function searchScreen() {
  const pool = ui.searchScope === 'all' ? items : rankedForCity().map((r) => r.item);
  const categories = Object.keys(CATEGORIES).filter((key) => pool.some((item) => item.cat === key));

  const categoryChips = ['all', ...categories].map((key) => {
    const selected = state.searchCategory === key;
    const text = key === 'all' ? t('all') : `${emoji(CATEGORIES[key][2], 'emo chip-emo')}${label(CATEGORIES[key])}`;
    return `<button class="chip ${key === 'all' ? '' : `c-${key}`} ${selected ? 'sel' : ''}" data-action="search-category" data-value="${key}" aria-pressed="${selected}">${text}</button>`;
  }).join('');

  const filterChips = FILTERS.filter(([key, , test]) => state.filters[key] || pool.some(test)).map(([key, iconName]) => {
    const on = Boolean(state.filters[key]);
    return `<button class="chip ${on ? 'sel' : ''}" data-action="toggle-filter" data-value="${key}" aria-pressed="${on}">${icon(iconName)}${t(`filters.${key}`)}</button>`;
  }).join('');

  return `
    ${topbar()}
    <h1 class="disp page-h">${t('searchTitle')}</h1>
    <label class="field search-field">
      ${icon('search')}
      <input id="search" type="search" autocomplete="off" enterkeyhint="search" placeholder="${t('searchPlaceholder')}" value="${esc(state.search)}">
      <button class="clear" data-action="clear-search" aria-label="${t('clearSearch')}">${icon('close')}</button>
    </label>
    <div class="chips" role="group">${categoryChips}</div>
    ${filterChips ? `<div class="chips" role="group">${filterChips}</div>` : ''}
    <div id="results">${searchResults()}</div>`;
}
return { searchResults, searchScreen };
})();

modules['js/views/steps.js'] = (() => {
const { state, steps } = modules['js/state.js'];
const { t } = modules['js/i18n.js'];
const { findItem, localized, cityName } = modules['js/catalog.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc, plural } = modules['js/utils.js'];
const { topbar, emptyState, colorClass, categoryEmoji } = modules['js/views/common.js'];

const groupOf = (step) => (step.status === 'saved' ? 'saved' : step.status === 'done' ? 'done' : 'prog');

function stepCard(step) {
  const item = findItem(step.id);
  if (!item) return '';
  const done = step.status === 'done';
  const statusButtons = ['sent', 'replied', 'done'].map((status) => `
    <button class="${step.status === status ? 'on' : ''}" data-action="set-status" data-value="${esc(step.id)}" data-status="${status}">
      ${t(`stepStatus.${status}`)}
    </button>`).join('');

  return `
    <div class="step ${done ? 'done' : ''} ${colorClass(item)}">
      <button class="check" role="checkbox" aria-checked="${done}" data-action="toggle-done" data-value="${esc(step.id)}" aria-label="${t('stepStatus.done')}">${icon('check')}</button>
      <div class="bd">
        <button class="step-open" data-action="open" data-value="${esc(item.id)}">
          <span class="step-emo">${emoji(categoryEmoji(item))}</span>
          <span>
            <span class="t">${esc(localized(item, 'title'))}</span>
            <span class="o">${esc(item.org)}, ${esc(cityName(item.city))}</span>
          </span>
        </button>
        <div class="track">${statusButtons}</div>
      </div>
    </div>`;
}

function stepsScreen() {
  const header = `${topbar()}<h1 class="disp page-h">${t('stepsTitle')}</h1>`;
  if (!steps.length) {
    return header + emptyState('footprints', t('noSteps'), t('noStepsText'),
      `<button class="btn" data-action="tab" data-value="home">${t('toHome')}</button>`);
  }

  const groups = { saved: [], prog: [], done: [] };
  steps.forEach((s) => groups[groupOf(s)].push(s));
  if (!groups[state.stepsTab].length) {
    state.stepsTab = ['prog', 'saved', 'done'].find((key) => groups[key].length) ?? 'prog';
  }

  const bar = steps.map((s) => `<i class="${s.status === 'done' ? 'on' : s.status === 'saved' ? '' : 'mid'}"></i>`).join('');
  const tabs = Object.keys(groups).map((key) => `
    <button data-action="steps-tab" data-value="${key}" aria-pressed="${state.stepsTab === key}">
      ${t(`stepsTabs.${key}`)} <span>${groups[key].length}</span>
    </button>`).join('');

  return `
    ${header}
    <section class="meter">
      <div class="meter-text">
        <div class="num">${groups.done.length}<span> / ${steps.length}</span></div>
        <p>${plural(groups.done.length, t('stepsDone'))}</p>
      </div>
      ${emoji(groups.done.length ? 'trophy' : 'footprints', 'emo meter-emo')}
      <div class="pbar">${bar}</div>
      <p class="hint">${t('stepsHint')}</p>
    </section>
    <div class="segs" role="group">${tabs}</div>
    ${groups[state.stepsTab].slice().reverse().map(stepCard).join('')}`;
}

function celebration() {
  const pieces = Array.from({ length: 18 }, (_, i) => {
    const left = (i * 53) % 100;
    const delay = (i % 6) * 0.06;
    const hue = ['#6C3CFF', '#FF3D8B', '#FFD23F', '#22C35E', '#1E88FF', '#FF7A00'][i % 6];
    return `<i style="left:${left}%;animation-delay:${delay}s;background:${hue}"></i>`;
  }).join('');
  return `
    <div class="celebrate" role="status" data-action="dismiss-celebrate">
      <div class="confetti">${pieces}</div>
      <div class="celebrate-card">
        ${emoji('party', 'emo celebrate-emo')}
        <b>${t('celebrate')}</b>
        <span>${t('celebrateText')}</span>
      </div>
    </div>`;
}
return { stepsScreen, celebration };
})();

modules['js/views/profile.js'] = (() => {
const { state, ui, steps } = modules['js/state.js'];
const { t, label, INTERESTS, ANSWER_EMOJI } = modules['js/i18n.js'];
const { cities, cityName, findCity } = modules['js/catalog.js'];
const { summary, report } = modules['js/metrics.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc, plural } = modules['js/utils.js'];
const { topbar, plate, cityPhoto } = modules['js/views/common.js'];

function settingRow({ action, value = '', emojiName, iconName, title, text, danger = false }) {
  const visual = emojiName ? emoji(emojiName) : icon(iconName);
  return `
    <button class="rowb ${danger ? 'danger' : ''}" data-action="${action}" data-value="${value}">
      <span class="ic">${visual}</span>
      <span class="l"><small>${title}</small><span>${text}</span></span>
      ${icon('chevron', 'class="chev"')}
    </button>`;
}

function photoCredits() {
  const rows = cities.filter((c) => c.photo).map((c) => `
    <li>
      <b>${esc(c[state.lang])}</b>:
      <a href="${esc(c.photo.page)}" target="_blank" rel="noopener">${esc(c.photo.artist)}</a>,
      ${c.photo.licenseUrl ? `<a href="${esc(c.photo.licenseUrl)}" target="_blank" rel="noopener">${esc(c.photo.license)}</a>` : esc(c.photo.license)}
    </li>`).join('');
  return `<ul class="credits">${rows}</ul>`;
}

function testPanel() {
  const { quiz, contact, done, conversion } = summary();
  const cells = [
    [t('test.quiz'), quiz],
    [t('test.contact'), contact],
    [t('test.done'), done],
    [t('test.conversion'), `${conversion}%`],
  ];
  return `
    <details class="panel">
      <summary>${emoji('chart')}<b>${t('test.title')}</b>${icon('chevron', 'class="chev"')}</summary>
      <p>${t('test.text')}</p>
      <dl class="facts">${cells.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="panel-acts">
        <button class="btn sm" data-action="next-participant">${icon('users')}${t('test.next')}</button>
        <button class="btn ghost sm" data-action="copy-report">${icon('copy')}${t('test.copy')}</button>
        <a class="btn wa sm panel-wide" href="https://wa.me/?text=${encodeURIComponent(report())}" target="_blank" rel="noopener">${icon('wa')}${t('test.send')}</a>
      </div>
    </details>`;
}

function profileScreen() {
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const answerText = (field) => t(`${field}.${state[field]}`)?.[0] ?? '';
  const city = findCity();

  const answers = [
    { action: 'change-city', emojiName: 'pin', title: t('answers.city'), text: esc(cityName()) },
    { action: 'edit-answer', value: 1, emojiName: 'backpack', title: t('answers.grade'), text: `${state.grade} ${t('gradeWord')}` },
    { action: 'edit-answer', value: 2, emojiName: 'sparkles', title: t('answers.interests'), text: state.interests.map((k) => label(INTERESTS[k])).join(', ') },
    { action: 'edit-answer', value: 3, emojiName: ANSWER_EMOJI.time[state.time] ?? 'alarm', title: t('answers.time'), text: answerText('time') },
    { action: 'edit-answer', value: 4, emojiName: ANSWER_EMOJI.goal[state.goal] ?? 'rocket', title: t('answers.goal'), text: answerText('goal') },
    { action: 'edit-answer', value: 5, emojiName: ANSWER_EMOJI.plan[state.plan] ?? 'compass', title: t('answers.plan'), text: answerText('plan') },
  ];

  const settings = [
    { action: 'lang', value: state.lang === 'ru' ? 'kk' : 'ru', iconName: 'lang', title: t('language'), text: t('languageName') },
    { action: 'reset', iconName: 'trash', title: t('resetAll'), text: ui.confirmReset ? t('resetConfirm') : '', danger: true },
  ];

  return `
    ${topbar()}
    <section class="me">
      ${cityPhoto(state.city, 'me-photo')}
      <div class="me-shade"></div>
      <div class="me-body">
        ${plate(state.city, 'lg')}
        <div>
          <b>${esc(cityName())}</b>
          <small>${esc(city?.[`region_${state.lang}`] ?? '')}</small>
        </div>
      </div>
      <div class="me-stats">
        <span>${emoji('backpack')}<b>${state.grade}</b> ${t('gradeWord')}</span>
        <span>${emoji('trophy')}<b>${doneCount}</b> ${plural(doneCount, t('stepsDone'))}</span>
      </div>
    </section>
    <div class="sec first"><h2 class="h2">${t('myAnswers')}</h2></div>
    <div class="rows">${answers.map(settingRow).join('')}</div>
    <div class="sec first"><h2 class="h2">${t('settings')}</h2></div>
    <div class="rows">${settings.map(settingRow).join('')}</div>

    <div class="sec first"><h2 class="h2">${t('aboutProject')}</h2></div>
    <div class="info">${emoji('bulb')}<span>${t('aboutText')}</span></div>
    <details class="panel">
      <summary>${emoji('palette')}<b>${t('creditsTitle')}</b>${icon('chevron', 'class="chev"')}</summary>
      <p>${t('creditsText')}</p>
      ${photoCredits()}
    </details>
    ${testPanel()}
    <p class="privacy">${icon('shield')}${t('privacy')}</p>`;
}
return { profileScreen };
})();

modules['js/views/sheet.js'] = (() => {
const { state, ui, findStep } = modules['js/state.js'];
const { t } = modules['js/i18n.js'];
const { findItem, localized, cityName } = modules['js/catalog.js'];
const { scoreItem } = modules['js/match.js'];
const { icon, emoji } = modules['js/icons.js'];
const { esc, formatPhone, mapLink, hostOf } = modules['js/utils.js'];
const { user, messageFor, matchBadge, typeBadge, colorClass, categoryEmoji, plate, kindOf, whatsappNumber, whatsappButton, callButton, verifiedText, hoursText, priceText } = modules['js/views/common.js'];

const placeQuery = (item) => [item.org, item.address, cityName(item.city)].filter(Boolean).join(', ');

function facts(item) {
  const hours = hoursText(item);
  const price = priceText(item);
  const grades = item.type === 'college' ? t('afterGrades') : `${item.grades[0]}–${item.grades[1]}`;
  const cells = [
    [t('info.grades'), grades],
    [t('info.type'), t(`types.${item.type}`)],
    [t('info.price'), price],
    [t('info.time'), hours],
  ].filter(([, value]) => value);

  return `
    <dl class="facts">${cells.map(([name, value]) => `
      <div class="${value.length > 16 ? 'wide' : ''}"><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    ${hours && price ? '' : `<p class="hint2">${t('unknownFacts')}</p>`}`;
}

function badges(item) {
  const list = [item.verified
    ? `<span class="tag ok">${icon('shield')}${esc(verifiedText(item))}</span>`
    : `<span class="tag">${icon('info')}${t('baseCard')}</span>`];
  if (item.contact.wa) list.push(`<span class="tag wa">${icon('wa')}WhatsApp</span>`);
  return `<div class="tags">${list.join('')}</div>`;
}

function links(item) {
  const id = esc(item.id);
  const list = [];
  if (item.contact.tg) list.push(`<a class="chip" data-action="contact" data-value="${id}" href="https://t.me/${esc(item.contact.tg)}" target="_blank" rel="noopener">${icon('tg')}${t('telegram')}</a>`);
  if (item.url) list.push(`<a class="chip" href="${esc(item.url)}" target="_blank" rel="noopener">${icon('globe')}${t('site')}</a>`);
  list.push(`<a class="chip" href="${esc(mapLink(placeQuery(item)))}" target="_blank" rel="noopener">${icon('pin')}${t('route')}</a>`);
  list.push(`<button class="chip" data-action="share" data-value="${id}">${icon('share')}${t('share')}</button>`);
  return `<div class="links">${list.join('')}</div>`;
}

function actionBar(item) {
  const { wa, phone } = item.contact;
  const id = esc(item.id);
  const buttons = [];

  if (wa) {
    buttons.push(whatsappButton(item, 'btn wa'));
    if (phone) buttons.push(callButton(item, 'square', true));
  } else if (phone) {
    buttons.push(callButton(item, 'btn'));
    if (whatsappNumber(item)) buttons.push(whatsappButton(item, 'square wa-try', true));
  } else {
    buttons.push(`<a class="btn" href="${esc(mapLink(placeQuery(item)))}" target="_blank" rel="noopener">${icon('pin')}<span>${t('route')}</span></a>`);
  }

  const saved = Boolean(findStep(item.id));
  buttons.push(`
    <button class="square save" data-action="save" data-value="${id}" aria-pressed="${saved}"
      aria-label="${saved ? t('saved') : t('save')}">${icon('bookmark')}</button>`);
  return `<div class="actionbar">${buttons.join('')}</div>`;
}

function sheetView() {
  const item = findItem(ui.openItem);
  if (!item) return '';

  const { percent, reasons } = scoreItem(item, user());
  const { wa, phone } = item.contact;
  const kind = kindOf(item);
  const canWrite = Boolean(whatsappNumber(item));

  const joinSteps = t(`join.${kind}`).map((text) => `<li>${text}</li>`).join('');
  const questions = t(`questions.${kind}`).map((q) => {
    const text = q.replace('{g}', state.grade);
    return `<button class="qchip" data-action="add-question" data-value="${esc(text)}">${icon('plus')}${esc(text)}</button>`;
  }).join('');

  return `
    <div class="scrim" data-action="close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(localized(item, 'title'))}">
      <div class="cover ${colorClass(item)}">
        <span class="big">${emoji(categoryEmoji(item), 'emo big-emo')}</span>
        <span class="grab"></span>
        <button class="x" data-action="close" aria-label="${t('close')}">${icon('close')}</button>
        <div class="bar">${typeBadge(item)}${matchBadge(percent)}</div>
      </div>
      <div class="in">
        <section>
          <h2>${esc(localized(item, 'title'))}</h2>
          <p class="where">${plate(item.city, 'sm')}<span>${esc(cityName(item.city))} · ${esc(item.org)}${item.address ? `, ${esc(item.address)}` : ''}</span></p>
          ${badges(item)}
        </section>

        <section>
          ${facts(item)}
          ${phone || wa ? `<p class="phone">${icon('phone')}${esc(formatPhone(phone || wa))}</p>` : ''}
        </section>

        <section>
          <h3>${t('about')}</h3>
          <p class="desc">${esc(localized(item, 'desc'))}</p>
        </section>

        ${reasons.length ? `
          <section>
            <h3>${t('why')}</h3>
            <ul class="why">${reasons.map((r) => `<li>${icon('check')}<span>${esc(r)}</span></li>`).join('')}</ul>
          </section>` : ''}

        <section>
          <h3>${t('howToJoin')}</h3>
          <ol class="join">${joinSteps}</ol>
        </section>

        <section>
          <h3>${t('questionsTitle')}</h3>
          <div class="qchips">${questions}</div>
          ${canWrite ? `<p class="hint2">${t('questionsHint')}</p>` : ''}
        </section>

        ${canWrite ? `
          <section>
            <h3>${t('message')}</h3>
            <textarea class="msg" id="message" aria-label="${t('message')}">${esc(messageFor(item))}</textarea>
            <p class="hint2">${t('messageHint')}</p>
          </section>` : ''}

        <section>
          ${links(item)}
          ${item.src ? `<p class="src">${t('source')}: <a href="${esc(item.src)}" target="_blank" rel="noopener">${esc(hostOf(item.src))}</a></p>` : ''}
        </section>
      </div>
      ${actionBar(item)}
    </div>`;
}
return { sheetView };
})();

modules['js/views/layout.js'] = (() => {
const { state, steps } = modules['js/state.js'];
const { t } = modules['js/i18n.js'];
const { cityName } = modules['js/catalog.js'];
const { icon } = modules['js/icons.js'];
const { esc } = modules['js/utils.js'];
const { logo, langSwitch, plate, cityPhoto } = modules['js/views/common.js'];

const TABS = [
  ['home', 'home'],
  ['search', 'search'],
  ['steps', 'steps'],
  ['profile', 'user'],
];

function navButtons(className) {
  const openSteps = steps.filter((s) => s.status !== 'done').length;
  return TABS.map(([tab, iconName]) => {
    const current = state.tab === tab && !state.category;
    const badge = tab === 'steps' && openSteps ? `<i class="badge">${openSteps}</i>` : '';
    return `
      <button class="${className}" data-action="tab" data-value="${tab}" ${current ? 'aria-current="page"' : ''}>
        ${icon(iconName)}<span>${t(`nav.${tab}`)}</span>${badge}
      </button>`;
  }).join('');
}

function withNavigation(content) {
  return `
    <div class="shell">
      <aside class="side">
        ${logo()}
        ${navButtons('sb')}
        <button class="cityb" data-action="change-city">
          ${cityPhoto(state.city, 'cityb-photo')}
          <span class="cityb-body">
            ${plate(state.city, 'sm')}
            <span>${esc(cityName())}<small>${t('profileSub', { g: state.grade })}</small></span>
          </span>
        </button>
        ${langSwitch()}
      </aside>
      <div class="main">${content}</div>
    </div>
    <nav class="bottom">${navButtons('nb')}</nav>`;
}
return { withNavigation };
})();

modules['js/main.js'] = (() => {
const { state, ui, save, resetAll, hasAllAnswers, findStep, advanceStep, setStepStatus, removeStep, rememberSearch } = modules['js/state.js'];
const { t } = modules['js/i18n.js'];
const { findItem, localized, cityName } = modules['js/catalog.js'];
const { icon, emoji } = modules['js/icons.js'];
const { track, startNextParticipant, report } = modules['js/metrics.js'];
const { esc, formatPhone, whatsappLink } = modules['js/utils.js'];
const { startScreen, cityList } = modules['js/views/start.js'];
const { quizScreen, QUESTION_COUNT } = modules['js/views/quiz.js'];
const { homeScreen } = modules['js/views/home.js'];
const { categoryScreen } = modules['js/views/category.js'];
const { searchScreen, searchResults } = modules['js/views/search.js'];
const { stepsScreen, celebration } = modules['js/views/steps.js'];
const { profileScreen } = modules['js/views/profile.js'];
const { sheetView } = modules['js/views/sheet.js'];
const { withNavigation } = modules['js/views/layout.js'];

const app = document.getElementById('app');
const layer = document.getElementById('layer');
const toastBox = document.getElementById('toast');
const fx = document.getElementById('fx');

const TAB_SCREENS = {
  home: homeScreen,
  search: searchScreen,
  steps: stepsScreen,
  profile: profileScreen,
};

function currentScreen() {
  if (!state.onboarded) return state.quizStep === 0 ? startScreen() : quizScreen();
  if (state.category) return withNavigation(categoryScreen());
  return withNavigation((TAB_SCREENS[state.tab] ?? homeScreen)());
}

function render({ scrollTop = false } = {}) {
  const scrollY = window.scrollY;
  document.documentElement.lang = state.lang;

  app.innerHTML = currentScreen();
  layer.innerHTML = ui.openItem ? sheetView() : '';
  document.body.style.overflow = ui.openItem ? 'hidden' : '';

  fitHeroTitle();
  window.scrollTo(0, scrollTop ? 0 : scrollY);
  save();
}

const goTo = () => render({ scrollTop: true });

function fitHeroTitle() {
  const title = document.getElementById('hero-title');
  if (!title) return;
  let size = window.innerWidth >= 960 ? 110 : 64;
  title.style.fontSize = `${size}px`;
  while (title.scrollWidth > title.clientWidth && size > 22) {
    size -= 2;
    title.style.fontSize = `${size}px`;
  }
}

let celebrateTimer;
function celebrate() {
  fx.innerHTML = celebration();
  clearTimeout(celebrateTimer);
  celebrateTimer = setTimeout(() => { fx.innerHTML = ''; }, 2400);
}

function markStep(id, status) {
  const wasDone = findStep(id)?.status === 'done';
  setStepStatus(id, status);
  render();
  if (status === 'done' && !wasDone) {
    track('step_done');
    celebrate();
  }
}

let toastTimer;
function toast(text) {
  toastBox.innerHTML = `<div class="toast" role="status">${icon('check')}${esc(text)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastBox.innerHTML = ''; }, 2200);
}

function notify([title, text]) {
  toastBox.innerHTML = `<div class="toast big" role="status">${emoji('rocket')}<span><b>${esc(title)}</b>${esc(text)}</span></div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastBox.innerHTML = ''; }, 4500);
}

function pushHistory() {
  history.pushState({ overlay: true }, '');
}

function goBack() {
  if (history.state?.overlay) {
    history.back();
    return;
  }
  closeTopLayer();
}

function closeTopLayer() {
  if (ui.openItem) {
    ui.openItem = null;
    render();
  } else if (state.category) {
    state.category = null;
    goTo();
  }
}

function finishQuiz() {
  state.onboarded = true;
  state.editing = false;
  goTo();
}

const actions = {
  lang(value) {
    state.lang = value;
    render();
  },

  'pick-city'(value) {
    state.city = value;
    state.tab = 'home';
    state.category = null;
    ui.heroAnimated = false;
    if (hasAllAnswers()) {
      state.onboarded = true;
    } else {
      state.quizStep = 1;
    }
    goTo();
  },

  'change-city'() {
    state.onboarded = false;
    state.quizStep = 0;
    state.category = null;
    ui.cityQuery = '';
    goTo();
  },

  answer(value, el) {
    const field = el.dataset.field;
    state[field] = field === 'grade' ? Number(value) : value;
    render();
  },

  'toggle-interest'(value) {
    const list = state.interests;
    if (list.includes(value)) list.splice(list.indexOf(value), 1);
    else if (list.length < 4) list.push(value);
    render();
  },

  'quiz-next'() {
    if (state.editing) {
      state.tab = 'profile';
      finishQuiz();
    } else if (state.quizStep < QUESTION_COUNT) {
      state.quizStep += 1;
      goTo();
    } else {
      state.tab = 'home';
      ui.heroAnimated = false;
      track('quiz_complete');
      finishQuiz();
    }
  },

  'quiz-back'() {
    if (state.editing) {
      state.tab = 'profile';
      finishQuiz();
      return;
    }
    state.quizStep = Math.max(0, state.quizStep - 1);
    goTo();
  },

  'edit-answer'(value) {
    state.quizStep = Number(value);
    state.editing = true;
    state.onboarded = false;
    goTo();
  },

  tab(value) {
    state.tab = value;
    state.category = null;
    ui.confirmReset = false;
    goTo();
  },

  'open-category'(value) {
    state.category = value;
    pushHistory();
    goTo();
  },

  'show-free'() {
    state.tab = 'search';
    ui.searchScope = 'city';
    state.searchCategory = 'all';
    state.filters = { free: true };
    goTo();
  },

  back: goBack,
  close: goBack,

  open(value) {
    if (state.tab === 'search' && !state.category) rememberSearch(state.search);
    ui.openItem = value;
    pushHistory();
    render();
    document.querySelector('.sheet .x')?.focus();
  },

  save(value) {
    const step = findStep(value);
    if (step?.status === 'saved') {
      removeStep(value);
      toast(t('removed'));
    } else if (!step) {
      advanceStep(value, 'saved');
      toast(t('addedSaved'));
    }
    render();
  },

  contact(value, el) {
    const textarea = document.getElementById('message');
    if (el.dataset.wa && textarea) el.href = whatsappLink(el.dataset.wa, textarea.value);
    advanceStep(value, 'sent');
    track('contact_click');
    setTimeout(() => {
      render();
      notify(t('stepStarted'));
    }, 60);
    return true;
  },

  'add-question'(value, el) {
    const textarea = document.getElementById('message');
    if (!textarea || textarea.value.includes(value)) return;
    textarea.value = `${textarea.value.trim()} ${value}`;
    el.classList.add('used');
  },

  share(value) {
    const item = findItem(value);
    const phone = item.contact.phone || item.contact.wa;
    const lines = [
      localized(item, 'title'),
      [item.org, item.address, cityName(item.city)].filter(Boolean).join(', '),
      phone ? formatPhone(phone) : '',
    ].filter(Boolean);
    navigator.clipboard?.writeText(lines.join('\n')).then(() => toast(t('copied')), () => {});
  },

  'search-category'(value) {
    state.searchCategory = value;
    render();
  },

  'toggle-filter'(value) {
    state.filters[value] = !state.filters[value];
    render();
  },

  'reset-filters'() {
    state.searchCategory = 'all';
    state.filters = {};
    state.search = '';
    render();
  },

  'steps-tab'(value) {
    state.stepsTab = value;
    render();
  },

  'toggle-done'(value) {
    markStep(value, findStep(value).status === 'done' ? 'sent' : 'done');
  },

  'set-status'(value, el) {
    markStep(value, el.dataset.status);
  },

  'dismiss-celebrate'() {
    fx.innerHTML = '';
  },

  'toggle-cities'() {
    ui.showCities = true;
    render();
    document.getElementById('city-search')?.focus();
  },

  'set-scope'(value) {
    ui.searchScope = value;
    state.searchCategory = 'all';
    render();
  },

  'use-query'(value) {
    state.search = value;
    rememberSearch(value);
    render();
  },

  'clear-search'() {
    state.search = '';
    render();
    document.getElementById('search')?.focus();
  },

  'clear-recent'() {
    state.recentSearches = [];
    render();
  },

  'next-participant'() {
    startNextParticipant();
    resetAll();
    toast(t('test.started'));
    goTo();
  },

  'copy-report'() {
    navigator.clipboard?.writeText(report()).then(() => toast(t('test.copied')), () => {});
  },

  reset() {
    if (!ui.confirmReset) {
      ui.confirmReset = true;
      render();
      return;
    }
    ui.confirmReset = false;
    resetAll();
    goTo();
  },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (!handler) return;

  const keepDefault = handler(el.dataset.value, el);
  if (!keepDefault && el.tagName !== 'A') event.preventDefault();
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'search') {
    state.search = event.target.value;
    document.getElementById('results').innerHTML = searchResults();
    save();
  }
  if (event.target.id === 'city-search') {
    ui.cityQuery = event.target.value;
    document.getElementById('city-list').innerHTML = cityList();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && (ui.openItem || state.category)) goBack();
  if (event.key === 'Enter' && event.target.id === 'search') {
    rememberSearch(state.search);
    save();
    event.target.blur();
  }
});

window.addEventListener('popstate', closeTopLayer);
window.addEventListener('resize', fitHeroTitle);
document.fonts?.ready.then(fitHeroTitle);

function stylesReady() {
  const css = document.getElementById('app-css');
  if (css) css.rel = 'stylesheet';
  return new Promise((resolve) => {
    const check = () => (getComputedStyle(document.documentElement).getPropertyValue('--pri')
      ? resolve()
      : requestAnimationFrame(check));
    check();
    setTimeout(resolve, 4000);
  });
}

stylesReady().then(() => render());

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
return {  };
})();
})();
