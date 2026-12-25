<script setup lang="ts">
import './UidDatePicker.css'
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import type { Size } from '../../types/index.js'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import UidIcon from '../../icons/UidIcon.vue'
import { useLocale } from '../../composables/useLocale.js'
import { useFloatingPanel } from '../../composables/useFloatingPanel.js'
import { useTriggerAttrs } from '../../composables/useControlAttrs.js'
import { maskDateText, parseDateText } from '../../utils/dateText.js'
import { isClearKey } from '../../utils/clearKey.js'

export interface UidDatePickerProps {
  /** Control height of the shared size scale (`--uid-size-sm|md|lg`). */
  size?: Size
  min?: string
  max?: string
  disabled?: boolean
  placeholder?: string
  format?: (date: Date) => string
  /** The value is a text field: a date can be typed or pasted (DD.MM.YYYY, YYYY-MM-DD, 8 digits); the calendar opens by its button. */
  editable?: boolean
}

const props = withDefaults(defineProps<UidDatePickerProps>(), {
  size: 'md',
  min: undefined,
  max: undefined,
  disabled: false,
  format: undefined,
  editable: false,
})

const emit = defineEmits<{
  /** Editable only: the text left in the field is not a date inside `min`/`max`; the value is cleared. */
  invalid: [text: string]
}>()

// A name given to the control (aria-label) belongs on its trigger, the combobox.
defineOptions({ inheritAttrs: false })
const { rootAttrs, namingAttrs } = useTriggerAttrs()

const locale = useLocale()
const placeholderText = computed(() => props.placeholder ?? locale.value.datePicker.placeholder)
const months = computed(() => locale.value.datePicker.months)
const weekdays = computed(() => locale.value.datePicker.weekdaysShort)

const model = defineModel<string | null>({ default: null })

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const gridRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const { panelStyle, containsTarget } = useFloatingPanel(triggerRef, panelRef, isOpen)
const focusedISO = ref<string | null>(null)

const today = new Date()

const viewYear = ref(today.getFullYear())
const viewMonth = ref(today.getMonth())

function parseISO(s: string): Date {
  return new Date(s + 'T00:00:00')
}

function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function formatDisplay(s: string): string {
  if (props.format) return props.format(parseISO(s))
  const d = parseISO(s)
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`
}

const displayValue = computed(() => model.value ? formatDisplay(model.value) : '')

const draft = ref<string | null>(null)
const invalid = ref(false)
const inputText = computed(() => draft.value ?? displayValue.value)

function inRange(iso: string): boolean {
  return !isDisabled(iso)
}

function commitDraft(): void {
  const text = draft.value
  if (text === null) return
  if (text.trim() === '') {
    draft.value = null
    invalid.value = false
    model.value = null
    return
  }
  const iso = parseDateText(text)
  if (iso && inRange(iso)) {
    invalid.value = false
    draft.value = null
    model.value = iso
    return
  }
  invalid.value = true
  model.value = null
  emit('invalid', text)
}

function onInput(e: Event): void {
  const el = e.target as HTMLInputElement
  const previous = draft.value ?? displayValue.value
  const text = maskDateText(el.value, previous)
  el.value = text
  draft.value = text
  invalid.value = false
  if (text.trim() === '') {
    commitDraft()
    return
  }
  const iso = parseDateText(text)
  if (iso && inRange(iso)) model.value = iso
}

function onInputKeydown(e: KeyboardEvent): void {
  if (e.key === 'Enter') commitDraft()
  else if (e.key === 'ArrowDown' && (e.altKey || !isOpen.value)) { e.preventDefault(); open() }
  else if (e.key === 'Escape' && isOpen.value) { e.stopPropagation(); close() }
}

function onInputBlur(): void {
  if (!isOpen.value) commitDraft()
}

watch(model, (value) => {
  if (draft.value === null) return
  if (value === null && invalid.value) return
  if (value !== parseDateText(draft.value)) {
    draft.value = null
    invalid.value = false
  }
})

const focusTarget = (): HTMLElement | null => (props.editable ? inputRef.value : triggerRef.value)

interface CalendarDay {
  date: Date
  iso: string
  current: boolean
}

const calendarDays = computed((): CalendarDay[] => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1)
  const lastDay = new Date(viewYear.value, viewMonth.value + 1, 0)
  const startOffset = (firstDay.getDay() + 6) % 7

  const days: CalendarDay[] = []

  for (let i = startOffset; i > 0; i--) {
    const d = new Date(viewYear.value, viewMonth.value, 1 - i)
    days.push({ date: d, iso: toISO(d), current: false })
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(viewYear.value, viewMonth.value, d)
    days.push({ date, iso: toISO(date), current: true })
  }

  let next = 1
  while (days.length < 42) {
    const d = new Date(viewYear.value, viewMonth.value + 1, next++)
    days.push({ date: d, iso: toISO(d), current: false })
  }

  return days
})

const todayISO = computed(() => toISO(today))

function isDisabled(iso: string): boolean {
  if (props.min && iso < props.min) return true
  if (props.max && iso > props.max) return true
  return false
}

function open() {
  if (props.disabled) return
  if (model.value) {
    const d = parseISO(model.value)
    viewYear.value = d.getFullYear()
    viewMonth.value = d.getMonth()
    focusedISO.value = model.value
  } else {
    viewYear.value = today.getFullYear()
    viewMonth.value = today.getMonth()
    focusedISO.value = toISO(today)
  }
  isOpen.value = true
  nextTick(focusActiveDay)
}

function focusActiveDay(): void {
  const iso = focusedISO.value
  if (!iso || !gridRef.value) return
  const btn = gridRef.value.querySelector<HTMLElement>(`[data-iso="${iso}"]`)
  btn?.focus()
}

function moveFocus(days: number): void {
  if (!focusedISO.value) return
  const d = parseISO(focusedISO.value)
  d.setDate(d.getDate() + days)
  focusedISO.value = toISO(d)
  if (d.getFullYear() !== viewYear.value || d.getMonth() !== viewMonth.value) {
    viewYear.value = d.getFullYear()
    viewMonth.value = d.getMonth()
  }
  nextTick(focusActiveDay)
}

function onGridKeydown(e: KeyboardEvent): void {
  switch (e.key) {
    case 'ArrowLeft':  e.preventDefault(); moveFocus(-1); break
    case 'ArrowRight': e.preventDefault(); moveFocus(1); break
    case 'ArrowUp':    e.preventDefault(); moveFocus(-7); break
    case 'ArrowDown':  e.preventDefault(); moveFocus(7); break
    case 'Home':       e.preventDefault(); moveFocus(-((parseISO(focusedISO.value!).getDay() + 6) % 7)); break
    case 'End':        e.preventDefault(); moveFocus(6 - ((parseISO(focusedISO.value!).getDay() + 6) % 7)); break
    case 'PageUp':     e.preventDefault(); moveFocus(-30); break
    case 'PageDown':   e.preventDefault(); moveFocus(30); break
    case 'Enter':
    case ' ':
      if (focusedISO.value) {
        e.preventDefault()
        const day = calendarDays.value.find(d => d.iso === focusedISO.value)
        if (day) selectDay(day)
      }
      break
    case 'Escape':
      // Ours to handle: an enclosing modal must not close with the picker.
      e.stopPropagation()
      e.preventDefault()
      close()
      focusTarget()?.focus()
      break
  }
}

function close() {
  isOpen.value = false
}

function toggle() {
  if (isOpen.value) close(); else open()
}

function selectDay(day: CalendarDay) {
  if (isDisabled(day.iso)) return
  draft.value = null
  invalid.value = false
  model.value = day.iso
  close()
  focusTarget()?.focus()
}

function prevMonth() {
  if (viewMonth.value === 0) { viewMonth.value = 11; viewYear.value-- }
  else viewMonth.value--
}

function nextMonth() {
  if (viewMonth.value === 11) { viewMonth.value = 0; viewYear.value++ }
  else viewMonth.value++
}

function clearValue(e: Event) {
  e.stopPropagation()
  draft.value = null
  invalid.value = false
  model.value = null
  if (props.editable) inputRef.value?.focus()
}

function onOutsideClick(e: PointerEvent) {
  const target = e.target as Node
  if (!containerRef.value?.contains(target) && !containsTarget(target)) {
    close()
    if (props.editable) commitDraft()
  }
}

watch(isOpen, (val) => {
  if (val) document.addEventListener('pointerdown', onOutsideClick)
  else document.removeEventListener('pointerdown', onOutsideClick)
})

function onTriggerKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() }
  else if (e.key === 'Escape' && isOpen.value) { e.stopPropagation(); close() }
  else if (isClearKey(e) && model.value && !props.disabled && !isOpen.value) { e.preventDefault(); clearValue(e) }
}

onUnmounted(() => document.removeEventListener('pointerdown', onOutsideClick))
</script>

<template>
  <div
    v-bind="rootAttrs()"
    ref="containerRef"
    class="uid-datepicker"
    :class="[`uid-datepicker--${size}`, { 'uid-datepicker--open': isOpen, 'uid-datepicker--disabled': disabled, 'uid-datepicker--invalid': invalid }]"
  >
    <div
      ref="triggerRef"
      class="uid-datepicker__trigger"
      :class="{ 'uid-datepicker__trigger--editable': editable }"
      :role="editable ? undefined : 'combobox'"
      :tabindex="editable ? undefined : 0"
      :aria-haspopup="editable ? undefined : 'dialog'"
      :aria-expanded="editable ? undefined : isOpen"
      :aria-label="editable ? undefined : placeholderText"
      :aria-disabled="editable ? undefined : disabled"
      v-bind="editable ? undefined : namingAttrs()"
      @click="editable ? undefined : toggle()"
      @keydown="editable ? undefined : onTriggerKeydown($event)"
    >
      <input
        v-if="editable"
        ref="inputRef"
        type="text"
        class="uid-datepicker__input"
        role="combobox"
        autocomplete="off"
        inputmode="numeric"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        :aria-label="placeholderText"
        :aria-invalid="invalid ? 'true' : undefined"
        :placeholder="placeholderText"
        :disabled="disabled"
        :value="inputText"
        v-bind="namingAttrs()"
        @input="onInput"
        @keydown="onInputKeydown"
        @blur="onInputBlur"
      >
      <span
        v-else
        class="uid-datepicker__value"
        :class="{ 'uid-datepicker__value--placeholder': !model }"
      >
        {{ model ? displayValue : placeholderText }}
      </span>
      <div class="uid-datepicker__suffix">
        <button
          v-if="model"
          type="button"
          class="uid-datepicker__clear"
          tabindex="-1"
          :aria-label="locale.common.clear"
          @click="clearValue"
        >
          ×
        </button>
        <button
          v-if="editable"
          type="button"
          class="uid-datepicker__toggle"
          tabindex="-1"
          aria-haspopup="dialog"
          :aria-expanded="isOpen"
          :aria-label="locale.datePicker.dialog"
          :disabled="disabled"
          @click="toggle"
        >
          <UidIcon
            :icon="ChevronDown"
            :size="16"
            class="uid-datepicker__chevron"
            :class="{ 'uid-datepicker__chevron--open': isOpen }"
            aria-hidden="true"
          />
        </button>
        <UidIcon
          v-else
          :icon="ChevronDown"
          :size="16"
          class="uid-datepicker__chevron"
          :class="{ 'uid-datepicker__chevron--open': isOpen }"
          aria-hidden="true"
        />
      </div>
    </div>

    <Teleport to="body">
      <Transition name="uid-datepicker-panel">
        <div
          v-if="isOpen"
          ref="panelRef"
          class="uid-datepicker__panel"
          :style="panelStyle"
          role="dialog"
          :aria-label="locale.datePicker.dialog"
        >
          <div class="uid-datepicker__nav">
            <button
              type="button"
              class="uid-datepicker__nav-btn"
              :aria-label="locale.datePicker.prevMonth"
              @click="prevMonth"
            >
              <UidIcon
                :icon="ChevronLeft"
                :size="16"
              />
            </button>
            <span class="uid-datepicker__month-label">
              {{ months[viewMonth] }} {{ viewYear }}
            </span>
            <button
              type="button"
              class="uid-datepicker__nav-btn"
              :aria-label="locale.datePicker.nextMonth"
              @click="nextMonth"
            >
              <UidIcon
                :icon="ChevronRight"
                :size="16"
              />
            </button>
          </div>

          <div
            ref="gridRef"
            class="uid-datepicker__grid"
            @keydown="onGridKeydown"
          >
            <span
              v-for="wd in weekdays"
              :key="wd"
              class="uid-datepicker__weekday"
            >{{ wd }}</span>

            <button
              v-for="day in calendarDays"
              :key="day.iso"
              type="button"
              class="uid-datepicker__day"
              :class="{
                'uid-datepicker__day--other': !day.current,
                'uid-datepicker__day--today': day.iso === todayISO,
                'uid-datepicker__day--selected': day.iso === model,
                'uid-datepicker__day--disabled': isDisabled(day.iso),
              }"
              :data-iso="day.iso"
              :tabindex="day.iso === focusedISO ? 0 : -1"
              :disabled="isDisabled(day.iso)"
              :aria-current="day.iso === todayISO ? 'date' : undefined"
              :aria-selected="day.iso === model"
              @click="selectDay(day)"
            >
              {{ day.date.getDate() }}
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
