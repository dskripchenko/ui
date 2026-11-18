import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { computed, defineComponent, h, nextTick } from 'vue'
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { provideLocale } from '../../composables/useLocale.js'
import UidKanban from './UidKanban.vue'
import UidBoard from '../Board/UidBoard.vue'
import UidInput from '../Input/UidInput.vue'
import UidSelect from '../Select/UidSelect.vue'
import UidTextarea from '../Textarea/UidTextarea.vue'

const SOURCE = `# Release
tags: payments=info

## Backlog
- Instant payments #payments {who: Anna, due: 2026-11-15}
- Refunds !high
  Partial refunds.

## In progress {wip: 1}
- [ACME-1](https://example.com/ACME-1) Antifraud

## Done {done}
- Webhooks {due: 2026-01-01}
`

function dataTransfer(): DataTransfer {
  const store: Record<string, string> = {}
  return {
    setData: (k: string, v: string) => { store[k] = v },
    getData: (k: string) => store[k] ?? '',
    effectAllowed: 'all',
    dropEffect: 'none',
  } as unknown as DataTransfer
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('UidKanban', () => {
  it('renders the title, columns and cards from the markup', () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, today: '2026-12-01' } })
    expect(wrapper.find('.uid-kanban__title').text()).toBe('Release')
    const columns = wrapper.findAll('.uid-board__column')
    expect(columns.map((c) => c.find('.uid-kanban__column-title').text())).toEqual(['Backlog', 'In progress', 'Done'])
    expect(columns[1]!.find('.uid-kanban__count').text()).toBe('1/1')
    expect(columns[0]!.findAll('.uid-kanban__card')).toHaveLength(2)
    expect(wrapper.find('.uid-kanban__card-title a').attributes('href')).toBe('https://example.com/ACME-1')
    expect(wrapper.find('.uid-kanban__priority--high').exists()).toBe(true)
    expect(wrapper.find('.uid-kanban__avatar').text()).toBe('A')
    // Overdue only outside a done column.
    const dues = wrapper.findAll('.uid-kanban__due')
    expect(dues.map((d) => d.classes().includes('uid-kanban__due--overdue'))).toEqual([true, false])
    expect(wrapper.find('.uid-kanban__card--done').exists()).toBe(true)
  })

  it('filters by tag', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE } })
    await wrapper.find('.uid-kanban__filter').trigger('click')
    expect(wrapper.findAll('.uid-kanban__card')).toHaveLength(1)
  })

  it('a move emits change with the rewritten source', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true } })
    const dt = dataTransfer()
    const card = wrapper.findAll('.uid-board__card')[0]!
    await card.trigger('dragstart', { dataTransfer: dt })
    const done = wrapper.findAll('.uid-board__column')[2]!
    await done.trigger('dragover', { dataTransfer: dt })
    await done.trigger('drop', { dataTransfer: dt })
    const next = wrapper.emitted('change')?.[0]?.[0] as string
    expect(next).toBe(SOURCE.replace('- Instant payments #payments {who: Anna, due: 2026-11-15}\n', '').replace('- Webhooks {due: 2026-01-01}\n', '- Webhooks {due: 2026-01-01}\n- Instant payments #payments {who: Anna, due: 2026-11-15}\n'))
  })

  it('locked hides editing and ignores moves', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true, locked: true, lockable: true } })
    expect(wrapper.find('.uid-kanban__add').exists()).toBe(false)
    expect(wrapper.find('.uid-kanban__tabs').exists()).toBe(false)
    expect(wrapper.findComponent(UidBoard).props('readonly')).toBe(true)
    wrapper.findComponent(UidBoard).vm.$emit('move', { card: { key: 'card-0' }, from: 'col-0', to: 'col-2', beforeKey: null, afterKey: null, lane: null })
    expect(wrapper.emitted('change')).toBeUndefined()
    await wrapper.find('.uid-kanban__lock').trigger('click')
    expect(wrapper.emitted('lock')?.[0]).toEqual([false])
  })

  it('opens a card and emits open', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE } })
    await wrapper.findAll('.uid-board__card')[1]!.trigger('click')
    expect(wrapper.emitted('open')?.[0]).toEqual([{ id: 'card-1', title: 'Refunds', column: 'Backlog' }])
    await nextTick()
    expect(document.body.querySelector('.uid-kanban__details')?.textContent).toContain('Partial refunds.')
  })

  it('adds a card from the form', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true } })
    await wrapper.findAll('.uid-kanban__add')[1]!.trigger('click')
    await nextTick()
    const input = wrapper.findAllComponents(UidInput)[0]!
    input.vm.$emit('update:modelValue', 'Rate limits')
    await nextTick()
    document.body.querySelector('form.uid-kanban__form')!.dispatchEvent(new Event('submit'))
    await nextTick()
    const next = wrapper.emitted('change')?.[0]?.[0] as string
    expect(next).toContain('- [ACME-1](https://example.com/ACME-1) Antifraud\n- Rate limits\n')
  })

  it('edits the source in the source tab', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true } })
    await wrapper.findAll('.uid-kanban__tab')[1]!.trigger('click')
    const code = wrapper.find('textarea.uid-kanban__code')
    expect((code.element as HTMLTextAreaElement).value).toBe(SOURCE)
    await code.setValue('## A\nnot a card')
    expect(wrapper.find('.uid-kanban__problems').text()).toContain('2')
  })

  it('takes captions from a partial locale, the rest from English', async () => {
    const wrapper = mount(defineComponent({
      setup() {
        provideLocale(computed(() => ({ kanban: { source: 'Markup' } })))
        return () => h(UidKanban, { source: SOURCE, editable: true, lockable: true })
      },
    }))
    const tabs = wrapper.findAll('.uid-kanban__tab')
    expect(tabs.map((t) => t.text())).toEqual(['Board', 'Markup'])
    expect(wrapper.find('.uid-kanban__lock').attributes('aria-label')).toBe('Lock changes')
  })

  it('adds the first lane to a board without lanes; the cards are in it', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true } })
    expect(wrapper.find('.uid-board__lane-title').exists()).toBe(false)
    await wrapper.find('.uid-kanban__add-lane').trigger('click')
    await nextTick()
    const name = wrapper.findAllComponents(UidInput).find((c) => (c.element as HTMLElement).closest?.('.uid-kanban__lane-form'))!
    name.vm.$emit('update:modelValue', 'Team A')
    await nextTick()
    document.body.querySelector('form.uid-kanban__lane-form')!.dispatchEvent(new Event('submit'))
    await nextTick()
    const next = wrapper.emitted('change')?.[0]?.[0] as string
    expect(next).toBe(SOURCE.replace('tags: payments=info\n', 'tags: payments=info\nlanes: Team A\n'))
    await wrapper.setProps({ source: next })
    expect(wrapper.findAll('.uid-board__lane-title').map((l) => l.find('.uid-kanban__lane-title').text())).toEqual(['Team A'])
    expect(wrapper.findAll('.uid-kanban__card')).toHaveLength(4)
  })

  it('refuses a lane name that is taken', async () => {
    const source = SOURCE.replace('tags: payments=info', 'lanes: A, B')
    const wrapper = mount(UidKanban, { props: { source, editable: true } })
    await wrapper.find('.uid-kanban__add-lane').trigger('click')
    await nextTick()
    const name = wrapper.findAllComponents(UidInput).find((c) => (c.element as HTMLElement).closest?.('.uid-kanban__lane-form'))!
    name.vm.$emit('update:modelValue', 'B')
    await nextTick()
    expect(document.body.querySelector('.uid-kanban__lane-form')?.textContent).toContain('Дорожка с таким названием уже есть')
    document.body.querySelector('form.uid-kanban__lane-form')!.dispatchEvent(new Event('submit'))
    await nextTick()
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('renames and removes a lane from its header', async () => {
    const source = SOURCE.replace('tags: payments=info', 'lanes: A, B').replace('- Refunds !high', '- Refunds !high {lane: B}')
    const wrapper = mount(UidKanban, { props: { source, editable: true } })
    const heads = wrapper.findAll('.uid-kanban__lane-head')
    expect(heads.map((h) => h.find('.uid-kanban__lane-title').text())).toEqual(['A', 'B'])
    // Rename B.
    await heads[1]!.findAll('button')[0]!.trigger('click')
    await nextTick()
    const name = wrapper.findAllComponents(UidInput).find((c) => (c.element as HTMLElement).closest?.('.uid-kanban__lane-form'))!
    expect(name.props('modelValue')).toBe('B')
    name.vm.$emit('update:modelValue', 'Bee')
    await nextTick()
    document.body.querySelector('form.uid-kanban__lane-form')!.dispatchEvent(new Event('submit'))
    await nextTick()
    const renamed = wrapper.emitted('change')?.[0]?.[0] as string
    expect(renamed).toBe(source.replace('lanes: A, B', 'lanes: A, Bee').replace('{lane: B}', '{lane: Bee}'))
    // Remove Bee: its card goes to A, the only other lane.
    await wrapper.findAll('.uid-kanban__lane-head')[1]!.findAll('button')[1]!.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.uid-kanban__lane-form')?.textContent).toContain('Перенести её карточки в (1)')
    const select = wrapper.findAllComponents(UidSelect).find((c) => (c.element as HTMLElement).closest?.('.uid-kanban__lane-form')) as unknown as VueWrapper
    expect((select.props() as { modelValue?: unknown }).modelValue).toBe('A')
    document.body.querySelector('form.uid-kanban__lane-form')!.dispatchEvent(new Event('submit'))
    await nextTick()
    const removed = wrapper.emitted('change')?.[1]?.[0] as string
    expect(removed).toBe(renamed.replace('lanes: A, Bee', 'lanes: A').replace('- Refunds !high {lane: Bee}', '- Refunds !high {lane: A}'))
  })

  it('shows a card with a lane the setting does not name in the first lane', () => {
    const source = SOURCE.replace('tags: payments=info', 'lanes: A, B').replace('- Refunds !high', '- Refunds !high {lane: Gone}')
    const wrapper = mount(UidKanban, { props: { source } })
    expect(wrapper.findAll('.uid-board__lane')[0]!.findAll('.uid-kanban__card')).toHaveLength(4)
    expect(wrapper.find('.uid-kanban__lane-head button').exists()).toBe(false)
  })

  it('links addresses in titles and descriptions, shows pictures and counts them on the card', async () => {
    const source = `## A
- See https://example.com/T-1 now
  Details: https://jira.example.com/browse/T-1 and [docs](https://example.com/docs).
  ![shot one](https://example.com/1.png)
  ![bad](javascript:alert(1))
  ![two](/files/2.png)
`
    const wrapper = mount(UidKanban, { props: { source } })
    expect(wrapper.find('.uid-kanban__card-title a').attributes('href')).toBe('https://example.com/T-1')
    expect(wrapper.find('.uid-kanban__has-images').text()).toBe('2')
    await wrapper.find('.uid-board__card').trigger('click')
    await nextTick()
    const details = document.body.querySelector('.uid-kanban__description')!
    const links = [...details.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.getAttribute('target')])
    expect(links).toEqual([['https://jira.example.com/browse/T-1', '_blank'], ['https://example.com/docs', '_blank']])
    const imgs = [...details.querySelectorAll('img')]
    expect(imgs.map((i) => [i.getAttribute('src'), i.getAttribute('loading')])).toEqual([['https://example.com/1.png', 'lazy'], ['/files/2.png', 'lazy']])
    expect(details.querySelectorAll('[src*="javascript"], [href*="javascript"]')).toHaveLength(0)
    imgs[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    const box = document.body.querySelector('.uid-kanban__lightbox')!
    expect(box.querySelector('img')?.getAttribute('src')).toBe('https://example.com/1.png')
    expect(box.querySelector('a')?.getAttribute('target')).toBe('_blank')
  })

  it('without uploadImage the card form has no upload controls', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true } })
    await wrapper.findAll('.uid-board__card')[1]!.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.uid-kanban__upload')).toBeNull()
  })

  it('uploads a pasted image into the description and saves it', async () => {
    const uploads: File[] = []
    const uploadImage = (file: File): Promise<{ url: string; name?: string }> => {
      uploads.push(file)
      return Promise.resolve({ url: 'https://cdn.example.com/s 1.png', name: 'screen' })
    }
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true, uploadImage } })
    await wrapper.findAll('.uid-board__card')[1]!.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.uid-kanban__upload button')?.textContent).toContain('Прикрепить изображение')
    const file = new File(['x'], 'image.png', { type: 'image/png' })
    const text = new File(['x'], 'a.txt', { type: 'text/plain' })
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: { files: [text, file], items: [] } })
    document.body.querySelector('.uid-kanban__description-field textarea')!.dispatchEvent(paste)
    expect(paste.defaultPrevented).toBe(true)
    await flushPromises()
    expect(uploads).toEqual([file])
    const area = wrapper.findAllComponents(UidTextarea)[0]!
    expect(area.props('modelValue')).toBe('Partial refunds.\n![screen](<https://cdn.example.com/s 1.png>)')
    expect(document.body.querySelectorAll('.uid-kanban__thumb img')).toHaveLength(1)
    document.body.querySelector('form.uid-kanban__form')!.dispatchEvent(new Event('submit'))
    await nextTick()
    const next = wrapper.emitted('change')?.[0]?.[0] as string
    expect(next).toContain('- Refunds !high\n  Partial refunds.\n  ![screen](<https://cdn.example.com/s 1.png>)\n')
  })

  it('a pasted text is left to the textarea', async () => {
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true, uploadImage: () => Promise.resolve({ url: 'x' }) } })
    await wrapper.findAll('.uid-board__card')[1]!.trigger('click')
    await nextTick()
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: { files: [], items: [] } })
    document.body.querySelector('.uid-kanban__description-field textarea')!.dispatchEvent(paste)
    expect(paste.defaultPrevented).toBe(false)
  })

  it('shows why an upload failed and holds Save while uploading', async () => {
    let reject: (e: Error) => void = () => {}
    const uploadImage = (): Promise<{ url: string }> => new Promise((_, r) => { reject = r })
    const wrapper = mount(UidKanban, { props: { source: SOURCE, editable: true, uploadImage } })
    await wrapper.findAll('.uid-board__card')[1]!.trigger('click')
    await nextTick()
    const drop = new Event('drop', { bubbles: true, cancelable: true })
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [new File(['x'], 'a.png', { type: 'image/png' })], items: [], types: ['Files'] } })
    document.body.querySelector('.uid-kanban__description-field')!.dispatchEvent(drop)
    await nextTick()
    const save = document.body.querySelector<HTMLButtonElement>('.uid-kanban__buttons button[type="submit"]')!
    expect(save.disabled).toBe(true)
    expect(document.body.querySelector('.uid-kanban__upload button')?.textContent).toContain('Загрузка')
    reject(new Error('Too large'))
    await flushPromises()
    expect(document.body.querySelector('.uid-kanban__upload-error')?.textContent).toBe('Не удалось загрузить изображение: Too large')
    expect(save.disabled).toBe(false)
    expect(wrapper.findAllComponents(UidTextarea)[0]!.props('modelValue')).toBe('Partial refunds.')
  })
})
