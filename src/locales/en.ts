import type { UidLocale } from './types.js'

export const en: UidLocale = {
  code: 'en-US',
  common: {
    clear: 'Clear',
    close: 'Close',
    search: 'Search...',
    confirm: 'Confirm',
    cancel: 'Cancel',
    loading: 'Loading...',
    noResults: 'No results',
  },

  copy: {
    copy: 'Copy',
    copied: 'Copied',
  },

  select: {
    placeholder: 'Select...',
    noResults: 'No results',
  },

  combobox: {
    placeholder: 'Start typing...',
    noResults: 'No results',
    create: (label) => `+ Create "${label}"`,
  },

  datePicker: {
    placeholder: 'Select date',
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    weekdaysShort: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    dialog: 'Choose a date',
  },

  dateRangePicker: {
    placeholder: 'Select range',
    presetLast: (days) => `${days} days`,
    startTime: 'Start time',
    endTime: 'End time',
    dialog: 'Choose a date range',
  },

  timePicker: {
    placeholder: 'Select time',
    now: 'Now',
    confirm: 'OK',
    dialog: 'Choose a time',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
  },

  colorPicker: {
    placeholder: 'Pick a color',
    dialog: 'Choose a colour',
    saturation: 'Saturation and brightness',
    hue: 'Hue',
    alpha: 'Opacity',
    input: 'HEX, rgb() or hsl()',
  },

  numberInput: {
    increment: (step) => `Increase by ${step}`,
    decrement: (step) => `Decrease by ${step}`,
  },

  tagsInput: {
    remove: (label) => `Remove ${label}`,
  },

  treeView: {
    expand: 'Expand',
    collapse: 'Collapse',
  },

  treeSelect: {
    placeholder: 'Select...',
    removeTag: (label) => `Remove ${label}`,
  },

  fileUpload: {
    primaryText: 'Drop files or click to upload',
    secondaryText: 'Images and documents are supported',
    remove: (name) => `Remove ${name}`,
  },

  backTop: {
    label: 'Back to top',
  },

  tour: {
    next: 'Next',
    prev: 'Previous',
    finish: 'Done',
    skip: 'Skip',
  },

  rating: {
    label: (current, max) => `Rating ${current} of ${max}`,
    star: (n) => (n === 1 ? '1 star' : `${n} stars`),
  },

  mention: {
    noResults: 'No matches',
  },

  messageFeed: {
    today: 'Today',
    yesterday: 'Yesterday',
    newMessages: 'New messages',
  },

  modal: {
    close: 'Close',
  },

  drawer: {
    close: 'Close',
  },

  appLauncher: {
    label: 'Apps',
    customize: 'Customize',
    done: 'Done',
    empty: 'No apps yet',
    available: 'Available',
    add: 'Add',
    remove: 'Remove',
    moveUp: 'Move up',
    moveDown: 'Move down',
    required: 'Always shown',
    reset: 'Reset to defaults',
  },

  toast: {
    close: 'Close',
  },

  image: {
    preview: 'Open preview',
    error: 'Image failed to load',
  },

  media: {
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    seek: 'Seek',
    timeOf: (current, total) => `${current} of ${total}`,
    speed: 'Speed',
    normalSpeed: 'Normal',
    quality: 'Quality',
    audioTrack: 'Audio',
    auto: 'Auto',
    captions: 'Subtitles',
    captionsOff: 'Off',
    settings: 'Settings',
    fullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    pip: 'Picture in picture',
    exitPip: 'Exit picture in picture',
    live: 'Live',
    goLive: 'Go to live',
    next: 'Next track',
    prev: 'Previous track',
    playlist: 'Playlist',
    forward: (s) => `Forward ${s} seconds`,
    backward: (s) => `Back ${s} seconds`,
    chapter: 'Chapter',
    loading: 'Loading…',
    retry: 'Try again',
    errors: {
      aborted: 'Playback was aborted.',
      network: 'The media could not be loaded: network error.',
      decode: 'The media file is damaged or uses an unsupported encoding.',
      unsupported: 'This format is not supported by your browser.',
      mse: 'This browser cannot play streaming video (HLS).',
      manifest: 'The stream playlist could not be read.',
      encrypted: 'Encrypted streams of this kind are not supported.',
      codec: 'The stream uses a codec this browser cannot play.',
      unknown: 'The media could not be played.',
    },
  },

  breadcrumb: {
    showHidden: 'Show hidden breadcrumbs',
    label: 'Breadcrumb',
  },

  pagination: {
    first: 'First page',
    prev: 'Previous page',
    next: 'Next page',
    last: 'Last page',
    page: (n) => `Page ${n}`,
    pageSize: (n) => `${n} per page`,
    label: 'Pagination',
    cursorNav: 'Page navigation',
    back: 'Back',
    forward: 'Forward',
    loadMore: 'Show more',
    rowsPerPage: 'Rows per page:',
  },


  sidebar: {
    label: 'Sidebar',
    nav: 'Navigation',
  },

  reactions: {
    label: 'Reactions',
    add: 'Add a reaction',
    limit: (max: number) => `At most ${max} different reactions`,
    pill: (emoji: string, count: number, who: string) => `${emoji} ${count}: ${who}`,
  },

  emojiPicker: {
    label: 'Pick a reaction',
    search: 'Search emoji',
    categories: 'Categories',
    recent: 'Recent',
    empty: 'Nothing found',
    hint: '↑↓←→ move · ↵ pick · Esc close',
    skinTone: 'Skin tone',
    tones: ['No tone', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'],
    groups: {
      smileys: 'Smileys & emotion',
      people: 'People & body',
      nature: 'Animals & nature',
      food: 'Food & drink',
      travel: 'Travel & places',
      activities: 'Activities',
      objects: 'Objects',
      symbols: 'Symbols',
      flags: 'Flags',
    },
  },

  aiSuggestion: {
    private: 'only you see this',
    pending: 'The model is reading',
    edited: 'edited by you',
    field: 'Text · Markdown',
    revert: 'Revert',
    retry: 'Retry',
    code: (code) => `code: ${code}`,
  },
  diffView: {
    unchanged: (n) => `${n} unchanged ${n === 1 ? 'line' : 'lines'}`,
    added: 'added',
    deleted: 'deleted',
    truncated: 'There are more changes than shown: the rest is at the source.',
    fileTruncated: 'The file is shown in part.',
  },
  avatar: {
    presence: {
      online: 'online',
      away: 'away',
      dnd: 'do not disturb',
      call: 'in a call',
      offline: 'offline',
    },
  },

  tabBar: {
    label: 'Bottom navigation',
  },

  header: {
    nav: 'Main navigation',
  },

  pageHeader: {
    back: 'Back',
  },

  emptyState: {
    title: 'Nothing found',
  },

  errorState: {
    title: 'Something went wrong',
    notFoundTitle: 'Page not found',
    notFoundDescription: 'The page you are looking for does not exist or has been moved.',
    serverTitle: 'Server error',
    serverDescription: 'Something went wrong on the server. We are already working on it.',
    offlineTitle: 'No connection',
    offlineDescription: 'Check your internet connection and try again.',
  },

  wizard: {
    step: (n) => `Step ${n}`,
  },

  calendar: {
    today: 'Today',
    views: { day: 'Day', week: 'Week', month: 'Month', year: 'Year', agenda: 'Agenda' },
    allDay: 'All day',
    noEvents: 'No events',
    more: (n) => `+${n}`,
    monthsGenitive: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    weekdaysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    resize: 'Drag to change the end',
  },

  carousel: {
    prev: 'Previous',
    next: 'Next',
    position: (n, total) => `${n} of ${total}`,
    slide: (n) => `Slide ${n}`,
  },

  stepper: {
    label: (current, total) => `Steps (current: ${current} of ${total})`,
  },

  board: {
    label: 'Board',
    empty: 'Empty',
    wipExceeded: 'Work-in-progress limit exceeded',
    due: 'Due date',
    overdue: 'Overdue',
    assignee: (name) => `Assignee: ${name}`,

    dropHere: (title) => `Drop: → ${title}`,
    overWip: (limit) => `over the limit of ${limit}`,
  },

  kanban: {
    board: 'Board',
    source: 'Source',
    lock: 'Lock changes',
    unlock: 'Allow changes',
    addCard: 'Add a card',
    newCard: 'New card',
    editCard: 'Card',
    cardTitle: 'Title',
    column: 'Column',
    lane: 'Lane',
    tags: 'Tags',
    who: 'Assignee',
    due: 'Due',
    description: 'Description',
    extra: 'Other properties',
    priorityLabel: 'Priority',
    priority: { high: 'High', low: 'Low', none: 'Normal' },
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    filterTag: 'Filter by tag',
    everyone: 'Everyone',
    line: 'Line',
    addLane: 'Add a lane',
    renameLane: 'Rename the lane',
    removeLane: 'Remove the lane',
    laneName: 'Lane name',
    laneProblem: { empty: 'Enter a name', invalid: 'A lane name cannot contain , { or }', taken: 'There is already a lane with this name' },
    laneEmpty: 'The lane has no cards.',
    lastLane: 'This is the only lane: the board will have no lanes, its cards stay.',
    moveCardsTo: 'Move its cards to',
    images: 'Images',
    attachImage: 'Attach an image',
    uploading: 'Uploading…',
    uploadFailed: 'Could not upload the image',
    imageHint: 'Paste or drop images into the description',
    openOriginal: 'Open the original',
  },

  eventCalendar: {
    calendar: 'Calendar',
    source: 'Source',
    lock: 'Lock changes',
    unlock: 'Allow changes',
    addEvent: 'Event',
    newEvent: 'New event',
    event: 'Event',
    title: 'Title',
    allDay: 'All day',
    date: 'Date',
    endDate: 'Until date',
    start: 'Start',
    end: 'End',
    repeat: 'Repeat',
    freq: { none: 'Does not repeat', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' },
    every: 'Every',
    units: { daily: 'days', weekly: 'weeks', monthly: 'months', yearly: 'years' },
    onDays: 'On',
    monthMode: { day: 'Day of month', nth: 'Weekday', last: 'Last day' },
    dayOfMonth: 'Day',
    ordinals: { 1: 'First', 2: 'Second', 3: 'Third', 4: 'Fourth', [-1]: 'Last' },
    ends: 'Ends',
    endsMode: { never: 'Never', until: 'On a date', count: 'After' },
    times: 'Times',
    skipped: 'Skipped dates',
    scope: 'Change',
    scopeOne: 'This event only',
    scopeAll: 'The whole series',
    tags: 'Tags',
    where: 'Where',
    color: 'Colour',
    colorAuto: 'Automatic (by the first tag)',
    colors: { info: 'Blue', success: 'Green', warning: 'Yellow', danger: 'Red', purple: 'Purple', pink: 'Pink', orange: 'Orange', teal: 'Teal', gray: 'Gray' },
    extra: 'Other properties',
    line: 'Line',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    skip: 'Skip this date',
    weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    repeats: 'Repeats',
  },

  transfer: {
    available: 'Available',
    selected: 'Selected',
    moveRight: 'Move right',
    moveLeft: 'Move left',
  },

  sparkline: {
    summary: (first, last, points) => `Trend: from ${first} to ${last}, ${points} points`,
  },

  table: {
    empty: 'No data',
    selectAll: 'Select all',
    row: (id) => `Row ${id}`,
  },

  avatarGroup: {
    more: (n) => `+${n}`,
  },

  command: {
    placeholder: 'Search commands...',
    empty: 'Nothing found',
    label: 'Command palette',
  },

  anchor: {
    label: 'Contents',
  },

  markdown: {
    toc: 'On this page',
    note: 'Note',
    tip: 'Tip',
    important: 'Important',
    warning: 'Warning',
    caution: 'Caution',
    blockPending: 'Rendering…',
    blockError: 'Could not render this block',
    taskDone: 'Done',
    taskOpen: 'Not done',
  },

  heatmap: {
    summary: (n) => `Activity heatmap: ${n} events`,
    less: 'Less',
    more: 'More',
    matrixSummary: (rows, cols) => `Heatmap: ${rows} rows × ${cols} columns`,
    noData: 'No data',
  },

  chart: {
    summary: (series, points) => `Chart: ${series} series, ${points} ${points === 1 ? 'point' : 'points'}`,
    noData: 'No data',
    category: 'Category',
  },

  milestoneStrip: {
    label: 'Milestones',
    atRisk: 'at risk',
  },

  dashboardGrid: {
    label: 'Dashboard',
    item: (n) => `Item ${n}`,
    handleRole: 'movable item',
    handle: (title, x, y, w, h) => `Move ${title}: column ${x}, row ${y}, ${w} × ${h}`,
    resize: (title, w, h) => `Resize ${title}: ${w} × ${h}`,
    hint: 'Arrow keys move the item by one cell; Shift with arrow keys, or arrow keys on the resize corner, change its size.',
    dropHere: (w, h) => `Drop here · ${w} × ${h}`,
    moved: (title, x, y) => `${title} moved to column ${x}, row ${y}`,
    resized: (title, w, h) => `${title} resized to ${w} × ${h}`,
    cancelled: (title) => `${title}: move cancelled`,
  },

  codeInput: {
    label: 'Verification code',
    cell: (n, total) => `Character ${n} of ${total}`,
  },

  qrCode: {
    label: 'QR code',
  },

  validation: {
    value: 'value',
    required: (label) => `The ${label} field is required`,
    email: 'Enter a valid email',
    url: 'Enter a valid URL',
    numeric: 'Enter a number',
    integer: 'Enter a whole number',
    min: (n) => `At least ${n} characters`,
    max: (n) => `At most ${n} characters`,
    minValue: (n) => `The value must be at least ${n}`,
    maxValue: (n) => `The value must be at most ${n}`,
    regex: 'Invalid format',
    in: 'Choose an allowed value',
    sameAs: 'The values do not match',
    unknown: (rule) => `Validation failed: ${rule}`,
  },
}
