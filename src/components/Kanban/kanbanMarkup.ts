/**
 * The kanban markup:
 *
 *   # Board title
 *   lanes: Payments, Refunds
 *
 *   ## Column {wip: 3}
 *   - Card title #tag !high {lane: Payments, who: Anna, due: 2026-11-15}
 *     Description, indented.
 *
 * Parsing keeps each column's and card's line range, so an edit (moving a
 * card, changing one) rewrites only its own lines and leaves comments, blank
 * lines and the rest of the text as they were.
 */

// ---- properties in braces

/**
 * `{key: value, flag, list: a, b}` — the properties at the end of a kanban
 * card, column or calendar event line. A part without a colon is a flag
 * (`done`) when it reads like a name, otherwise the next item of the
 * previous value (`except: 2026-11-30, 2026-12-07`). Flags map to ''.
 */
export type MarkupProps = Map<string, string>

const NAME = /^[A-Za-z][\w-]*$/

export function parseMarkupProps(inner: string): MarkupProps {
  const props: MarkupProps = new Map()
  let last: string | null = null
  for (const raw of inner.split(',')) {
    const part = raw.trim()
    if (part === '') continue
    const colon = part.indexOf(':')
    const key = colon > 0 ? part.slice(0, colon).trim() : ''
    if (colon > 0 && NAME.test(key)) {
      last = key
      props.set(key, part.slice(colon + 1).trim())
      continue
    }
    if (last !== null && props.get(last) !== '' && !NAME.test(part)) {
      props.set(last, `${props.get(last)}, ${part}`)
      continue
    }
    props.set(part, '')
    last = part
  }
  return props
}

export function serializeMarkupProps(props: MarkupProps): string {
  if (props.size === 0) return ''
  return `{${[...props].map(([k, v]) => (v === '' ? k : `${k}: ${v}`)).join(', ')}}`
}

/** `Title {a: 1, b}` → the text and its props (the braces at the end of a line). */
export function splitMarkupProps(text: string): { text: string; props: MarkupProps } {
  const m = /\{([^{}]*)\}\s*$/.exec(text)
  if (!m) return { text: text.trim(), props: new Map() }
  return { text: text.slice(0, m.index).trim(), props: parseMarkupProps(m[1]) }
}

// ---- the board

export type KanbanPriority = 'high' | 'low'

export interface KanbanCard {
  id: string
  title: string
  tags: string[]
  priority: KanbanPriority | null
  props: MarkupProps
  description: string
  /** Lines of the card: its own line and the description under it. */
  start: number
  end: number
}

export interface KanbanColumn {
  id: string
  title: string
  props: MarkupProps
  wip: number | null
  done: boolean
  cards: KanbanCard[]
  start: number
  end: number
}

export interface KanbanProblem {
  line: number
  message: string
}

export interface KanbanDoc {
  title: string | null
  settings: MarkupProps
  /** The line of the `# title` (0-based), or null. */
  titleLine: number | null
  /** The line of each setting (0-based); the last one for a repeated key. */
  settingLines: Map<string, number>
  lanes: string[]
  tagTones: Record<string, string>
  columns: KanbanColumn[]
  problems: KanbanProblem[]
}

const COLUMN = /^##\s+(.*)$/
const TITLE = /^#\s+(.*)$/
const CARD = /^[-*]\s+(.*)$/
const SETTING = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/
const INDENT = /^(\t| {2,})/

function list(value: string | undefined): string[] {
  return (value ?? '').split(',').map((s) => s.trim()).filter(Boolean)
}

function parseCardLine(text: string): Pick<KanbanCard, 'title' | 'tags' | 'priority' | 'props'> {
  const { text: rest, props } = splitMarkupProps(text)
  const tags: string[] = []
  let priority: KanbanPriority | null = null
  const title = rest
    .replace(/(^|\s)#([\p{L}\p{N}_-]+)/gu, (_, sp: string, tag: string) => {
      tags.push(tag)
      return sp
    })
    .replace(/(^|\s)!(high|low)\b/g, (_, sp: string, p: KanbanPriority) => {
      priority = p
      return sp
    })
    .replace(/\s{2,}/g, ' ')
    .trim()
  return { title, tags, priority, props }
}

export function parseKanban(source: string): KanbanDoc {
  const lines = source.split(/\r?\n/)
  const doc: KanbanDoc = { title: null, settings: new Map(), titleLine: null, settingLines: new Map(), lanes: [], tagTones: {}, columns: [], problems: [] }
  let column: KanbanColumn | null = null
  let card: KanbanCard | null = null
  let cardCount = 0
  let inComment = false
  const closeCard = (): void => {
    card = null
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (inComment) {
      if (trimmed.includes('-->')) inComment = false
      continue
    }
    if (trimmed.startsWith('<!--')) {
      if (!trimmed.includes('-->')) inComment = true
      continue
    }
    if (card && (INDENT.test(line) || trimmed === '')) {
      if (trimmed !== '') {
        const c: KanbanCard = card
        c.description += (c.description ? '\n' : '') + line.replace(INDENT, '')
        c.end = i
        if (column) column.end = i
      }
      continue
    }
    if (trimmed === '') continue
    closeCard()
    let m = COLUMN.exec(trimmed)
    if (m) {
      const { text, props } = splitMarkupProps(m[1])
      const wip = Number(props.get('wip'))
      column = {
        id: `col-${doc.columns.length}`,
        title: text,
        props,
        wip: Number.isFinite(wip) && wip > 0 ? wip : null,
        done: props.has('done'),
        cards: [],
        start: i,
        end: i,
      }
      doc.columns.push(column)
      continue
    }
    m = CARD.exec(trimmed)
    if (m && !INDENT.test(line)) {
      if (!column) {
        doc.problems.push({ line: i + 1, message: 'A card before the first column (## Column)' })
        continue
      }
      card = { id: `card-${cardCount++}`, ...parseCardLine(m[1]), description: '', start: i, end: i }
      column.cards.push(card)
      column.end = i
      continue
    }
    if (!column) {
      m = TITLE.exec(trimmed)
      if (m && doc.title === null) {
        doc.title = m[1].trim()
        doc.titleLine = i
        continue
      }
      m = SETTING.exec(trimmed)
      if (m) {
        doc.settings.set(m[1], m[2].trim())
        doc.settingLines.set(m[1], i)
        continue
      }
    }
    doc.problems.push({ line: i + 1, message: column ? 'Not a card: a card starts with "- "' : 'Not a setting: "key: value" before the first column' })
  }
  doc.lanes = list(doc.settings.get('lanes') ?? undefined)
  for (const pair of list(doc.settings.get('tags') ?? undefined)) {
    const [tag, tone] = pair.split('=').map((s) => s.trim())
    if (tag && tone) doc.tagTones[tag] = tone
  }
  return doc
}

export interface KanbanCardFields {
  title: string
  tags?: string[]
  priority?: KanbanPriority | null
  props?: MarkupProps
  description?: string
}

/** A card as markup lines: its own line, then the description indented under it. */
export function serializeKanbanCard(card: KanbanCardFields): string[] {
  let line = `- ${card.title.trim()}`
  for (const tag of card.tags ?? []) line += ` #${tag}`
  if (card.priority) line += ` !${card.priority}`
  const props = serializeMarkupProps(card.props ?? new Map())
  if (props) line += ` ${props}`
  const out = [line]
  for (const d of (card.description ?? '').split('\n')) if (d.trim() !== '' || out.length > 1) out.push(d.trim() === '' ? '' : `  ${d}`)
  while (out.length > 1 && out[out.length - 1] === '') out.pop()
  return out
}

function findCard(doc: KanbanDoc, id: string): { column: KanbanColumn; card: KanbanCard; index: number } {
  for (const column of doc.columns) {
    const index = column.cards.findIndex((c) => c.id === id)
    if (index >= 0) return { column, card: column.cards[index], index }
  }
  throw new Error(`No card ${id}`)
}

function findColumn(doc: KanbanDoc, id: string): KanbanColumn {
  const column = doc.columns.find((c) => c.id === id)
  if (!column) throw new Error(`No column ${id}`)
  return column
}

/** Where a new last card of the column goes: after its last line. */
function columnEnd(column: KanbanColumn): number {
  return column.end + 1
}

function splice(source: string, start: number, remove: number, insert: string[]): string {
  const lines = source.split(/\r?\n/)
  lines.splice(start, remove, ...insert)
  return lines.join('\n')
}

/** Moves a card into a column, before another card or (null) to its end; `lane` changes its swimlane. */
export function moveKanbanCard(source: string, cardId: string, toColumnId: string, beforeCardId: string | null, lane?: string | null): string {
  const doc = parseKanban(source)
  const { card } = findCard(doc, cardId)
  const target = findColumn(doc, toColumnId)
  let block = source.split(/\r?\n/).slice(card.start, card.end + 1)
  if (lane !== undefined) {
    const props = new Map(card.props)
    if (lane) props.set('lane', lane)
    else props.delete('lane')
    block = [serializeKanbanCard({ ...card, props })[0], ...block.slice(1)]
  }
  let at = beforeCardId ? findCard(doc, beforeCardId).card.start : columnEnd(target)
  if (beforeCardId === cardId) return source
  const lines = source.split(/\r?\n/)
  lines.splice(card.start, card.end - card.start + 1)
  if (at > card.start) at -= card.end - card.start + 1
  lines.splice(at, 0, ...block)
  return lines.join('\n')
}

export function addKanbanCard(source: string, columnId: string, card: KanbanCardFields): string {
  const doc = parseKanban(source)
  return splice(source, columnEnd(findColumn(doc, columnId)), 0, serializeKanbanCard(card))
}

export function updateKanbanCard(source: string, cardId: string, card: KanbanCardFields): string {
  const doc = parseKanban(source)
  const found = findCard(doc, cardId).card
  return splice(source, found.start, found.end - found.start + 1, serializeKanbanCard(card))
}

export function removeKanbanCard(source: string, cardId: string): string {
  const doc = parseKanban(source)
  const found = findCard(doc, cardId).card
  return splice(source, found.start, found.end - found.start + 1, [])
}

export function addKanbanColumn(source: string, title: string): string {
  const trimmed = source.replace(/\s+$/, '')
  return `${trimmed}${trimmed ? '\n\n' : ''}## ${title.trim()}\n`
}

// ---- swimlanes

/**
 * The lane a card is drawn in: its `lane` when the board has that lane,
 * otherwise the first one (a card without `lane`, or with one the `lanes:`
 * setting does not name, belongs to the first lane); null on a board without
 * lanes.
 */
export function kanbanCardLane(doc: KanbanDoc, card: KanbanCard): string | null {
  if (doc.lanes.length === 0) return null
  const lane = card.props.get('lane')
  return lane !== undefined && doc.lanes.includes(lane) ? lane : (doc.lanes[0] ?? null)
}

/** Why a name cannot be a lane: empty, has a character the markup uses (`,`, `{`, `}`), or another lane has it. */
export type KanbanLaneNameProblem = 'empty' | 'invalid' | 'taken'

/** Checks a lane's new name; `current` is the lane being renamed (keeping its own name is fine). */
export function kanbanLaneNameProblem(doc: KanbanDoc, name: string, current?: string): KanbanLaneNameProblem | null {
  const n = name.trim()
  if (n === '') return 'empty'
  if (/[,{}\r\n]/.test(n)) return 'invalid'
  if (n !== current && doc.lanes.includes(n)) return 'taken'
  return null
}

function checkLaneName(doc: KanbanDoc, name: string, current?: string): string {
  const problem = kanbanLaneNameProblem(doc, name, current)
  if (problem) throw new Error(`Not a lane name (${problem}): "${name}"`)
  return name.trim()
}

function checkLane(doc: KanbanDoc, lane: string): void {
  if (!doc.lanes.includes(lane)) throw new Error(`No lane ${lane}`)
}

/** A card's own line with other properties: only the `{…}` at its end changes, the title stays as written. */
function withLineProps(line: string, props: MarkupProps): string {
  const m = /\s*\{[^{}]*\}\s*$/.exec(line)
  const head = m ? line.slice(0, m.index) : line.replace(/\s+$/, '')
  const braces = serializeMarkupProps(props)
  return braces ? `${head} ${braces}` : head
}

function setCardLane(lines: string[], card: KanbanCard, lane: string | null): void {
  const props = new Map(card.props)
  if (lane === null) props.delete('lane')
  else props.set('lane', lane)
  lines[card.start] = withLineProps(lines[card.start] ?? '', props)
}

/**
 * Writes the `lanes:` setting in place; adds it after the title and the
 * other settings when the board has none, removes it when no lane is left.
 * Goes last: adding or removing the line shifts the lines below it.
 */
function writeLanes(lines: string[], doc: KanbanDoc, lanes: string[]): void {
  const at = doc.settingLines.get('lanes')
  if (at !== undefined) {
    if (lanes.length === 0) lines.splice(at, 1)
    else lines[at] = `${/^\s*/.exec(lines[at] ?? '')?.[0] ?? ''}lanes: ${lanes.join(', ')}`
    return
  }
  if (lanes.length === 0) return
  const after = Math.max(-1, doc.titleLine ?? -1, ...doc.settingLines.values())
  const insert = [`lanes: ${lanes.join(', ')}`]
  // At the very top, a blank line keeps it apart from what follows.
  if (after === -1 && (lines[0] ?? '').trim() !== '') insert.push('')
  lines.splice(after + 1, 0, ...insert)
}

function allCards(doc: KanbanDoc): KanbanCard[] {
  return doc.columns.flatMap((c) => c.cards)
}

/**
 * Adds a lane after the others. On a board without lanes this writes the
 * `lanes:` setting, and every card (none has a lane yet) is in the new lane,
 * the first one. Throws on a name `kanbanLaneNameProblem` refuses.
 */
export function addKanbanLane(source: string, name: string): string {
  const doc = parseKanban(source)
  const lane = checkLaneName(doc, name)
  const lines = source.split(/\r?\n/)
  writeLanes(lines, doc, [...doc.lanes, lane])
  return lines.join('\n')
}

/**
 * Renames a lane: in the `lanes:` setting and in every card whose `lane` is
 * it. Cards without `lane` (in the first lane) stay as they are. Throws when
 * there is no such lane or the new name is refused.
 */
export function renameKanbanLane(source: string, from: string, to: string): string {
  const doc = parseKanban(source)
  checkLane(doc, from)
  const next = checkLaneName(doc, to, from)
  if (next === from) return source
  const lines = source.split(/\r?\n/)
  for (const card of allCards(doc)) if (card.props.get('lane') === from) setCardLane(lines, card, next)
  writeLanes(lines, doc, doc.lanes.map((l) => (l === from ? next : l)))
  return lines.join('\n')
}

/**
 * Removes a lane. A lane with cards needs `moveTo`, another lane its cards go
 * to (a card that would land there anyway is not touched); without it the
 * call throws, so no card is lost silently. Removing the only lane removes
 * the `lanes:` setting and its cards' `lane`: the board has no lanes again.
 */
export function removeKanbanLane(source: string, name: string, moveTo?: string | null): string {
  const doc = parseKanban(source)
  checkLane(doc, name)
  const rest = doc.lanes.filter((l) => l !== name)
  const lines = source.split(/\r?\n/)
  const cards = allCards(doc)
  if (rest.length === 0) {
    for (const card of cards) if (card.props.get('lane') === name) setCardLane(lines, card, null)
  } else {
    const inLane = cards.filter((card) => kanbanCardLane(doc, card) === name)
    if (inLane.length > 0) {
      if (moveTo === undefined || moveTo === null) throw new Error(`Lane ${name} has cards: name a lane to move them to`)
      if (!rest.includes(moveTo)) throw new Error(`No lane ${moveTo} to move the cards to`)
      for (const card of inLane) {
        const own = card.props.get('lane')
        // Without the lane, a card with no known lane falls into the first of the rest.
        const lands = own !== undefined && own !== name && rest.includes(own) ? own : rest[0]
        if (lands === moveTo && own !== name) continue
        setCardLane(lines, card, moveTo)
      }
    }
  }
  writeLanes(lines, doc, rest)
  return lines.join('\n')
}

// ---- card titles and descriptions

const escapeHtml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const SAFE_LINK = /^(https?:|mailto:|\/|#)/i

/**
 * A bare address's end: punctuation that closes a sentence is not part of
 * it, nor a `)` without its `(` (an address in parentheses).
 */
function trimBareUrl(url: string): [url: string, tail: string] {
  let end = url.length
  while (end > 0) {
    const ch = url[end - 1] ?? ''
    if (/[.,;:!?'*_~]/.test(ch)) {
      end--
      continue
    }
    if (ch === ')') {
      const head = url.slice(0, end)
      if ((head.match(/\(/g) ?? []).length < (head.match(/\)/g) ?? []).length) {
        end--
        continue
      }
    }
    break
  }
  return [url.slice(0, end), url.slice(end)]
}

const emphasis = (s: string): string =>
  s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')

/**
 * A card title's inline markdown as HTML: links (`[text](url)` and bare
 * `http(s)://` addresses), code, bold, italics. The text is escaped first; a
 * link goes only to `http(s)`, `mailto`, `/` or `#`.
 */
export function kanbanInlineMarkdown(text: string): string {
  const slots: string[] = []
  const stash = (html: string): string => `\u0000${slots.push(html) - 1}\u0000`
  const link = (label: string, url: string): string => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
  const code = (s: string): string => s.replace(/`([^`]+)`/g, '<code>$1</code>')
  const out = escapeHtml(text.replace(/\u0000/g, '')).replace(
    /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\bhttps?:\/\/(?:(?!&lt;|&gt;|&quot;)\S)+/gi,
    (m: string, inCode?: string, label?: string, url?: string) => {
      if (inCode !== undefined) return stash(`<code>${inCode}</code>`)
      if (label !== undefined) return stash(link(emphasis(code(label)), SAFE_LINK.test(url ?? '') ? (url ?? '#') : '#'))
      const [bare, tail] = trimBareUrl(m)
      return stash(link(bare, bare)) + tail
    },
  )
  return emphasis(out).replace(/\u0000(\d+)\u0000/g, (_, i: string) => slots[Number(i)] ?? '')
}

/** Code fences, code spans, links, images, `[[wiki links]]` and `<…>`: places where an address is not bare. */
const NOT_BARE = /(`+)[^`]*?\1|!?\[\[[^\]\n]*\]\]|!?\[[^\]\n]*\]\([^)\n]*\)|<[^>\n]*>/g
const BARE_URL = /\bhttps?:\/\/[^\s<>"]+/gi
const FENCE = /^\s*(```|~~~)/

/** Calls `fn` on each part of each line outside code fences. */
function mapOutsideFences(markdown: string, fn: (line: string) => string): string {
  let fence: string | null = null
  return markdown
    .split('\n')
    .map((line) => {
      const m = FENCE.exec(line)
      if (m) {
        if (fence === null) fence = m[1] ?? null
        else if (fence === m[1]) fence = null
        return line
      }
      return fence === null ? fn(line) : line
    })
    .join('\n')
}

/** Splits a line into the parts where an address may be bare and the parts where it is not. */
function mapBareParts(line: string, fn: (part: string) => string): string {
  let out = ''
  let last = 0
  for (const m of line.matchAll(NOT_BARE)) {
    out += fn(line.slice(last, m.index)) + m[0]
    last = (m.index ?? 0) + m[0].length
  }
  return out + fn(line.slice(last))
}

/**
 * A description with its bare `http(s)://` addresses written as markdown
 * links, so they render as links. Addresses in code, in links and images,
 * in `<…>` are left alone. The text of the link is escaped so the address is
 * shown as it is (no emphasis from `_` or `*` in it).
 */
export function kanbanAutolink(markdown: string): string {
  return mapOutsideFences(markdown, (line) =>
    mapBareParts(line, (part) =>
      part.replace(BARE_URL, (m) => {
        const [url, tail] = trimBareUrl(m)
        const label = url.replace(/[\\`*_[\]#~=$|!<>]/g, '\\$&')
        return `[${label}](<${url}>)${tail}`
      }),
    ),
  )
}

/** An image in a card's description. */
export interface KanbanImage {
  alt: string
  url: string
}

const IMAGE = /!\[([^\]\n]*)\]\((?:<([^>\n]*)>|([^)\s]+))(?:\s+"[^"\n]*")?\)/g

/**
 * The `![alt](url)` images of a description, outside code, in order. Only
 * the ones that will be shown: a relative URL or `http(s)`; others (say
 * `javascript:` or `data:`) are left out, as the renderer leaves them out.
 */
export function kanbanImages(markdown: string): KanbanImage[] {
  const found: KanbanImage[] = []
  mapOutsideFences(markdown, (line) => {
    for (const m of line.replace(/(`+)[^`]*?\1/g, '').matchAll(IMAGE)) {
      const url = (m[2] ?? m[3] ?? '').trim()
      const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url.replace(/[\u0000- ]+/g, ''))
      if (url === '' || (scheme && !/^https?$/i.test(scheme[1] ?? ''))) continue
      found.push({ alt: m[1] ?? '', url })
    }
    return line
  })
  return found
}

/** `![name](url)` for an uploaded picture: brackets left out of the name, the address in `<…>` when it has spaces or parentheses. */
export function kanbanImageMarkdown(name: string, url: string): string {
  const alt = name.replace(/[[\]\\\r\n]+/g, ' ').trim()
  const dest = url.trim().replace(/[<>]/g, encodeURIComponent)
  return `![${alt}](${/[\s()]/.test(dest) ? `<${dest}>` : dest})`
}
