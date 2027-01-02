import { onBeforeUnmount, onMounted, ref, unref, watch, type MaybeRef, type Ref } from 'vue'
import { countOf } from './useProductBadges.js'

export interface AppBadgeSource {
  key: string
  /** The full address that answers `{ success, payload: { count } }`. */
  url: string
}

export interface UseAppBadgesOptions {
  /** How often to ask, in ms. Default: a minute; also when the tab comes back. */
  interval?: number
  /** The fetch to use (tests). Default: the global one. */
  fetch?: typeof fetch
}

export function useAppBadges(sources: MaybeRef<AppBadgeSource[]>, options: UseAppBadgesOptions = {}): Ref<Record<string, number>> {
  const counts = ref<Record<string, number>>({})
  const interval = options.interval ?? 60_000
  let timer: ReturnType<typeof setInterval> | undefined
  let asking = 0

  async function ask(): Promise<void> {
    const run = ++asking
    const doFetch = options.fetch ?? (typeof fetch === 'undefined' ? undefined : fetch)
    const list = unref(sources).filter((s) => /^https?:\/\//.test(s.url))
    if (!doFetch || list.length === 0) {
      counts.value = {}
      return
    }
    const answers = await Promise.all(
      list.map(async (s): Promise<[string, number | null]> => {
        try {
          const res = await doFetch(s.url, { credentials: 'include', headers: { Accept: 'application/json' } })
          return [s.key, res.ok ? countOf(await res.json()) : null]
        } catch {
          return [s.key, null]
        }
      }),
    )
    // A later round has started: this one's answers are stale.
    if (run !== asking) return
    const next: Record<string, number> = {}
    for (const [key, count] of answers) if (count !== null && count > 0) next[key] = count
    counts.value = next
  }

  const onVisible = (): void => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') void ask()
  }

  onMounted(() => {
    void ask()
    timer = setInterval(() => void ask(), interval)
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible)
  })
  onBeforeUnmount(() => {
    if (timer) clearInterval(timer)
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisible)
  })
  watch(() => unref(sources).map((s) => `${s.key}=${s.url}`).join(' '), () => void ask())

  return counts
}
