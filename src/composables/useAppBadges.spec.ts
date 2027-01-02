import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAppBadges, type AppBadgeSource } from './useAppBadges.js'

function host(sources: AppBadgeSource[], fetchFn: typeof fetch) {
  const list = ref(sources)
  let counts: ReturnType<typeof useAppBadges> | undefined
  const wrapper = mount(
    defineComponent({
      setup() {
        counts = useAppBadges(list, { fetch: fetchFn, interval: 1000 })
        return () => h('div')
      },
    }),
  )
  return { wrapper, list, counts: () => counts!.value }
}

const answer = (body: unknown, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response)

describe('useAppBadges', () => {
  afterEach(() => vi.useRealTimers())

  it('asks every address as it is, with the session, and keeps the non-zero counts', async () => {
    const fetchFn = vi.fn((url: string) =>
      url.includes('chat') ? answer({ success: true, payload: { count: 4 } }) : answer({ success: true, payload: { count: 0 } }),
    ) as unknown as typeof fetch
    const { counts } = host(
      [
        { key: 'chat', url: 'https://chat.example.test/api/v1/unread' },
        { key: 'tasks', url: 'https://tasks.example.test/badge' },
      ],
      fetchFn,
    )
    await flushPromises()
    expect(counts()).toEqual({ chat: 4 })
    const calls = (fetchFn as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls
    expect(calls.map((c) => c[0])).toEqual(['https://chat.example.test/api/v1/unread', 'https://tasks.example.test/badge'])
    expect(calls[0]![1].credentials).toBe('include')
  })

  it('makes no request without an address, and never to a scheme other than http(s)', async () => {
    const fetchFn = vi.fn(() => answer({ success: true, payload: { count: 1 } })) as unknown as typeof fetch
    const { counts } = host([{ key: 'a', url: '' }, { key: 'b', url: 'javascript:alert(1)' }], fetchFn)
    await flushPromises()
    expect(fetchFn).not.toHaveBeenCalled()
    expect(counts()).toEqual({})
  })

  it('gives no count to an app that is down, signed out or answers something else', async () => {
    const fetchFn = vi.fn((url: string) =>
      url.includes('down') ? Promise.reject(new Error('down')) : url.includes('out') ? answer({}, false) : answer({ payload: { count: 'many' } }),
    ) as unknown as typeof fetch
    const { counts } = host(
      [
        { key: 'a', url: 'https://down.example.test/b' },
        { key: 'b', url: 'https://out.example.test/b' },
        { key: 'c', url: 'https://odd.example.test/b' },
      ],
      fetchFn,
    )
    await flushPromises()
    expect(counts()).toEqual({})
  })

  it('asks again on its interval and when the list changes', async () => {
    vi.useFakeTimers()
    const fetchFn = vi.fn(() => answer({ success: true, payload: { count: 2 } })) as unknown as typeof fetch
    const { wrapper, list } = host([{ key: 'a', url: 'https://a.example.test/b' }], fetchFn)
    await flushPromises()
    expect(fetchFn).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1000)
    expect(fetchFn).toHaveBeenCalledTimes(2)
    list.value = [...list.value, { key: 'b', url: 'https://b.example.test/b' }]
    await flushPromises()
    expect(fetchFn).toHaveBeenCalledTimes(4)
    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(5000)
    expect(fetchFn).toHaveBeenCalledTimes(4)
  })
})
