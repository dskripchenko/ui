import { describe, expect, it } from 'vitest'
import { maskDateText, parseDateText } from './dateText'

describe('parseDateText', () => {
  it.each([
    ['08.04.2000', '2000-04-08'],
    ['8.4.2000', '2000-04-08'],
    ['8/4/2000', '2000-04-08'],
    ['8-4-2000', '2000-04-08'],
    ['8 4 2000', '2000-04-08'],
    ['2000-04-08', '2000-04-08'],
    ['2000.4.8', '2000-04-08'],
    ['08042000', '2000-04-08'],
    ['  08.04.2000\u00a0', '2000-04-08'],
    ['29.02.2000', '2000-02-29'],
  ])('%s → %s', (text, iso) => {
    expect(parseDateText(text)).toBe(iso)
  })

  it.each(['', '  ', 'abc', '31.02.2000', '29.02.2001', '08.04.00', '8.4', '00.04.2000', '08.13.2000', '0804200', '080420000'])(
    'rejects %j',
    (text) => {
      expect(parseDateText(text)).toBeNull()
    },
  )
})

describe('maskDateText', () => {
  it('puts the dots into typed digits', () => {
    expect(maskDateText('0', '')).toBe('0')
    expect(maskDateText('08', '0')).toBe('08.')
    expect(maskDateText('08.0', '08.')).toBe('08.0')
    expect(maskDateText('08.04', '08.0')).toBe('08.04.')
  })

  it('formats pasted digits', () => {
    expect(maskDateText('08042000', '')).toBe('08.04.2000')
    expect(maskDateText('080420001234', '')).toBe('08.04.2000')
  })

  it('does not bring a dot back on Backspace', () => {
    expect(maskDateText('08', '08.')).toBe('08')
    expect(maskDateText('08.04', '08.04.')).toBe('08.04')
  })

  it('leaves text with separators alone', () => {
    expect(maskDateText('8.4.2000', '')).toBe('8.4.2000')
    expect(maskDateText('2000-04-08', '')).toBe('2000-04-08')
  })
})
