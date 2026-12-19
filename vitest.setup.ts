import { config } from '@vue/test-utils'
import { computed } from 'vue'
import { localeKey } from './src/composables/useLocale.js'
import { ru } from './src/locales/ru.js'
import { setValidationLocale } from './src/utils/validation/messages.js'

// The specs were written against the Russian strings and formats; the
// library's own default (English) is covered in useLocale.spec.ts.
config.global.provide = { ...config.global.provide, [localeKey as symbol]: computed(() => ru) }
setValidationLocale(ru)

// Node 25+ has its own Web Storage globals, which shadow jsdom's and stay
// unusable without --localstorage-file; put jsdom's storage back.
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom
if (dom) {
  for (const key of ['localStorage', 'sessionStorage'] as const) {
    Object.defineProperty(globalThis, key, { configurable: true, value: dom.window[key] })
  }
}
