import { mount, config } from '@vue/test-utils'
import { describe, expect, it, beforeAll, afterAll } from 'vitest'
import UidDatePicker from './UidDatePicker.vue'

// The panel is teleported to the body; render it in place so the wrapper finds it.
beforeAll(() => { config.global.stubs.teleport = true })
afterAll(() => { delete config.global.stubs.teleport })

describe('UidDatePicker', () => {
  it('рендерит placeholder по умолчанию', () => {
    const wrapper = mount(UidDatePicker)
    expect(wrapper.find('.uid-datepicker__value').text()).toBe('Выберите дату')
    expect(wrapper.find('.uid-datepicker__value').classes()).toContain('uid-datepicker__value--placeholder')
  })

  it('показывает отформатированную дату', () => {
    const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-04-15' } })
    expect(wrapper.find('.uid-datepicker__value').text()).toBe('15.04.2025')
  })

  it('применяет кастомный format', () => {
    const wrapper = mount(UidDatePicker, {
      props: {
        modelValue: '2025-04-15',
        format: (d: Date) => `${d.getDate()} апреля ${d.getFullYear()}`,
      },
    })
    expect(wrapper.find('.uid-datepicker__value').text()).toBe('15 апреля 2025')
  })

  it('открывает панель при клике', async () => {
    const wrapper = mount(UidDatePicker)
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    expect(wrapper.find('.uid-datepicker__panel').exists()).toBe(true)
  })

  it('закрывает панель повторным кликом', async () => {
    const wrapper = mount(UidDatePicker)
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    expect(wrapper.find('.uid-datepicker__panel').exists()).toBe(false)
  })

  it('рендерит 42 дня в сетке', async () => {
    const wrapper = mount(UidDatePicker)
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    expect(wrapper.findAll('.uid-datepicker__day')).toHaveLength(42)
  })

  it('рендерит заголовки дней недели', async () => {
    const wrapper = mount(UidDatePicker)
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    const weekdays = wrapper.findAll('.uid-datepicker__weekday')
    expect(weekdays).toHaveLength(7)
    expect(weekdays[0].text()).toBe('Пн')
  })

  it('выбирает день при клике', async () => {
    const wrapper = mount(UidDatePicker)
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    const days = wrapper.findAll('.uid-datepicker__day')
    const clickable = days.find(d =>
      !d.classes().includes('uid-datepicker__day--other') &&
      !d.classes().includes('uid-datepicker__day--disabled'),
    )!
    await clickable.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('переходит к следующему месяцу', async () => {
    const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-01-01' } })
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    const label = wrapper.find('.uid-datepicker__month-label')
    const initial = label.text()
    await wrapper.findAll('.uid-datepicker__nav-btn')[1].trigger('click')
    expect(label.text()).not.toBe(initial)
  })

  it('переходит к предыдущему месяцу', async () => {
    const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-06-01' } })
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    const label = wrapper.find('.uid-datepicker__month-label')
    const initial = label.text()
    await wrapper.findAll('.uid-datepicker__nav-btn')[0].trigger('click')
    expect(label.text()).not.toBe(initial)
  })

  it('отключает дни за пределами min/max', async () => {
    const wrapper = mount(UidDatePicker, {
      props: { min: '2025-04-10', max: '2025-04-20', modelValue: '2025-04-15' },
    })
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    const disabled = wrapper.findAll('.uid-datepicker__day--disabled')
    expect(disabled.length).toBeGreaterThan(0)
  })

  it('рендерит кнопку clear при наличии значения', () => {
    const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-04-15' } })
    expect(wrapper.find('.uid-datepicker__clear').exists()).toBe(true)
  })

  it('очищает значение при клике на clear', async () => {
    const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-04-15' } })
    await wrapper.find('.uid-datepicker__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('не открывается при disabled=true', async () => {
    const wrapper = mount(UidDatePicker, { props: { disabled: true } })
    await wrapper.find('.uid-datepicker__trigger').trigger('click')
    expect(wrapper.find('.uid-datepicker__panel').exists()).toBe(false)
  })
})

const last = <T>(list: T[] | undefined): T | undefined => list?.[list.length - 1]

describe('UidDatePicker editable', () => {
  const mountEditable = (props: Record<string, unknown> = {}) => mount(UidDatePicker, { props: { editable: true, ...props } })
  const type = async (wrapper: ReturnType<typeof mountEditable>, text: string) => {
    const input = wrapper.find<HTMLInputElement>('.uid-datepicker__input')
    await input.setValue(text)
    return input
  }

  it('is a text field with the combobox role, the trigger is not', () => {
    const wrapper = mountEditable()
    expect(wrapper.find('.uid-datepicker__input').attributes('role')).toBe('combobox')
    expect(wrapper.find('.uid-datepicker__trigger').attributes('role')).toBeUndefined()
  })

  it('shows the formatted value in the field', () => {
    const wrapper = mountEditable({ modelValue: '2025-04-15' })
    expect(wrapper.find<HTMLInputElement>('.uid-datepicker__input').element.value).toBe('15.04.2025')
  })

  it.each([
    ['08.04.2000', '2000-04-08'],
    ['2000-04-08', '2000-04-08'],
    ['8/4/2000', '2000-04-08'],
    ['08042000', '2000-04-08'],
  ])('a pasted %s sets %s', async (text, iso) => {
    const wrapper = mountEditable()
    await type(wrapper, text)
    expect(last(wrapper.emitted('update:modelValue'))).toEqual([iso])
  })

  it('puts the dots in while typing digits', async () => {
    const wrapper = mountEditable()
    const input = await type(wrapper, '08042000')
    expect(input.element.value).toBe('08.04.2000')
  })

  it('shows the typed date in the display format after blur', async () => {
    const wrapper = mountEditable({ modelValue: null, 'onUpdate:modelValue': (v: string | null) => wrapper.setProps({ modelValue: v }) })
    const input = await type(wrapper, '8/4/2000')
    await input.trigger('blur')
    expect(input.element.value).toBe('08.04.2000')
  })

  it('clears the value and reports a text that is not a date', async () => {
    const wrapper = mountEditable({ modelValue: '2025-04-15' })
    const input = await type(wrapper, '31.02.2000')
    await input.trigger('blur')
    expect(last(wrapper.emitted('update:modelValue'))).toEqual([null])
    expect(wrapper.emitted('invalid')?.[0]).toEqual(['31.02.2000'])
    expect(input.element.value).toBe('31.02.2000')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.classes()).toContain('uid-datepicker--invalid')
  })

  it('treats a date outside min and max as not a date', async () => {
    const wrapper = mountEditable({ min: '2025-04-10', max: '2025-04-20' })
    const input = await type(wrapper, '01.01.2020')
    await input.trigger('blur')
    expect(wrapper.emitted('invalid')?.[0]).toEqual(['01.01.2020'])
  })

  it('clears the value when the text is emptied', async () => {
    const wrapper = mountEditable({ modelValue: '2025-04-15' })
    await type(wrapper, '')
    expect(last(wrapper.emitted('update:modelValue'))).toEqual([null])
    expect(wrapper.emitted('invalid')).toBeUndefined()
  })

  it('opens the calendar by its button and by ArrowDown, not by a click in the field', async () => {
    const wrapper = mountEditable()
    await wrapper.find('.uid-datepicker__input').trigger('click')
    expect(wrapper.find('.uid-datepicker__panel').exists()).toBe(false)
    await wrapper.find('.uid-datepicker__toggle').trigger('click')
    expect(wrapper.find('.uid-datepicker__panel').exists()).toBe(true)
    await wrapper.find('.uid-datepicker__toggle').trigger('click')
    await wrapper.find('.uid-datepicker__input').trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.find('.uid-datepicker__panel').exists()).toBe(true)
  })

  it('a day picked in the calendar replaces the invalid text', async () => {
    const wrapper = mountEditable()
    const input = await type(wrapper, 'abc')
    await input.trigger('blur')
    await wrapper.find('.uid-datepicker__toggle').trigger('click')
    const day = wrapper.findAll('.uid-datepicker__day').find(d => !d.classes().includes('uid-datepicker__day--other'))!
    await day.trigger('click')
    expect(wrapper.classes()).not.toContain('uid-datepicker--invalid')
    expect(input.element.value).toMatch(/^\d{2}\.\d{2}\.\d{4}$/)
  })

  it('does not change the default trigger', () => {
    const wrapper = mount(UidDatePicker)
    expect(wrapper.find('.uid-datepicker__input').exists()).toBe(false)
    expect(wrapper.find('.uid-datepicker__trigger').attributes('role')).toBe('combobox')
  })

  it('кнопка очистки не входит в порядок Tab', () => {
    const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-04-15' } })
    expect(wrapper.find('.uid-datepicker__clear').attributes('tabindex')).toBe('-1')
  })

  it('Delete и Backspace на поле очищают значение', async () => {
    for (const k of ['Delete', 'Backspace']) {
      const wrapper = mount(UidDatePicker, { props: { modelValue: '2025-04-15' } })
      await wrapper.find('.uid-datepicker__trigger').trigger('keydown', { key: k })
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
    }
  })

  it('Delete на пустом или заблокированном поле ничего не делает', async () => {
    const empty = mount(UidDatePicker)
    await empty.find('.uid-datepicker__trigger').trigger('keydown', { key: 'Delete' })
    expect(empty.emitted('update:modelValue')).toBeUndefined()
    const disabled = mount(UidDatePicker, { props: { modelValue: '2025-04-15', disabled: true } })
    await disabled.find('.uid-datepicker__trigger').trigger('keydown', { key: 'Delete' })
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
  })

  it('в editable кнопки очистки и календаря не входят в порядок Tab', () => {
    const wrapper = mountEditable({ modelValue: '2025-04-15' })
    expect(wrapper.find('.uid-datepicker__clear').attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.uid-datepicker__toggle').attributes('tabindex')).toBe('-1')
  })
})
