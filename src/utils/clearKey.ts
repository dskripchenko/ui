export function isClearKey(e: KeyboardEvent, allowBackspace = true): boolean {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return false
  return e.key === 'Delete' || (allowBackspace && e.key === 'Backspace')
}
