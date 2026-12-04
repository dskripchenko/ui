import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, type Component } from 'vue'
import UidCommand from './Command/UidCommand.vue'
import UidDrawer from './Drawer/UidDrawer.vue'
import UidModal from './Modal/UidModal.vue'

const overlays: { name: string; component: Component; props?: Record<string, unknown> }[] = [
  { name: 'modal', component: UidModal },
  { name: 'drawer', component: UidDrawer },
  { name: 'command', component: UidCommand, props: { commands: [] } },
]

function pointer(target: Element, type: string): void {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1 }))
}

describe.each(overlays)('$name: закрытие по клику на подложке', ({ name, component, props }) => {
  it('остаётся открытым, если выделение началось в поле и закончилось снаружи', () => {
    const wrapper = mount(component, {
      props: { modelValue: true, ...props },
      slots: { default: () => h('input', { value: 'Example text' }) },
      attachTo: document.body,
    })

    try {
      const overlay = document.querySelector(`.uid-${name}-overlay`)!
      const input = overlay.querySelector('input')!
      input.addEventListener('pointerdown', (event) => event.stopPropagation())
      pointer(input, 'pointerdown')
      pointer(overlay, 'pointerup')
      // The click goes to the common ancestor of the press and release targets.
      overlay.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      pointer(overlay, 'pointerdown')
      pointer(input, 'pointerup')
      overlay.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      pointer(overlay, 'pointerdown')
      pointer(overlay, 'pointerup')
      overlay.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    } finally {
      wrapper.unmount()
    }
  })
})
