export function parseDateText(text: string): string | null {
  const s = text.replace(/[\s\u00a0]+/g, ' ').trim()
  let day: string | undefined
  let month: string | undefined
  let year: string | undefined
  let match: RegExpExecArray | null
  if ((match = /^(\d{4})[-./ ](\d{1,2})[-./ ](\d{1,2})$/.exec(s))) [, year, month, day] = match
  else if ((match = /^(\d{1,2})[-./ ](\d{1,2})[-./ ](\d{4})$/.exec(s))) [, day, month, year] = match
  else if ((match = /^(\d{2})(\d{2})(\d{4})$/.exec(s))) [, day, month, year] = match
  else return null

  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  const probe = new Date(y, m - 1, d)
  if (probe.getFullYear() !== y || probe.getMonth() !== m - 1 || probe.getDate() !== d) return null
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function maskDateText(text: string, previous = ''): string {
  const forward = text.length > previous.length
  if (/^\d+$/.test(text)) {
    const digits = text.slice(0, 8)
    if (digits.length < 2) return digits
    if (digits.length === 2) return forward ? `${digits}.` : digits
    if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}${digits.length === 4 && forward ? '.' : ''}`
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`
  }
  if (forward && /^\d{2}\.\d{2}$/.test(text)) return `${text}.`
  return text
}
