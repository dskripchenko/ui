import { describe, expect, it } from 'vitest'
import {
  addKanbanCard as addCard,
  addKanbanColumn as addColumn,
  addKanbanLane as addLane,
  kanbanAutolink,
  kanbanCardLane,
  kanbanImageMarkdown,
  kanbanImages,
  kanbanInlineMarkdown,
  kanbanLaneNameProblem,
  moveKanbanCard as moveCard,
  parseKanban,
  parseMarkupProps as parseProps,
  removeKanbanCard as removeCard,
  removeKanbanLane as removeLane,
  renameKanbanLane as renameLane,
  serializeMarkupProps as serializeProps,
  updateKanbanCard as updateCard,
} from './kanbanMarkup'

const SOURCE = `# Релиз 3.0
lanes: Платежи, Возвраты
tags: payments=info, refunds=warning

<!-- черновик плана -->
## Бэклог
- Подключить СБП #payments {lane: Платежи, who: Анна, due: 2026-11-15}
- Частичный возврат #refunds !high {lane: Возвраты}
  Мерчанты просят возвращать часть суммы.

  Ссылка: [ACME-412](https://jira.example.com/browse/ACME-412)

## В работе {wip: 3}
- [ACME-398](https://jira.example.com/browse/ACME-398) Антифрод v2 {who: Олег}

## Готово {done}
- Вебхуки с подписью #payments
`

describe('kanban markup', () => {
  it('reads the board, its columns and cards', () => {
    const doc = parseKanban(SOURCE)
    expect(doc.title).toBe('Релиз 3.0')
    expect(doc.lanes).toEqual(['Платежи', 'Возвраты'])
    expect(doc.tagTones).toEqual({ payments: 'info', refunds: 'warning' })
    expect(doc.problems).toEqual([])
    expect(doc.columns.map((c) => [c.title, c.wip, c.done, c.cards.length])).toEqual([
      ['Бэклог', null, false, 2],
      ['В работе', 3, false, 1],
      ['Готово', null, true, 1],
    ])
    const [sbp, refund] = doc.columns[0].cards
    expect(sbp.title).toBe('Подключить СБП')
    expect(sbp.tags).toEqual(['payments'])
    expect([...sbp.props]).toEqual([['lane', 'Платежи'], ['who', 'Анна'], ['due', '2026-11-15']])
    expect(refund.priority).toBe('high')
    expect(refund.description).toBe('Мерчанты просят возвращать часть суммы.\nСсылка: [ACME-412](https://jira.example.com/browse/ACME-412)')
    expect(doc.columns[1].cards[0].title).toBe('[ACME-398](https://jira.example.com/browse/ACME-398) Антифрод v2')
  })

  it('reports lines that are not part of the markup', () => {
    const doc = parseKanban('- orphan\n## A\nnot a card\n- ok')
    expect(doc.problems.map((p) => p.line)).toEqual([1, 3])
    expect(doc.columns[0].cards.map((c) => c.title)).toEqual(['ok'])
  })

  it('moves a card with its description, touching nothing else', () => {
    const out = moveCard(SOURCE, 'card-1', 'col-2', null)
    const doc = parseKanban(out)
    expect(doc.columns[0].cards.map((c) => c.title)).toEqual(['Подключить СБП'])
    expect(doc.columns[2].cards.map((c) => c.title)).toEqual(['Вебхуки с подписью', 'Частичный возврат'])
    expect(doc.columns[2].cards[1].description).toContain('ACME-412')
    expect(out).toContain('<!-- черновик плана -->')
    const rest = (text: string): string[] => text.split('\n').filter((l) => l.trim() !== '' && !/Частичный|Мерчанты|ACME-412/.test(l))
    expect(rest(out)).toEqual(rest(SOURCE))
  })

  it('moves a card before another one and into another lane', () => {
    const out = moveCard(SOURCE, 'card-3', 'col-0', 'card-0', 'Возвраты')
    const doc = parseKanban(out)
    expect(doc.columns[0].cards.map((c) => c.title)).toEqual(['Вебхуки с подписью', 'Подключить СБП', 'Частичный возврат'])
    expect(doc.columns[0].cards[0].props.get('lane')).toBe('Возвраты')
    expect(doc.columns[2].cards).toEqual([])
  })

  it('moving a card within its column keeps the text otherwise intact', () => {
    const out = moveCard(SOURCE, 'card-1', 'col-0', 'card-0')
    expect(parseKanban(out).columns[0].cards.map((c) => c.title)).toEqual(['Частичный возврат', 'Подключить СБП'])
    expect(moveCard(out, 'card-0', 'col-0', null)).toBe(SOURCE)
  })

  it('adds, changes and removes cards', () => {
    let out = addCard(SOURCE, 'col-1', { title: 'Новая', tags: ['payments'], props: new Map([['who', 'Ира']]) })
    expect(out).toContain('{who: Олег}\n- Новая #payments {who: Ира}\n')
    out = updateCard(out, 'card-0', { title: 'Подключить СБП и QR', tags: ['payments'], priority: 'low', props: new Map([['who', 'Анна']]), description: 'Две строки\nописания' })
    expect(out).toContain('- Подключить СБП и QR #payments !low {who: Анна}\n  Две строки\n  описания\n- Частичный')
    out = removeCard(out, 'card-1')
    expect(out).not.toContain('Частичный')
    expect(out).not.toContain('Мерчанты')
  })

  it('adds a column at the end', () => {
    expect(addColumn('## A\n- x\n', 'B')).toBe('## A\n- x\n\n## B\n')
    expect(addColumn('', 'A')).toBe('## A\n')
  })
})

describe('markup props', () => {
  it('reads values, flags and lists', () => {
    expect([...parseProps('wip: 3, done')]).toEqual([['wip', '3'], ['done', '']])
    expect([...parseProps('from: 2026-11-02, except: 2026-11-30, 2026-12-07, until: 2026-12-28')]).toEqual([
      ['from', '2026-11-02'], ['except', '2026-11-30, 2026-12-07'], ['until', '2026-12-28'],
    ])
    expect(serializeProps(parseProps('a: 1, b, c: x, y'))).toBe('{a: 1, b, c: x, y}')
  })
})

/** The lines of `after` that are not in `before`, and the other way round: what an edit touched. */
function diff(before: string, after: string): { added: string[]; removed: string[] } {
  const a = before.split('\n')
  const b = after.split('\n')
  const count = (lines: string[]): Map<string, number> => {
    const m = new Map<string, number>()
    for (const l of lines) m.set(l, (m.get(l) ?? 0) + 1)
    return m
  }
  const ca = count(a)
  const cb = count(b)
  const minus = (x: string[], other: Map<string, number>): string[] => {
    const left = new Map(other)
    return x.filter((l) => {
      const n = left.get(l) ?? 0
      if (n > 0) {
        left.set(l, n - 1)
        return false
      }
      return true
    })
  }
  return { added: minus(b, ca), removed: minus(a, cb) }
}

describe('swimlanes', () => {
  const PLAIN = `# Board
<!-- no lanes yet -->

## Todo
- One #a {who: Ann}
  Notes.
- Two

## Done {done}
- Three
`

  it('adds the first lane after the title: every card is in it', () => {
    const out = addLane(PLAIN, 'Team A')
    expect(diff(PLAIN, out)).toEqual({ added: ['lanes: Team A'], removed: [] })
    expect(out.split('\n')[1]).toBe('lanes: Team A')
    const doc = parseKanban(out)
    expect(doc.lanes).toEqual(['Team A'])
    expect(doc.columns.flatMap((c) => c.cards).map((c) => kanbanCardLane(doc, c))).toEqual(['Team A', 'Team A', 'Team A'])
  })

  it('adds a lane after the other settings, or at the top of a board with neither title nor settings', () => {
    expect(addLane('# T\ntags: a=info\n\n## A\n', 'X')).toBe('# T\ntags: a=info\nlanes: X\n\n## A\n')
    expect(addLane('## A\n- x\n', 'X')).toBe('lanes: X\n\n## A\n- x\n')
    expect(addLane('', 'X')).toBe('lanes: X\n')
  })

  it('adds a lane after the others; cards without one stay in the first lane', () => {
    const one = addLane(PLAIN, 'Team A')
    const two = addLane(one, ' Team B ')
    expect(diff(one, two)).toEqual({ added: ['lanes: Team A, Team B'], removed: ['lanes: Team A'] })
    const doc = parseKanban(two)
    expect(doc.lanes).toEqual(['Team A', 'Team B'])
    expect(doc.columns[0]!.cards.map((c) => kanbanCardLane(doc, c))).toEqual(['Team A', 'Team A'])
  })

  it('refuses lane names the markup cannot hold', () => {
    const doc = parseKanban('lanes: A, B\n## X\n')
    expect(kanbanLaneNameProblem(doc, '  ')).toBe('empty')
    expect(kanbanLaneNameProblem(doc, 'a, b')).toBe('invalid')
    expect(kanbanLaneNameProblem(doc, 'a {b}')).toBe('invalid')
    expect(kanbanLaneNameProblem(doc, 'B')).toBe('taken')
    expect(kanbanLaneNameProblem(doc, 'B', 'B')).toBeNull()
    expect(kanbanLaneNameProblem(doc, 'C')).toBeNull()
    expect(() => addLane('lanes: A\n', 'A')).toThrow()
    expect(() => addLane('lanes: A\n', 'x,y')).toThrow()
  })

  const LANES = `# Board
lanes: Web, Mobile, API
tags: a=info

## Todo
- One #a {lane: Mobile, who: Ann}
  Description of one.
<!-- keep me -->
- Two
- **Three** [link](https://example.com) {who: Bob, lane: API}

## Done
- Four {lane: Mobile}
- Five {lane: Gone}
`

  it('a card in no lane or an unknown one is in the first lane', () => {
    const doc = parseKanban(LANES)
    expect(doc.columns.flatMap((c) => c.cards).map((c) => kanbanCardLane(doc, c))).toEqual(['Mobile', 'Web', 'API', 'Mobile', 'Web'])
    expect(kanbanCardLane(parseKanban(PLAIN), parseKanban(PLAIN).columns[0]!.cards[0]!)).toBeNull()
  })

  it('renames a lane in the setting and in its cards, touching only those lines', () => {
    const out = renameLane(LANES, 'Mobile', 'iOS')
    expect(diff(LANES, out)).toEqual({
      added: ['lanes: Web, iOS, API', '- One #a {lane: iOS, who: Ann}', '- Four {lane: iOS}'],
      removed: ['lanes: Web, Mobile, API', '- One #a {lane: Mobile, who: Ann}', '- Four {lane: Mobile}'],
    })
    expect(renameLane(LANES, 'Mobile', 'Mobile')).toBe(LANES)
  })

  it('renaming the first lane keeps cards without a lane in it', () => {
    const out = renameLane(LANES, 'Web', 'Site')
    expect(diff(LANES, out)).toEqual({ added: ['lanes: Site, Mobile, API'], removed: ['lanes: Web, Mobile, API'] })
    const doc = parseKanban(out)
    expect(kanbanCardLane(doc, doc.columns[0]!.cards[1]!)).toBe('Site')
  })

  it('a rename keeps the card line as written, only its braces change', () => {
    const out = renameLane(LANES, 'API', 'Backend')
    expect(out).toContain('- **Three** [link](https://example.com) {who: Bob, lane: Backend}\n')
    expect(() => renameLane(LANES, 'Nope', 'X')).toThrow()
    expect(() => renameLane(LANES, 'API', 'Web')).toThrow()
  })

  it('removes an empty lane', () => {
    const src = addLane(LANES, 'Empty')
    expect(removeLane(src, 'Empty')).toBe(LANES)
  })

  it('removing a lane with cards needs a lane to move them to', () => {
    expect(() => removeLane(LANES, 'Mobile')).toThrow()
    expect(() => removeLane(LANES, 'Mobile', 'Mobile')).toThrow()
    const out = removeLane(LANES, 'Mobile', 'API')
    expect(diff(LANES, out)).toEqual({
      added: ['lanes: Web, API', '- One #a {lane: API, who: Ann}', '- Four {lane: API}'],
      removed: ['lanes: Web, Mobile, API', '- One #a {lane: Mobile, who: Ann}', '- Four {lane: Mobile}'],
    })
    expect(out).toContain('<!-- keep me -->')
  })

  it('removing the first lane moves its implicit cards only when they would land elsewhere', () => {
    // Into the new first lane: cards without a lane fall there anyway, the one with `lane: Web`... there is none.
    let out = removeLane(LANES, 'Web', 'Mobile')
    expect(diff(LANES, out)).toEqual({ added: ['lanes: Mobile, API'], removed: ['lanes: Web, Mobile, API'] })
    let doc = parseKanban(out)
    expect(doc.columns.flatMap((c) => c.cards).map((c) => kanbanCardLane(doc, c))).toEqual(['Mobile', 'Mobile', 'API', 'Mobile', 'Mobile'])
    // Into another lane: they get it written.
    out = removeLane(LANES, 'Web', 'API')
    expect(diff(LANES, out)).toEqual({
      added: ['lanes: Mobile, API', '- Two {lane: API}', '- Five {lane: API}'],
      removed: ['lanes: Web, Mobile, API', '- Two', '- Five {lane: Gone}'],
    })
    doc = parseKanban(out)
    expect(doc.columns.flatMap((c) => c.cards).map((c) => kanbanCardLane(doc, c))).toEqual(['Mobile', 'API', 'API', 'Mobile', 'API'])
  })

  it('removing the only lane removes the setting and the lane from its cards', () => {
    const src = '# B\nlanes: Solo\n\n## A\n- x {lane: Solo, who: Ann}\n- y {lane: Solo}\n- z\n'
    expect(removeLane(src, 'Solo')).toBe('# B\n\n## A\n- x {who: Ann}\n- y\n- z\n')
  })
})

describe('links and images', () => {
  it('links bare addresses in a title, leaving the punctuation after them', () => {
    expect(kanbanInlineMarkdown('See https://jira.example.com/browse/ACME-1.')).toBe(
      'See <a href="https://jira.example.com/browse/ACME-1" target="_blank" rel="noopener noreferrer">https://jira.example.com/browse/ACME-1</a>.',
    )
    expect(kanbanInlineMarkdown('(https://e.com/a_(b))')).toBe(
      '(<a href="https://e.com/a_(b)" target="_blank" rel="noopener noreferrer">https://e.com/a_(b)</a>)',
    )
  })

  it('keeps markdown links, code and emphasis, and escapes the rest', () => {
    expect(kanbanInlineMarkdown('[**ACME**-1](https://e.com/x_y_z) `https://code` *it*')).toBe(
      '<a href="https://e.com/x_y_z" target="_blank" rel="noopener noreferrer"><strong>ACME</strong>-1</a> <code>https://code</code> <em>it</em>',
    )
    expect(kanbanInlineMarkdown('[x](javascript:alert(1)) <b>')).toBe('<a href="#" target="_blank" rel="noopener noreferrer">x</a>) &lt;b&gt;')
    expect(kanbanInlineMarkdown('https://e.com/"onmouseover="x')).toBe(
      '<a href="https://e.com/" target="_blank" rel="noopener noreferrer">https://e.com/</a>&quot;onmouseover=&quot;x',
    )
    expect(kanbanInlineMarkdown('javascript:alert(1)')).toBe('javascript:alert(1)')
  })

  it('writes bare addresses of a description as links, outside code, links and images', () => {
    const md = [
      'Ticket: https://jira.example.com/browse/ACME-1, see also https://e.com/a_b_c.',
      '[done](https://e.com/x) ![shot](https://e.com/s.png) `https://code` <https://angle>',
      '```',
      'https://fenced',
      '```',
    ].join('\n')
    expect(kanbanAutolink(md)).toBe([
      'Ticket: [https://jira.example.com/browse/ACME-1](<https://jira.example.com/browse/ACME-1>), see also [https://e.com/a\\_b\\_c](<https://e.com/a_b_c>).',
      '[done](https://e.com/x) ![shot](https://e.com/s.png) `https://code` <https://angle>',
      '```',
      'https://fenced',
      '```',
    ].join('\n'))
  })

  it('finds the pictures a description shows', () => {
    const md = [
      '![one](https://e.com/1.png) text ![](/files/2.png "title")',
      '![bad](javascript:alert(1)) ![data](data:image/png;base64,AAA) `![code](https://e.com/c.png)`',
      '![spaced](<my shots/3.png>)',
      '```',
      '![fenced](https://e.com/f.png)',
      '```',
    ].join('\n')
    expect(kanbanImages(md)).toEqual([
      { alt: 'one', url: 'https://e.com/1.png' },
      { alt: '', url: '/files/2.png' },
      { alt: 'spaced', url: 'my shots/3.png' },
    ])
  })

  it('writes an uploaded picture as markdown', () => {
    expect(kanbanImageMarkdown('screen.png', 'https://e.com/a.png')).toBe('![screen.png](https://e.com/a.png)')
    expect(kanbanImageMarkdown('[x]\nshot', 'https://e.com/a b(1).png')).toBe('![x shot](<https://e.com/a b(1).png>)')
    expect(kanbanImages(kanbanImageMarkdown('a', 'https://e.com/a b(1).png'))).toEqual([{ alt: 'a', url: 'https://e.com/a b(1).png' }])
  })
})
