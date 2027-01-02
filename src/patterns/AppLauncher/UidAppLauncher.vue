<script setup lang="ts">
import './UidAppLauncher.css'
import { computed, ref } from 'vue'
import { Check, ChevronDown, ChevronUp, GripVertical, Lock, Plus, RotateCcw, Settings2, X } from 'lucide-vue-next'
import UidIcon from '../../icons/UidIcon.vue'
import UidNotificationBadge from '../../components/NotificationBadge/UidNotificationBadge.vue'
import UidAppLauncherIcon from './UidAppLauncherIcon.vue'
import { useLocale } from '../../composables/useLocale.js'
import { en } from '../../locales/en.js'
import { isSafeAppHref, moveKeyBy, moveKeyTo, requiredFirst } from './layout.js'
import type { UidAppLauncherApp, UidAppLauncherLayout } from './types.js'

export interface UidAppLauncherProps {
  /** The pinned apps, in the order they are shown; the required ones always come first. */
  apps: UidAppLauncherApp[]
  /** Apps the person may add to the pinned ones. */
  available?: UidAppLauncherApp[]
  /** What waits in an app, by its key. The current app keeps it on its own bell. */
  badges?: Record<string, number>
  /** Whether the person may change the set and the order (the Customize button). */
  editable?: boolean
  label?: string
}

const props = withDefaults(defineProps<UidAppLauncherProps>(), {
  available: () => [],
  badges: () => ({}),
  editable: true,
  label: undefined,
})

const editing = defineModel<boolean>('editing', { default: false })

const emit = defineEmits<{
  'update:layout': [layout: UidAppLauncherLayout]
  reset: []
  select: [app: UidAppLauncherApp, event: MouseEvent]
}>()

const locale = useLocale()
const t = computed(() => locale.value.appLauncher ?? en.appLauncher!)

const shown = computed(() => requiredFirst(props.apps.filter((app) => isSafeAppHref(app.href))))
const keys = computed(() => shown.value.map((app) => app.key))
const locked = computed(() => new Set(shown.value.filter((app) => app.required).map((app) => app.key)))
const addable = computed(() => props.available.filter((app) => isSafeAppHref(app.href) && !keys.value.includes(app.key)))
const isEditing = computed(() => props.editable && editing.value)

const sections = computed(() => {
  const order: string[] = []
  const byGroup = new Map<string, UidAppLauncherApp[]>()
  for (const app of shown.value) {
    const group = app.group ?? ''
    if (!byGroup.has(group)) {
      byGroup.set(group, [])
      order.push(group)
    }
    byGroup.get(group)!.push(app)
  }
  return order.map((group) => ({ group, apps: byGroup.get(group)! }))
})

function count(app: UidAppLauncherApp): number {
  return app.current ? 0 : Math.max(0, Math.floor(props.badges[app.key] ?? 0))
}

function nameOf(app: UidAppLauncherApp): string {
  const n = count(app)
  return n > 0 ? `${app.label}, ${n}` : app.label
}

function publish(pinned: string[]): void {
  emit('update:layout', { pinned })
}

function canMove(app: UidAppLauncherApp, delta: -1 | 1): boolean {
  return moveKeyBy(keys.value, app.key, delta, locked.value) !== null
}

function move(app: UidAppLauncherApp, delta: -1 | 1): void {
  const next = moveKeyBy(keys.value, app.key, delta, locked.value)
  if (next) publish(next)
}

function remove(app: UidAppLauncherApp): void {
  if (!app.required) publish(keys.value.filter((key) => key !== app.key))
}

function add(app: UidAppLauncherApp): void {
  publish([...keys.value, app.key])
}

const dragKey = ref<string | null>(null)
const overKey = ref<string | null>(null)

function onDragStart(event: DragEvent, app: UidAppLauncherApp): void {
  if (app.required) {
    event.preventDefault()
    return
  }
  dragKey.value = app.key
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', app.key)
  }
}

function onDragOver(event: DragEvent, app: UidAppLauncherApp): void {
  if (dragKey.value === null || app.required || app.key === dragKey.value) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  overKey.value = app.key
}

function onDrop(event: DragEvent, app: UidAppLauncherApp): void {
  event.preventDefault()
  const key = dragKey.value
  onDragEnd()
  if (key === null) return
  const next = moveKeyTo(keys.value, key, app.key, locked.value)
  if (next) publish(next)
}

function onDragEnd(): void {
  dragKey.value = null
  overKey.value = null
}
</script>

<template>
  <section
    class="uid-app-launcher"
    :aria-label="label ?? t.label"
  >
    <div
      v-if="editable"
      class="uid-app-launcher__bar"
    >
      <button
        type="button"
        class="uid-app-launcher__toggle"
        data-test="app-launcher-toggle"
        @click="editing = !editing"
      >
        <UidIcon
          :icon="isEditing ? Check : Settings2"
          :size="14"
        />
        {{ isEditing ? t.done : t.customize }}
      </button>
    </div>

    <template v-if="!isEditing">
      <p
        v-if="shown.length === 0"
        class="uid-app-launcher__empty"
      >
        {{ t.empty }}
      </p>
      <div
        v-for="section in sections"
        :key="section.group"
        class="uid-app-launcher__section"
      >
        <h3
          v-if="section.group"
          class="uid-app-launcher__group-title"
        >
          {{ section.group }}
        </h3>
        <div class="uid-app-launcher__grid">
          <a
            v-for="app in section.apps"
            :key="app.key"
            class="uid-app-launcher__tile"
            :class="{ 'uid-app-launcher__tile--current': app.current }"
            :href="app.href"
            :target="app.target === 'blank' ? '_blank' : undefined"
            :rel="app.target === 'blank' ? 'noopener noreferrer' : undefined"
            :aria-current="app.current ? 'page' : undefined"
            :aria-label="count(app) > 0 ? nameOf(app) : undefined"
            :data-key="app.key"
            @click="emit('select', app, $event)"
          >
            <UidNotificationBadge
              :count="count(app)"
              :max="99"
              class="uid-app-launcher__badge"
            >
              <UidAppLauncherIcon :app="app" />
            </UidNotificationBadge>
            <span class="uid-app-launcher__name">{{ app.label }}</span>
          </a>
        </div>
      </div>
    </template>

    <template v-else>
      <ul class="uid-app-launcher__rows">
        <li
          v-for="app in shown"
          :key="app.key"
          class="uid-app-launcher__row"
          :class="{
            'uid-app-launcher__row--locked': app.required,
            'uid-app-launcher__row--dragging': dragKey === app.key,
            'uid-app-launcher__row--over': overKey === app.key,
          }"
          :data-key="app.key"
          :draggable="!app.required"
          @dragstart="onDragStart($event, app)"
          @dragover="onDragOver($event, app)"
          @dragleave="overKey = null"
          @drop="onDrop($event, app)"
          @dragend="onDragEnd"
        >
          <span
            class="uid-app-launcher__grip"
            aria-hidden="true"
          >
            <UidIcon
              :icon="app.required ? Lock : GripVertical"
              :size="16"
            />
          </span>
          <UidAppLauncherIcon
            :app="app"
            :size="18"
          />
          <span class="uid-app-launcher__name uid-app-launcher__name--row">{{ app.label }}</span>
          <span
            v-if="app.required"
            class="uid-app-launcher__hint"
          >{{ t.required }}</span>
          <template v-else>
            <button
              type="button"
              class="uid-app-launcher__icon-btn"
              :aria-label="`${t.moveUp}: ${app.label}`"
              :aria-disabled="!canMove(app, -1) || undefined"
              data-test="app-launcher-up"
              @click="move(app, -1)"
            >
              <UidIcon
                :icon="ChevronUp"
                :size="16"
              />
            </button>
            <button
              type="button"
              class="uid-app-launcher__icon-btn"
              :aria-label="`${t.moveDown}: ${app.label}`"
              :aria-disabled="!canMove(app, 1) || undefined"
              data-test="app-launcher-down"
              @click="move(app, 1)"
            >
              <UidIcon
                :icon="ChevronDown"
                :size="16"
              />
            </button>
            <button
              type="button"
              class="uid-app-launcher__icon-btn"
              :aria-label="`${t.remove}: ${app.label}`"
              data-test="app-launcher-remove"
              @click="remove(app)"
            >
              <UidIcon
                :icon="X"
                :size="16"
              />
            </button>
          </template>
        </li>
      </ul>

      <template v-if="addable.length">
        <h3 class="uid-app-launcher__group-title">
          {{ t.available }}
        </h3>
        <ul class="uid-app-launcher__rows">
          <li
            v-for="app in addable"
            :key="app.key"
            class="uid-app-launcher__row"
            :data-key="app.key"
          >
            <UidAppLauncherIcon
              :app="app"
              :size="18"
            />
            <span class="uid-app-launcher__name uid-app-launcher__name--row">{{ app.label }}</span>
            <button
              type="button"
              class="uid-app-launcher__icon-btn"
              :aria-label="`${t.add}: ${app.label}`"
              data-test="app-launcher-add"
              @click="add(app)"
            >
              <UidIcon
                :icon="Plus"
                :size="16"
              />
            </button>
          </li>
        </ul>
      </template>

      <button
        type="button"
        class="uid-app-launcher__reset"
        data-test="app-launcher-reset"
        @click="emit('reset')"
      >
        <UidIcon
          :icon="RotateCcw"
          :size="14"
        />
        {{ t.reset }}
      </button>
    </template>
  </section>
</template>
