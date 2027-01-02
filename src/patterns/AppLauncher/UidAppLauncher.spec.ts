import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { BookOpen, ListChecks, MessageSquare } from '../../icons/index.js'
import UidAppLauncher from './UidAppLauncher.vue'
import type { UidAppLauncherApp } from './types.js'

const apps: UidAppLauncherApp[] = [
  { key: 'docs', label: 'Docs', href: 'https://docs.example.test/', icon: BookOpen, required: true },
  { key: 'tasks', label: 'Tasks', href: 'https://tasks.example.test/', icon: ListChecks },
  { key: 'chat', label: 'Chat', href: '/chat', icon: MessageSquare, target: 'blank' },
]
const available: UidAppLauncherApp[] = [{ key: 'wiki', label: 'Wiki', href: 'https://wiki.example.test/' }]

const editing = (props: Record<string, unknown> = {}) =>
  mount(UidAppLauncher, { props: { apps, available, editing: true, ...props } })

const rowKeys = (wrapper: ReturnType<typeof editing>) =>
  wrapper.findAll('.uid-app-launcher__rows')[0]!.findAll('li').map((li) => li.attributes('data-key'))

describe('UidAppLauncher', () => {
  it('shows a link per app, in a new tab only when asked to', () => {
    const wrapper = mount(UidAppLauncher, { props: { apps, label: 'Quick access' } })
    const links = wrapper.findAll('a')
    expect(wrapper.find('section').attributes('aria-label')).toBe('Quick access')
    expect(links.map((a) => a.attributes('href'))).toEqual(['https://docs.example.test/', 'https://tasks.example.test/', '/chat'])
    expect(links[2]?.attributes('target')).toBe('_blank')
    expect(links[2]?.attributes('rel')).toBe('noopener noreferrer')
    expect(links[0]?.attributes('target')).toBeUndefined()
  })

  it('puts the required apps first whatever the order it is given', () => {
    const wrapper = mount(UidAppLauncher, { props: { apps: [apps[1]!, apps[2]!, apps[0]!] } })
    expect(wrapper.findAll('a').map((a) => a.attributes('data-key'))).toEqual(['docs', 'tasks', 'chat'])
  })

  it('does not show an app whose address is not http(s) or relative', () => {
    const wrapper = mount(UidAppLauncher, { props: { apps: [...apps, { key: 'evil', label: 'Evil', href: 'java\tscript:alert(1)' }] } })
    expect(wrapper.findAll('a')).toHaveLength(3)
    expect(wrapper.html()).not.toContain('javascript')
  })

  it('shows the first letter of an app without an icon', () => {
    const wrapper = mount(UidAppLauncher, { props: { apps: [{ key: 'w', label: 'Wiki', href: '/w' }] } })
    expect(wrapper.find('.uid-app-launcher__letter').text()).toBe('W')
  })

  it('shows a count over the icon of another app, never on the current one, and names it', () => {
    const wrapper = mount(UidAppLauncher, {
      props: { apps: [{ ...apps[0]!, current: true }, apps[1]!, apps[2]!], badges: { docs: 9, tasks: 3 } },
    })
    const [docs, tasks, chat] = wrapper.findAll('a')
    expect(docs?.find('.uid-notification-badge__count').exists()).toBe(false)
    expect(docs?.attributes('aria-current')).toBe('page')
    expect(tasks?.find('.uid-notification-badge__count').text()).toBe('3')
    expect(tasks?.attributes('aria-label')).toBe('Tasks, 3')
    expect(chat?.attributes('aria-label')).toBeUndefined()
  })

  it('groups the apps under the headings of their groups', () => {
    const wrapper = mount(UidAppLauncher, {
      props: { apps: [{ ...apps[1]!, group: 'Work' }, { ...apps[2]!, group: 'Talk' }, { ...apps[0]!, group: 'Work' }] },
    })
    expect(wrapper.findAll('.uid-app-launcher__group-title').map((h) => h.text())).toEqual(['Work', 'Talk'])
    expect(wrapper.findAll('.uid-app-launcher__section')[0]?.findAll('a')).toHaveLength(2)
  })

  it('says so when there is nothing to show', () => {
    expect(mount(UidAppLauncher, { props: { apps: [] } }).find('.uid-app-launcher__empty').text()).toBe('Пока нет приложений')
  })

  it('reports a click with the app', async () => {
    const wrapper = mount(UidAppLauncher, { props: { apps } })
    await wrapper.findAll('a')[1]!.trigger('click')
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ key: 'tasks' })
  })

  it('has no Customize button, and never edits, when the person may not', () => {
    const wrapper = mount(UidAppLauncher, { props: { apps, editable: false, editing: true } })
    expect(wrapper.find('[data-test="app-launcher-toggle"]').exists()).toBe(false)
    expect(wrapper.findAll('a')).toHaveLength(3)
  })

  it('switches the editing mode with its button', async () => {
    const wrapper = mount(UidAppLauncher, { props: { apps } })
    await wrapper.find('[data-test="app-launcher-toggle"]').trigger('click')
    expect(wrapper.emitted('update:editing')?.[0]).toEqual([true])
  })

  describe('editing', () => {
    it('lists the apps with a lock on the required ones, and the available ones apart', () => {
      const wrapper = editing()
      expect(rowKeys(wrapper)).toEqual(['docs', 'tasks', 'chat'])
      const docs = wrapper.find('[data-key="docs"]')
      expect(docs.classes()).toContain('uid-app-launcher__row--locked')
      expect(docs.attributes('draggable')).toBe('false')
      expect(docs.find('[data-test="app-launcher-remove"]').exists()).toBe(false)
      expect(wrapper.find('[data-key="tasks"]').attributes('draggable')).toBe('true')
      expect(wrapper.findAll('.uid-app-launcher__rows')[1]?.findAll('li').map((li) => li.attributes('data-key'))).toEqual(['wiki'])
    })

    it('removes an app and adds an available one', async () => {
      const wrapper = editing()
      await wrapper.find('[data-key="tasks"] [data-test="app-launcher-remove"]').trigger('click')
      expect(wrapper.emitted('update:layout')?.[0]).toEqual([{ pinned: ['docs', 'chat'] }])
      await wrapper.find('[data-key="wiki"] [data-test="app-launcher-add"]').trigger('click')
      expect(wrapper.emitted('update:layout')?.[1]).toEqual([{ pinned: ['docs', 'tasks', 'chat', 'wiki'] }])
    })

    it('moves an app with the buttons, but not above a required one or past the end', async () => {
      const wrapper = editing()
      await wrapper.find('[data-key="chat"] [data-test="app-launcher-up"]').trigger('click')
      expect(wrapper.emitted('update:layout')?.[0]).toEqual([{ pinned: ['docs', 'chat', 'tasks'] }])
      await wrapper.find('[data-key="tasks"] [data-test="app-launcher-up"]').trigger('click')
      await wrapper.find('[data-key="chat"] [data-test="app-launcher-down"]').trigger('click')
      expect(wrapper.emitted('update:layout')).toHaveLength(1)
      expect(wrapper.find('[data-key="tasks"] [data-test="app-launcher-up"]').attributes('aria-disabled')).toBe('true')
      expect(wrapper.find('[data-key="chat"] [data-test="app-launcher-down"]').attributes('aria-disabled')).toBe('true')
    })

    it('names the buttons after the app', () => {
      const wrapper = editing()
      expect(wrapper.find('[data-key="tasks"] [data-test="app-launcher-up"]').attributes('aria-label')).toBe('Выше: Tasks')
      expect(wrapper.find('[data-key="wiki"] [data-test="app-launcher-add"]').attributes('aria-label')).toBe('Добавить: Wiki')
    })

    it('reorders by dragging, and leaves a required app where it is', async () => {
      const wrapper = editing()
      await wrapper.find('[data-key="tasks"]').trigger('dragstart', { dataTransfer: { setData: () => undefined } })
      await wrapper.find('[data-key="chat"]').trigger('dragover')
      expect(wrapper.find('[data-key="chat"]').classes()).toContain('uid-app-launcher__row--over')
      await wrapper.find('[data-key="chat"]').trigger('drop')
      expect(wrapper.emitted('update:layout')?.[0]).toEqual([{ pinned: ['docs', 'chat', 'tasks'] }])

      await wrapper.find('[data-key="chat"]').trigger('dragstart', { dataTransfer: { setData: () => undefined } })
      await wrapper.find('[data-key="docs"]').trigger('drop')
      expect(wrapper.emitted('update:layout')).toHaveLength(1)
    })

    it('asks the host to reset to the defaults', async () => {
      const wrapper = editing()
      await wrapper.find('[data-test="app-launcher-reset"]').trigger('click')
      expect(wrapper.emitted('reset')).toHaveLength(1)
    })
  })
})
