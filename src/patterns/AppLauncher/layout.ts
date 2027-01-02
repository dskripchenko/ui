const SCHEME = /^([a-z][a-z0-9+.-]*):/i

// Browsers ignore tabs, line breaks and spaces inside a scheme ("java\tscript:"), so they are dropped before the check.
export function isSafeAppHref(href: string): boolean {
  const bare = [...href].filter((ch) => ch.charCodeAt(0) > 32 && ch.charCodeAt(0) !== 127).join('')
  if (bare === '') return false
  const scheme = SCHEME.exec(bare)?.[1]?.toLowerCase()
  return scheme === undefined || scheme === 'http' || scheme === 'https'
}

export function requiredFirst<T extends { required?: boolean }>(apps: T[]): T[] {
  return [...apps.filter((app) => app.required), ...apps.filter((app) => !app.required)]
}

export function moveKeyBy(keys: string[], key: string, delta: -1 | 1, locked: ReadonlySet<string>): string[] | null {
  const from = keys.indexOf(key)
  const to = from + delta
  if (from < 0 || locked.has(key) || to < 0 || to >= keys.length || locked.has(keys[to]!)) return null
  const next = [...keys]
  next[from] = keys[to]!
  next[to] = key
  return next
}

// The moved key takes the place of the target: below it when it came from above, above it when it came from below.
export function moveKeyTo(keys: string[], key: string, target: string, locked: ReadonlySet<string>): string[] | null {
  const from = keys.indexOf(key)
  const to = keys.indexOf(target)
  if (from < 0 || to < 0 || from === to || locked.has(key) || locked.has(target)) return null
  const next = [...keys]
  next.splice(from, 1)
  next.splice(to, 0, key)
  return next
}
