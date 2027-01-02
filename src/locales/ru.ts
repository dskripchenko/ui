import type { UidLocale } from './types.js'

export const ru: UidLocale = {
  code: 'ru-RU',
  common: {
    clear: 'Очистить',
    close: 'Закрыть',
    search: 'Поиск...',
    confirm: 'Подтвердить',
    cancel: 'Отмена',
    loading: 'Загрузка...',
    noResults: 'Ничего не найдено',
  },

  copy: {
    copy: 'Копировать',
    copied: 'Скопировано',
  },

  select: {
    placeholder: 'Выберите...',
    noResults: 'Ничего не найдено',
  },

  combobox: {
    placeholder: 'Начните вводить...',
    noResults: 'Ничего не найдено',
    create: (label) => `+ Создать «${label}»`,
  },

  datePicker: {
    placeholder: 'Выберите дату',
    months: [
      'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
    ],
    weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    prevMonth: 'Предыдущий месяц',
    nextMonth: 'Следующий месяц',
    dialog: 'Выбор даты',
  },

  dateRangePicker: {
    placeholder: 'Выберите диапазон',
    presetLast: (days) => `${days} дней`,
    startTime: 'Время начала',
    endTime: 'Время окончания',
    dialog: 'Выбор диапазона дат',
  },

  timePicker: {
    placeholder: 'Выберите время',
    now: 'Сейчас',
    confirm: 'Выбрать',
    dialog: 'Выбор времени',
    hours: 'Часы',
    minutes: 'Минуты',
    seconds: 'Секунды',
  },

  colorPicker: {
    placeholder: 'Выберите цвет',
    dialog: 'Выбор цвета',
    saturation: 'Насыщенность и яркость',
    hue: 'Оттенок',
    alpha: 'Прозрачность',
    input: 'HEX, rgb() или hsl()',
  },

  numberInput: {
    increment: (step) => `Увеличить на ${step}`,
    decrement: (step) => `Уменьшить на ${step}`,
  },

  tagsInput: {
    remove: (label) => `Удалить ${label}`,
  },

  treeView: {
    expand: 'Развернуть',
    collapse: 'Свернуть',
  },

  treeSelect: {
    placeholder: 'Выберите...',
    removeTag: (label) => `Удалить ${label}`,
  },

  fileUpload: {
    primaryText: 'Перетащите файлы или нажмите для выбора',
    secondaryText: 'Поддерживаются изображения, документы',
    remove: (name) => `Удалить ${name}`,
  },

  backTop: {
    label: 'Наверх',
  },

  tour: {
    next: 'Далее',
    prev: 'Назад',
    finish: 'Готово',
    skip: 'Пропустить',
  },

  rating: {
    label: (current, max) => `Оценка ${current} из ${max}`,
    star: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'звезда' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'звезды' : 'звёзд'}`,
  },

  mention: {
    noResults: 'Никого не найдено',
  },

  messageFeed: {
    today: 'Сегодня',
    yesterday: 'Вчера',
    newMessages: 'Новые сообщения',
  },

  modal: {
    close: 'Закрыть',
  },

  drawer: {
    close: 'Закрыть',
  },

  appLauncher: {
    label: 'Приложения',
    customize: 'Настроить',
    done: 'Готово',
    empty: 'Пока нет приложений',
    available: 'Доступные',
    add: 'Добавить',
    remove: 'Убрать',
    moveUp: 'Выше',
    moveDown: 'Ниже',
    required: 'Всегда в панели',
    reset: 'Сбросить по умолчанию',
  },

  toast: {
    close: 'Закрыть',
  },

  image: {
    preview: 'Открыть просмотр',
    error: 'Не удалось загрузить изображение',
  },

  media: {
    play: 'Воспроизвести',
    pause: 'Пауза',
    replay: 'Воспроизвести снова',
    mute: 'Выключить звук',
    unmute: 'Включить звук',
    volume: 'Громкость',
    seek: 'Перемотка',
    timeOf: (current, total) => `${current} из ${total}`,
    speed: 'Скорость',
    normalSpeed: 'Обычная',
    quality: 'Качество',
    audioTrack: 'Аудиодорожка',
    auto: 'Авто',
    captions: 'Субтитры',
    captionsOff: 'Выкл.',
    settings: 'Настройки',
    fullscreen: 'Во весь экран',
    exitFullscreen: 'Выйти из полноэкранного режима',
    pip: 'Картинка в картинке',
    exitPip: 'Выйти из режима «картинка в картинке»',
    live: 'Эфир',
    goLive: 'Перейти к эфиру',
    next: 'Следующий трек',
    prev: 'Предыдущий трек',
    playlist: 'Плейлист',
    forward: (s) => `Вперёд на ${s} с`,
    backward: (s) => `Назад на ${s} с`,
    chapter: 'Глава',
    loading: 'Загрузка…',
    retry: 'Повторить',
    errors: {
      aborted: 'Воспроизведение прервано.',
      network: 'Не удалось загрузить медиафайл: ошибка сети.',
      decode: 'Файл повреждён или закодирован неподдерживаемым способом.',
      unsupported: 'Этот формат не поддерживается браузером.',
      mse: 'Браузер не умеет воспроизводить потоковое видео (HLS).',
      manifest: 'Не удалось прочитать плейлист потока.',
      encrypted: 'Такие зашифрованные потоки не поддерживаются.',
      codec: 'Поток закодирован кодеком, который браузер не воспроизводит.',
      unknown: 'Не удалось воспроизвести медиафайл.',
    },
  },

  breadcrumb: {
    showHidden: 'Показать скрытые разделы',
    label: 'Навигация',
  },

  pagination: {
    first: 'Первая страница',
    prev: 'Предыдущая страница',
    next: 'Следующая страница',
    last: 'Последняя страница',
    page: (n) => `Страница ${n}`,
    pageSize: (n) => `${n} на странице`,
    label: 'Пагинация',
    cursorNav: 'Навигация по страницам',
    back: 'Назад',
    forward: 'Вперёд',
    loadMore: 'Показать ещё',
    rowsPerPage: 'Строк на странице:',
  },


  sidebar: {
    label: 'Боковая навигация',
    nav: 'Навигация',
  },

  reactions: {
    label: 'Реакции',
    add: 'Добавить реакцию',
    limit: (max: number) => `Не больше ${max} разных реакций`,
    pill: (emoji: string, count: number, who: string) => `${emoji} ${count}: ${who}`,
  },

  emojiPicker: {
    label: 'Выбор реакции',
    search: 'Поиск эмодзи',
    categories: 'Категории',
    recent: 'Недавние',
    empty: 'Ничего не нашлось',
    hint: '↑↓←→ выбор · ↵ поставить · Esc закрыть',
    skinTone: 'Оттенок кожи',
    tones: ['Без оттенка', 'Светлый', 'Средне-светлый', 'Средний', 'Средне-тёмный', 'Тёмный'],
    groups: {
      smileys: 'Смайлы и эмоции',
      people: 'Люди и жесты',
      nature: 'Животные и природа',
      food: 'Еда и напитки',
      travel: 'Путешествия и места',
      activities: 'Занятия',
      objects: 'Предметы',
      symbols: 'Символы',
      flags: 'Флаги',
    },
  },

  aiSuggestion: {
    private: 'видно только вам',
    pending: 'Модель читает',
    edited: 'текст поправлен вами',
    field: 'Текст · Markdown',
    revert: 'Вернуть как было',
    retry: 'Повторить',
    code: (code) => `код: ${code}`,
  },
  diffView: {
    unchanged: (n) => {
      const m10 = n % 10
      const m100 = n % 100
      const word = m10 === 1 && m100 !== 11 ? 'строка' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'строки' : 'строк'
      return `${n} ${word} без изменений`
    },
    added: 'добавлено',
    deleted: 'удалено',
    truncated: 'Изменений больше, чем показано: остальное — у источника.',
    fileTruncated: 'Файл показан не полностью.',
  },
  avatar: {
    presence: {
      online: 'в сети',
      away: 'отошёл',
      dnd: 'не беспокоить',
      call: 'в созвоне',
      offline: 'не в сети',
    },
  },

  tabBar: {
    label: 'Нижняя навигация',
  },

  header: {
    nav: 'Основная навигация',
  },

  pageHeader: {
    back: 'Назад',
  },

  emptyState: {
    title: 'Ничего не найдено',
  },

  errorState: {
    title: 'Что-то пошло не так',
    notFoundTitle: 'Страница не найдена',
    notFoundDescription: 'Запрашиваемая страница не существует или была перемещена.',
    serverTitle: 'Ошибка сервера',
    serverDescription: 'На сервере произошла ошибка. Мы уже работаем над исправлением.',
    offlineTitle: 'Нет соединения',
    offlineDescription: 'Проверьте подключение к интернету и попробуйте снова.',
  },

  wizard: {
    step: (n) => `Шаг ${n}`,
  },

  calendar: {
    today: 'Сегодня',
    views: { day: 'День', week: 'Неделя', month: 'Месяц', year: 'Год', agenda: 'Повестка' },
    allDay: 'Весь день',
    noEvents: 'Событий нет',
    more: (n) => `+${n}`,
    monthsGenitive: [
      'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
      'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
    ],
    weekdaysLong: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
    resize: 'Потяните, чтобы изменить окончание',
  },

  carousel: {
    prev: 'Предыдущий',
    next: 'Следующий',
    position: (n, total) => `${n} из ${total}`,
    slide: (n) => `Слайд ${n}`,
  },

  stepper: {
    label: (current, total) => `Шаги (текущий: ${current} из ${total})`,
  },

  board: {
    label: 'Доска',
    empty: 'Пусто',
    wipExceeded: 'Превышен лимит незавершённой работы',
    due: 'Срок',
    overdue: 'Просрочено',
    assignee: (name) => `Исполнитель: ${name}`,

    dropHere: (title) => `Отпустите: → ${title}`,
    overWip: (limit) => `сверх лимита ${limit}`,
  },

  kanban: {
    board: 'Доска',
    source: 'Исходник',
    lock: 'Запретить изменения',
    unlock: 'Разрешить изменения',
    addCard: 'Добавить карточку',
    newCard: 'Новая карточка',
    editCard: 'Карточка',
    cardTitle: 'Заголовок',
    column: 'Колонка',
    lane: 'Дорожка',
    tags: 'Теги',
    who: 'Исполнитель',
    due: 'Срок',
    description: 'Описание',
    extra: 'Другие свойства',
    priorityLabel: 'Приоритет',
    priority: { high: 'Высокий', low: 'Низкий', none: 'Обычный' },
    save: 'Сохранить',
    cancel: 'Отмена',
    delete: 'Удалить',
    filterTag: 'Фильтр по тегу',
    everyone: 'Все исполнители',
    line: 'Строка',
    addLane: 'Добавить дорожку',
    renameLane: 'Переименовать дорожку',
    removeLane: 'Удалить дорожку',
    laneName: 'Название дорожки',
    laneProblem: { empty: 'Введите название', invalid: 'В названии дорожки не может быть , { или }', taken: 'Дорожка с таким названием уже есть' },
    laneEmpty: 'В дорожке нет карточек.',
    lastLane: 'Это единственная дорожка: доска останется без дорожек, карточки сохранятся.',
    moveCardsTo: 'Перенести её карточки в',
    images: 'Изображения',
    attachImage: 'Прикрепить изображение',
    uploading: 'Загрузка…',
    uploadFailed: 'Не удалось загрузить изображение',
    imageHint: 'Вставьте или перетащите изображения в описание',
    openOriginal: 'Открыть оригинал',
  },

  eventCalendar: {
    calendar: 'Календарь',
    source: 'Исходник',
    lock: 'Запретить изменения',
    unlock: 'Разрешить изменения',
    addEvent: 'Событие',
    newEvent: 'Новое событие',
    event: 'Событие',
    title: 'Название',
    allDay: 'Весь день',
    date: 'Дата',
    endDate: 'По дату',
    start: 'Начало',
    end: 'Конец',
    repeat: 'Повтор',
    freq: { none: 'Не повторять', daily: 'Каждый день', weekly: 'Каждую неделю', monthly: 'Каждый месяц', yearly: 'Каждый год' },
    every: 'Раз в',
    units: { daily: 'дн.', weekly: 'нед.', monthly: 'мес.', yearly: 'г.' },
    onDays: 'По дням',
    monthMode: { day: 'Число месяца', nth: 'День недели', last: 'Последний день' },
    dayOfMonth: 'Число',
    ordinals: { 1: 'Первый', 2: 'Второй', 3: 'Третий', 4: 'Четвёртый', [-1]: 'Последний' },
    ends: 'Окончание',
    endsMode: { never: 'Без конца', until: 'До даты', count: 'Число повторов' },
    times: 'Раз',
    skipped: 'Пропущенные даты',
    scope: 'Изменить',
    scopeOne: 'Только это событие',
    scopeAll: 'Всю серию',
    tags: 'Теги',
    where: 'Место',
    color: 'Цвет',
    colorAuto: 'Автоматически (по первому тегу)',
    colors: { info: 'Синий', success: 'Зелёный', warning: 'Жёлтый', danger: 'Красный', purple: 'Фиолетовый', pink: 'Розовый', orange: 'Оранжевый', teal: 'Бирюзовый', gray: 'Серый' },
    extra: 'Другие свойства',
    line: 'Строка',
    save: 'Сохранить',
    cancel: 'Отмена',
    delete: 'Удалить',
    skip: 'Пропустить эту дату',
    weekdays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    repeats: 'Повторяется',
  },

  transfer: {
    available: 'Доступно',
    selected: 'Выбрано',
    moveRight: 'Перенести вправо',
    moveLeft: 'Перенести влево',
  },

  sparkline: {
    summary: (first, last, points) => `Тренд: с ${first} до ${last}, ${points} точек`,
  },

  table: {
    empty: 'Нет данных',
    selectAll: 'Выделить всё',
    row: (id) => `Строка ${id}`,
  },

  avatarGroup: {
    more: (n) => `Ещё ${n}`,
  },

  command: {
    placeholder: 'Поиск команд...',
    empty: 'Ничего не найдено',
    label: 'Палитра команд',
  },

  anchor: {
    label: 'Содержание',
  },

  markdown: {
    toc: 'На этой странице',
    note: 'Примечание',
    tip: 'Совет',
    important: 'Важно',
    warning: 'Внимание',
    caution: 'Осторожно',
    blockPending: 'Отрисовка…',
    blockError: 'Не удалось отрисовать блок',
    taskDone: 'Выполнено',
    taskOpen: 'Не выполнено',
  },

  heatmap: {
    summary: (n) => `Тепловая карта активности: ${n} событий`,
    less: 'Меньше',
    more: 'Больше',
    matrixSummary: (rows, cols) => `Тепловая карта: ${rows} строк × ${cols} столбцов`,
    noData: 'Нет данных',
  },

  chart: {
    summary: (series, points) => `График: рядов — ${series}, точек — ${points}`,
    noData: 'Нет данных',
    category: 'Категория',
  },

  milestoneStrip: {
    label: 'Вехи',
    atRisk: 'под угрозой',
  },

  dashboardGrid: {
    label: 'Панель',
    item: (n) => `Элемент ${n}`,
    handleRole: 'перемещаемый элемент',
    handle: (title, x, y, w, h) => `Переместить «${title}»: столбец ${x}, строка ${y}, ${w} × ${h}`,
    resize: (title, w, h) => `Изменить размер «${title}»: ${w} × ${h}`,
    hint: 'Стрелки перемещают элемент на одну клетку; Shift со стрелками или стрелки на угле размера меняют его размер.',
    dropHere: (w, h) => `Отпустите здесь · ${w} × ${h}`,
    moved: (title, x, y) => `«${title}» перемещён: столбец ${x}, строка ${y}`,
    resized: (title, w, h) => `«${title}»: новый размер ${w} × ${h}`,
    cancelled: (title) => `«${title}»: перемещение отменено`,
  },

  codeInput: {
    label: 'Код подтверждения',
    cell: (n, total) => `Символ ${n} из ${total}`,
  },

  qrCode: {
    label: 'QR-код',
  },

  validation: {
    value: 'значение',
    required: (label) => `Поле «${label}» обязательно`,
    email: 'Введите корректный email',
    url: 'Введите корректный URL',
    numeric: 'Введите число',
    integer: 'Введите целое число',
    min: (n) => `Минимум ${n} символов`,
    max: (n) => `Максимум ${n} символов`,
    minValue: (n) => `Значение не менее ${n}`,
    maxValue: (n) => `Значение не более ${n}`,
    regex: 'Неверный формат',
    in: 'Выберите допустимое значение',
    sameAs: 'Значения не совпадают',
    unknown: (rule) => `Ошибка валидации: ${rule}`,
  },
}
