import { describe, expect, it } from 'vitest'
import { isSafeAppHref, moveKeyBy, moveKeyTo, requiredFirst } from './layout.js'

describe('isSafeAppHref', () => {
  it('lets http(s) addresses and relative paths through', () => {
    for (const href of ['https://tracker.example.test/', 'http://localhost:8000', '/admin/r/posts', './page', '#top', '?tab=2', 'docs/intro', '//cdn.example.test/app']) {
      expect(isSafeAppHref(href), href).toBe(true)
    }
  })

  it('rejects every other scheme, also when a browser would ignore the disguise', () => {
    for (const href of ['javascript:alert(1)', 'JavaScript:alert(1)', 'java\tscript:alert(1)', ' \n javascript:alert(1)', 'data:text/html,<p>', 'vbscript:x', 'mailto:a@b.test', '']) {
      expect(isSafeAppHref(href), JSON.stringify(href)).toBe(false)
    }
  })
})

describe('requiredFirst', () => {
  it('puts the required apps first and keeps the order inside each group', () => {
    const apps = [{ k: 'a' }, { k: 'b', required: true }, { k: 'c' }, { k: 'd', required: true }]
    expect(requiredFirst(apps).map((a) => a.k)).toEqual(['b', 'd', 'a', 'c'])
  })
})

describe('moveKeyBy', () => {
  const locked = new Set(['a'])
  it('swaps with the neighbour', () => {
    expect(moveKeyBy(['a', 'b', 'c'], 'c', -1, locked)).toEqual(['a', 'c', 'b'])
    expect(moveKeyBy(['a', 'b', 'c'], 'b', 1, locked)).toEqual(['a', 'c', 'b'])
  })

  it('does not move past the ends, over a locked key, or a locked key itself', () => {
    expect(moveKeyBy(['a', 'b', 'c'], 'c', 1, locked)).toBeNull()
    expect(moveKeyBy(['a', 'b', 'c'], 'b', -1, locked)).toBeNull()
    expect(moveKeyBy(['a', 'b', 'c'], 'a', 1, locked)).toBeNull()
    expect(moveKeyBy(['a', 'b', 'c'], 'zzz', 1, locked)).toBeNull()
  })
})

describe('moveKeyTo', () => {
  const locked = new Set(['a'])
  it('takes the place of the target, from above and from below', () => {
    expect(moveKeyTo(['a', 'b', 'c', 'd'], 'b', 'd', locked)).toEqual(['a', 'c', 'd', 'b'])
    expect(moveKeyTo(['a', 'b', 'c', 'd'], 'd', 'b', locked)).toEqual(['a', 'd', 'b', 'c'])
  })

  it('ignores a drop on itself, on a locked key, and of a locked key', () => {
    expect(moveKeyTo(['a', 'b', 'c'], 'b', 'b', locked)).toBeNull()
    expect(moveKeyTo(['a', 'b', 'c'], 'b', 'a', locked)).toBeNull()
    expect(moveKeyTo(['a', 'b', 'c'], 'a', 'c', locked)).toBeNull()
  })
})
