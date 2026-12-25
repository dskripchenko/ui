import { describe, expect, it } from 'vitest'
import { isClearKey } from './clearKey'

const key = (k: string, init: KeyboardEventInit = {}): KeyboardEvent => new KeyboardEvent('keydown', { key: k, ...init })

describe('isClearKey', () => {
  it('takes Delete and Backspace', () => {
    expect(isClearKey(key('Delete'))).toBe(true)
    expect(isClearKey(key('Backspace'))).toBe(true)
  })

  it('leaves Backspace out when asked', () => {
    expect(isClearKey(key('Delete'), false)).toBe(true)
    expect(isClearKey(key('Backspace'), false)).toBe(false)
  })

  it('ignores a key with a modifier and any other key', () => {
    expect(isClearKey(key('Delete', { ctrlKey: true }))).toBe(false)
    expect(isClearKey(key('Backspace', { metaKey: true }))).toBe(false)
    expect(isClearKey(key('a'))).toBe(false)
  })
})
