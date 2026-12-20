/**
 * Event colours: `{color: red}` on an event line. A name from the palette
 * (the four tones follow the theme) or a hex colour; anything else is ignored
 * and the event keeps the colour of its first tag.
 */
export const EVENT_COLORS = {
  info: 'var(--uid-color-info)',
  success: 'var(--uid-color-success)',
  warning: 'var(--uid-color-warning)',
  danger: 'var(--uid-color-danger)',
  purple: '#8b5cf6',
  pink: '#ec4899',
  orange: '#f97316',
  teal: '#14b8a6',
  gray: '#6b7280',
} as const

export type EventColorName = keyof typeof EVENT_COLORS

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

/** The CSS colour of an event's `color` property; null when it is empty or unknown. */
export function eventColor(value: string | undefined): string | null {
  const v = (value ?? '').trim()
  if (!v) return null
  const named = (EVENT_COLORS as Record<string, string>)[v.toLowerCase()]
  if (named) return named
  return HEX.test(v) ? v : null
}
