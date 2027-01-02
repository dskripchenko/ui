import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'
import { BookOpen, GitBranch, ListChecks, MessageSquare, Newspaper } from '../../icons/index.js'
import UidAppLauncher from './UidAppLauncher.vue'
import type { UidAppLauncherApp, UidAppLauncherLayout } from './types.js'

const tasks: UidAppLauncherApp = { key: 'tasks', label: 'Задачи', href: '#tasks', icon: ListChecks, required: true, current: true }
const docs: UidAppLauncherApp = { key: 'docs', label: 'Документация', href: '#docs', icon: BookOpen, group: 'Работа' }
const chat: UidAppLauncherApp = { key: 'chat', label: 'Сообщения', href: '#chat', icon: MessageSquare, group: 'Работа' }
const repo: UidAppLauncherApp = { key: 'repo', label: 'Репозиторий', href: '#repo', icon: GitBranch, group: 'Разработка', target: 'blank' }
const news: UidAppLauncherApp = { key: 'news', label: 'Новости', href: '#news', icon: Newspaper, group: 'Разработка' }

const meta: Meta<typeof UidAppLauncher> = {
  title: 'Patterns/AppLauncher',
  component: UidAppLauncher,
  tags: ['autodocs'],
  args: { apps: [tasks, docs, chat, repo], available: [news], label: 'Приложения' },
  decorators: [() => ({ template: '<div style="width: 22rem"><story /></div>' })],
}

export default meta
type Story = StoryObj<typeof UidAppLauncher>

export const Default: Story = {}

export const WithCounters: Story = {
  args: { badges: { chat: 3, docs: 120, tasks: 7 } },
}

export const Grouped: Story = {
  args: { apps: [tasks, docs, chat, repo, news], available: [] },
}

export const WithoutCustomize: Story = {
  args: { editable: false },
}

export const Editing: Story = {
  args: { editing: true },
}

export const Empty: Story = {
  args: { apps: [], available: [] },
}

export const Interactive: Story = {
  render: (args) => ({
    components: { UidAppLauncher },
    setup() {
      const all = [tasks, docs, chat, repo, news]
      const pinned = ref(['tasks', 'docs', 'chat'])
      const editing = ref(true)
      const byKey = (keys: string[]) => keys.map((key) => all.find((app) => app.key === key)!)
      const onLayout = (layout: UidAppLauncherLayout) => { pinned.value = layout.pinned }
      return { args, pinned, editing, byKey, all, onLayout, reset: () => { pinned.value = ['tasks', 'docs', 'chat'] } }
    },
    template: `
      <UidAppLauncher
        v-bind="args"
        v-model:editing="editing"
        :apps="byKey(pinned)"
        :available="all.filter((app) => !pinned.includes(app.key))"
        @update:layout="onLayout"
        @reset="reset"
      />
    `,
  }),
}
