<script setup lang="ts">
import './UidKanban.css'
import { computed, ref, watch } from 'vue'
import { Image as ImageIcon, ImagePlus, Lock, LockOpen, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import UidIcon from '../../icons/UidIcon.vue'
import UidBoard from '../Board/UidBoard.vue'
import type { BoardKey, BoardMove } from '../Board/UidBoard.vue'
import UidButton from '../Button/UidButton.vue'
import UidDatePicker from '../DatePicker/UidDatePicker.vue'
import UidDrawer from '../Drawer/UidDrawer.vue'
import UidInput from '../Input/UidInput.vue'
import UidMarkdown from '../Markdown/UidMarkdown.vue'
import UidModal from '../Modal/UidModal.vue'
import UidSelect from '../Select/UidSelect.vue'
import type { SelectModelValue } from '../Select/UidSelect.vue'
import UidTag from '../Tag/UidTag.vue'
import type { UidTagVariant } from '../Tag/UidTag.vue'
import UidTagsInput from '../TagsInput/UidTagsInput.vue'
import UidTextarea from '../Textarea/UidTextarea.vue'
import { useLocale } from '../../composables/useLocale.js'
import type { Tone } from '../../types/index.js'
import {
  addKanbanCard,
  addKanbanLane,
  kanbanAutolink,
  kanbanCardLane,
  kanbanImageMarkdown,
  kanbanImages,
  kanbanInlineMarkdown,
  kanbanLaneNameProblem,
  moveKanbanCard,
  parseKanban,
  parseMarkupProps,
  removeKanbanCard,
  removeKanbanLane,
  renameKanbanLane,
  updateKanbanCard,
  type KanbanCard,
  type KanbanColumn,
  type KanbanPriority,
} from './kanbanMarkup'

/**
 * Uploads a picture for a card's description and resolves to its address
 * (and, if you like, a name for the alt text); a rejection is shown under the
 * description with its message.
 */
export type KanbanUploadImage = (file: File) => Promise<{ url: string; name?: string }>

export interface UidKanbanProps {
  /** The board's markup. */
  source?: string
  /** Allow moves, new and changed cards and the source tab. */
  editable?: boolean
  /** Read-only, whatever `editable` says. */
  locked?: boolean
  /** Show the lock button (it emits `lock`). */
  lockable?: boolean
  /** `YYYY-MM-DD`: a due date before it is overdue. Today (UTC) by default. */
  today?: string
  /**
   * Uploads pictures for card descriptions. With it, an editable board's card
   * form takes pasted and dropped images and has an "Attach an image" button;
   * each upload puts `![name](url)` into the description at the cursor.
   */
  uploadImage?: KanbanUploadImage
}

/** The payload of `open`: the card and the title of its column. */
export interface KanbanOpen {
  id: string
  title: string
  column: string
}

const props = withDefaults(defineProps<UidKanbanProps>(), {
  source: '',
  editable: false,
  locked: false,
  lockable: false,
  today: () => new Date().toISOString().slice(0, 10),
  uploadImage: undefined,
})

const emit = defineEmits<{
  change: [source: string]
  lock: [locked: boolean]
  open: [card: KanbanOpen]
}>()

interface Draft {
  id: string | null
  columnId: string
  title: string
  tags: string[]
  priority: '' | KanbanPriority
  who: string
  due: string | null
  lane: string
  extra: string
  description: string
}

const TONES: Tone[] = ['info', 'success', 'warning', 'danger']
const KNOWN = new Set(['lane', 'who', 'due'])

function hash(s: string): number {
  let n = 0
  for (const ch of s) n = (n * 31 + ch.charCodeAt(0)) | 0
  return Math.abs(n)
}

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')
}

const locale = useLocale()
const t = computed(() => locale.value.kanban)

const text = ref(props.source)
let emitted = props.source
watch(() => props.source, (next) => {
  if (next !== emitted) {
    text.value = next
    emitted = next
  }
})

const doc = computed(() => parseKanban(text.value))
const canEdit = computed(() => props.editable && !props.locked)
const tab = ref<'board' | 'source'>('board')
const tagFilter = ref<string | null>(null)
const whoFilter = ref<string | null>(null)
const open = ref(false)
const draft = ref<Draft | null>(null)
const viewing = ref<{ card: KanbanCard; column: KanbanColumn } | null>(null)

function commit(next: string): void {
  if (next === text.value) return
  text.value = next
  emitted = next
  emit('change', next)
}

const allTags = computed(() => [...new Set(doc.value.columns.flatMap((c) => c.cards.flatMap((k) => k.tags)))])
const people = computed(() => [...new Set(doc.value.columns.flatMap((c) => c.cards.map((k) => k.props.get('who') ?? '').filter(Boolean)))])
const peopleOptions = computed(() => people.value.map((p) => ({ value: p, label: p })))
const toneOf = (tag: string): UidTagVariant => (doc.value.tagTones[tag] as UidTagVariant | undefined) ?? TONES[hash(tag) % TONES.length]

const visible = (card: KanbanCard): boolean =>
  (tagFilter.value === null || card.tags.includes(tagFilter.value)) && (whoFilter.value === null || card.props.get('who') === whoFilter.value)

const cardById = computed(() => {
  const map = new Map<string, { card: KanbanCard; column: KanbanColumn }>()
  for (const column of doc.value.columns) for (const card of column.cards) map.set(card.id, { card, column })
  return map
})

const lanes = computed(() => doc.value.lanes.map((l) => ({ key: l, title: l })))
const columns = computed(() =>
  doc.value.columns.map((column) => ({
    key: column.id,
    title: column.title,
    wip: column.wip,
    cards: column.cards.filter(visible).map((card) => ({
      key: card.id,
      title: card.title,
      ...(lanes.value.length > 0 ? { lane: kanbanCardLane(doc.value, card) ?? undefined } : {}),
    })),
  })),
)

const columnOptions = computed(() => doc.value.columns.map((c) => ({ value: c.id, label: c.title })))
const laneOptions = computed(() => doc.value.lanes.map((l) => ({ value: l, label: l })))
const priorityOptions = computed(() => [
  { value: '', label: t.value.priority.none },
  { value: 'high', label: t.value.priority.high },
  { value: 'low', label: t.value.priority.low },
])

function onMove(move: BoardMove): void {
  if (!canEdit.value) return
  const id = String(move.card.key)
  const found = cardById.value.get(id)
  const current = found ? kanbanCardLane(doc.value, found.card) : null
  const lane = lanes.value.length > 0 && move.lane !== null && String(move.lane) !== current ? String(move.lane) : undefined
  commit(moveKanbanCard(text.value, id, String(move.to), move.beforeKey === null ? null : String(move.beforeKey), lane))
}

function openCard(id: string): void {
  const found = cardById.value.get(id)
  if (!found) return
  viewing.value = found
  emit('open', { id, title: found.card.title, column: found.column.title })
  if (canEdit.value) {
    const { card, column } = found
    const extra = [...card.props].filter(([k]) => !KNOWN.has(k)).map(([k, v]) => (v === '' ? k : `${k}: ${v}`)).join('\n')
    draft.value = {
      id: card.id,
      columnId: column.id,
      title: card.title,
      tags: [...card.tags],
      priority: card.priority ?? '',
      who: card.props.get('who') ?? '',
      due: card.props.get('due') || null,
      lane: kanbanCardLane(doc.value, card) ?? '',
      extra,
      description: card.description,
    }
  } else {
    draft.value = null
  }
  uploadError.value = ''
  lastCaret = null
  open.value = true
}

function newCard(columnId: string): void {
  viewing.value = null
  draft.value = { id: null, columnId, title: '', tags: [], priority: '', who: '', due: null, lane: doc.value.lanes[0] ?? '', extra: '', description: '' }
  uploadError.value = ''
  lastCaret = null
  open.value = true
}

function save(): void {
  const d = draft.value
  if (!d || d.title.trim() === '' || uploading.value > 0) return
  const cardProps = new Map<string, string>()
  // A card without `lane` is in the first lane; it stays without one unless it moves.
  const before = d.id === null ? undefined : cardById.value.get(d.id)?.card
  const implicit = before !== undefined && kanbanCardLane(doc.value, before) === d.lane && before.props.get('lane') !== d.lane
  if (d.lane && lanes.value.length > 0 && !implicit) cardProps.set('lane', d.lane)
  else if (implicit && before.props.has('lane')) cardProps.set('lane', before.props.get('lane') ?? '')
  if (d.who.trim()) cardProps.set('who', d.who.trim())
  if (d.due) cardProps.set('due', d.due)
  for (const line of d.extra.split('\n')) for (const [k, v] of parseMarkupProps(line)) cardProps.set(k, v)
  const fields = { title: d.title, tags: d.tags.map((x) => x.replace(/^#/, '').trim()).filter(Boolean), priority: d.priority || null, props: cardProps, description: d.description }
  let next = d.id === null ? addKanbanCard(text.value, d.columnId, fields) : updateKanbanCard(text.value, d.id, fields)
  if (d.id !== null && cardById.value.get(d.id)?.column.id !== d.columnId) next = moveKanbanCard(next, d.id, d.columnId, null)
  commit(next)
  open.value = false
}

function remove(): void {
  const d = draft.value
  if (!d || d.id === null) return
  commit(removeKanbanCard(text.value, d.id))
  open.value = false
}

let typing: ReturnType<typeof setTimeout> | undefined
function onSource(event: Event): void {
  text.value = (event.target as HTMLTextAreaElement).value
  clearTimeout(typing)
  typing = setTimeout(() => {
    emitted = text.value
    emit('change', text.value)
  }, 300)
}

function onTitleClick(event: MouseEvent): void {
  // A link in the title opens itself, not the card.
  if ((event.target as HTMLElement).closest('a')) event.stopPropagation()
}

function setWho(v: SelectModelValue<false>): void {
  whoFilter.value = v === null || v === undefined ? null : String(v)
}

function toggleTag(tag: string): void {
  tagFilter.value = tagFilter.value === tag ? null : tag
}

const cardViews = computed(() => {
  const map = new Map<string, { card: KanbanCard; done: boolean; due: string; overdue: boolean; who: string; avatar: string; images: number; hasMeta: boolean; hasFoot: boolean }>()
  for (const { card, column } of cardById.value.values()) {
    const due = card.props.get('due') ?? ''
    const who = card.props.get('who') ?? ''
    map.set(card.id, {
      card,
      done: column.done,
      due,
      overdue: !!due && due < props.today && !column.done,
      who,
      avatar: `hsl(${hash(who) % 360} 55% 45%)`,
      images: card.description ? kanbanImages(card.description).length : 0,
      hasMeta: !!card.priority || card.tags.length > 0,
      hasFoot: !!due || !!who,
    })
  }
  return map
})

function headerCount(key: BoardKey, count: number): string {
  const column = doc.value.columns.find((c) => c.id === key)
  return column?.wip ? `${count}/${column.wip}` : String(count)
}

const drawerTitle = computed(() => {
  const d = draft.value
  if (d) return d.id === null ? t.value.newCard : t.value.editCard
  return viewing.value?.card.title.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') ?? ''
})

const detailRows = computed<[string, string][]>(() => {
  const v = viewing.value
  if (!v) return []
  const { card, column } = v
  const rows: [string, string][] = [[t.value.column, column.title]]
  if (card.props.get('lane')) rows.push([t.value.lane, card.props.get('lane')!])
  if (card.priority) rows.push([t.value.priorityLabel, t.value.priority[card.priority]])
  if (card.props.get('who')) rows.push([t.value.who, card.props.get('who')!])
  if (card.props.get('due')) rows.push([t.value.due, card.props.get('due')!])
  for (const [k, val] of card.props) if (!KNOWN.has(k)) rows.push([k, val || '✓'])
  return rows
})

// ---- lanes

interface LaneDialog {
  mode: 'add' | 'rename' | 'remove'
  lane: string
  name: string
  moveTo: string
}

const laneDialog = ref<LaneDialog | null>(null)
const laneOpen = ref(false)

function laneCards(lane: string): number {
  return doc.value.columns.reduce((n, c) => n + c.cards.filter((card) => kanbanCardLane(doc.value, card) === lane).length, 0)
}

function openLaneDialog(mode: LaneDialog['mode'], lane = ''): void {
  const others = doc.value.lanes.filter((l) => l !== lane)
  laneDialog.value = { mode, lane, name: mode === 'rename' ? lane : '', moveTo: others[0] ?? '' }
  laneOpen.value = true
}

const laneNameProblem = computed(() => {
  const d = laneDialog.value
  if (!d || d.mode === 'remove') return null
  return kanbanLaneNameProblem(doc.value, d.name, d.mode === 'rename' ? d.lane : undefined)
})
// The problem is shown once the name is typed; an empty name only disables the button.
const laneNameError = computed(() => (laneNameProblem.value && laneNameProblem.value !== 'empty' ? t.value.laneProblem[laneNameProblem.value] : ''))
const laneRemoveInfo = computed(() => {
  const d = laneDialog.value
  if (!d || d.mode !== 'remove') return null
  const others = doc.value.lanes.filter((l) => l !== d.lane)
  return { cards: laneCards(d.lane), last: others.length === 0, options: others.map((l) => ({ value: l, label: l })) }
})
const laneTitle = computed(() => {
  const d = laneDialog.value
  if (!d) return ''
  return d.mode === 'add' ? t.value.addLane : d.mode === 'rename' ? t.value.renameLane : `${t.value.removeLane}: ${d.lane}`
})

function applyLane(): void {
  const d = laneDialog.value
  if (!d || !canEdit.value) return
  if (d.mode !== 'remove' && laneNameProblem.value) return
  if (d.mode === 'add') commit(addKanbanLane(text.value, d.name))
  else if (d.mode === 'rename') commit(renameKanbanLane(text.value, d.lane, d.name))
  else {
    const info = laneRemoveInfo.value
    commit(removeKanbanLane(text.value, d.lane, info && !info.last && info.cards > 0 ? d.moveTo : null))
  }
  laneOpen.value = false
}

// ---- images

const uploadEnabled = computed(() => canEdit.value && typeof props.uploadImage === 'function')
const uploading = ref(0)
const uploadError = ref('')
const dropping = ref(false)
const descField = ref<HTMLElement | null>(null)
// Where the cursor was when the description lost focus (to the attach button, say).
let lastCaret: number | null = null
const filePicker = ref<HTMLInputElement | null>(null)
const draftImages = computed(() => (draft.value?.description ? kanbanImages(draft.value.description) : []))

function imageFiles(data: DataTransfer | null): File[] {
  if (!data) return []
  let files = [...(data.files ?? [])]
  if (files.length === 0 && data.items) {
    files = [...data.items].filter((i) => i.kind === 'file').map((i) => i.getAsFile()).filter((f): f is File => f !== null)
  }
  return files.filter((f) => f.type.startsWith('image/'))
}

/** Uploads the pictures one by one, each put into the description on a line of its own at the cursor. */
async function uploadFiles(files: File[]): Promise<void> {
  const upload = props.uploadImage
  const d = draft.value
  if (!upload || !uploadEnabled.value || !d || files.length === 0) return
  const area = descField.value?.querySelector('textarea')
  let at = area && document.activeElement === area ? area.selectionEnd : (lastCaret ?? d.description.length)
  uploadError.value = ''
  for (const file of files) {
    uploading.value++
    try {
      const { url, name } = await upload(file)
      // Another card was opened meanwhile: this one's form is gone.
      if (draft.value !== d) continue
      const md = kanbanImageMarkdown(name || file.name || 'image', url)
      const textNow = d.description
      at = Math.min(at, textNow.length)
      const head = textNow.slice(0, at)
      const tail = textNow.slice(at)
      const pre = head === '' || head.endsWith('\n') ? '' : '\n'
      const post = tail === '' || tail.startsWith('\n') ? '' : '\n'
      d.description = head + pre + md + post + tail
      at = head.length + pre.length + md.length
    } catch (e) {
      const message = e instanceof Error ? e.message : typeof e === 'string' ? e : ''
      uploadError.value = message ? `${t.value.uploadFailed}: ${message}` : t.value.uploadFailed
    } finally {
      uploading.value--
    }
  }
}

function onDescriptionBlur(event: FocusEvent): void {
  if (event.target instanceof HTMLTextAreaElement) lastCaret = event.target.selectionEnd
}

function onPaste(event: ClipboardEvent): void {
  if (!uploadEnabled.value) return
  const files = imageFiles(event.clipboardData)
  if (files.length === 0) return
  event.preventDefault()
  void uploadFiles(files)
}

function onDragOver(event: DragEvent): void {
  if (!uploadEnabled.value || !event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
  dropping.value = true
}

function onDrop(event: DragEvent): void {
  dropping.value = false
  if (!uploadEnabled.value) return
  const files = imageFiles(event.dataTransfer)
  if (files.length === 0) return
  event.preventDefault()
  void uploadFiles(files)
}

function onPicked(event: Event): void {
  const input = event.target as HTMLInputElement
  const files = [...(input.files ?? [])].filter((f) => f.type.startsWith('image/'))
  input.value = ''
  void uploadFiles(files)
}

const lightbox = ref<{ url: string; alt: string } | null>(null)
const lightboxOpen = ref(false)

function showImage(url: string, alt: string): void {
  lightbox.value = { url, alt }
  lightboxOpen.value = true
}

function onDescriptionClick(event: MouseEvent): void {
  const target = event.target as HTMLElement
  // A picture inside a link follows the link.
  if (!(target instanceof HTMLImageElement) || target.closest('a')) return
  event.preventDefault()
  showImage(target.currentSrc || target.src, target.alt)
}
</script>

<template>
  <div
    class="uid-kanban"
    :class="{ 'uid-kanban--editable': canEdit, 'uid-kanban--locked': locked }"
  >
    <div class="uid-kanban__bar">
      <div
        v-if="doc.title"
        class="uid-kanban__title"
      >
        {{ doc.title }}
      </div>
      <div class="uid-kanban__filters">
        <div
          v-if="allTags.length > 0"
          class="uid-kanban__tags"
          role="group"
          :aria-label="t.filterTag"
        >
          <button
            v-for="tag in allTags"
            :key="tag"
            type="button"
            class="uid-kanban__filter"
            :class="{ 'uid-kanban__filter--on': tagFilter === tag }"
            :aria-pressed="tagFilter === tag"
            @click="toggleTag(tag)"
          >
            #{{ tag }}
          </button>
        </div>
        <div
          v-if="people.length > 0"
          class="uid-kanban__people"
        >
          <UidSelect
            size="sm"
            clearable
            :placeholder="t.everyone"
            :options="peopleOptions"
            :model-value="whoFilter"
            @update:model-value="setWho"
          />
        </div>
      </div>
      <div class="uid-kanban__actions">
        <button
          v-if="canEdit && tab === 'board'"
          type="button"
          class="uid-kanban__add-lane"
          @click="openLaneDialog('add')"
        >
          <UidIcon
            :icon="Plus"
            :size="14"
          />
          {{ t.addLane }}
        </button>
        <div
          v-if="canEdit"
          class="uid-kanban__tabs"
          role="group"
        >
          <button
            v-for="k in (['board', 'source'] as const)"
            :key="k"
            type="button"
            class="uid-kanban__tab"
            :class="{ 'uid-kanban__tab--on': tab === k }"
            :aria-pressed="tab === k"
            @click="tab = k"
          >
            {{ t[k] }}
          </button>
        </div>
        <button
          v-if="lockable"
          type="button"
          class="uid-kanban__lock"
          :class="{ 'uid-kanban__lock--on': locked }"
          :title="locked ? t.unlock : t.lock"
          :aria-label="locked ? t.unlock : t.lock"
          :aria-pressed="locked"
          @click="emit('lock', !locked)"
        >
          <UidIcon
            :icon="locked ? Lock : LockOpen"
            :size="16"
          />
        </button>
      </div>
    </div>

    <div
      v-if="tab === 'source' && canEdit"
      class="uid-kanban__source"
    >
      <textarea
        class="uid-kanban__code"
        :value="text"
        spellcheck="false"
        :aria-label="t.source"
        @input="onSource"
      />
      <ul
        v-if="doc.problems.length"
        class="uid-kanban__problems"
        role="status"
      >
        <li
          v-for="p in doc.problems"
          :key="p.line"
        >
          {{ t.line }} {{ p.line }}: {{ p.message }}
        </li>
      </ul>
    </div>
    <UidBoard
      v-else
      :columns="columns"
      :lanes="lanes"
      :readonly="!canEdit"
      @move="onMove"
      @open="(card) => openCard(String(card.key))"
    >
      <template #card="{ card: boardCard }">
        <template v-if="cardViews.get(String(boardCard.key))">
          <div
            v-for="view in [cardViews.get(String(boardCard.key))!]"
            :key="view.card.id"
            class="uid-kanban__card"
            :class="{ 'uid-kanban__card--done': view.done, 'uid-kanban__card--images': view.images > 0 }"
          >
            <!-- eslint-disable vue/no-v-html -- kanbanInlineMarkdown escapes the title before adding markup -->
            <div
              class="uid-kanban__card-title"
              @click="onTitleClick"
              v-html="kanbanInlineMarkdown(view.card.title)"
            />
            <!-- eslint-enable vue/no-v-html -->
            <div
              v-if="view.hasMeta"
              class="uid-kanban__card-meta"
            >
              <span
                v-if="view.card.priority"
                class="uid-kanban__priority"
                :class="`uid-kanban__priority--${view.card.priority}`"
              >{{ t.priority[view.card.priority] }}</span>
              <UidTag
                v-for="tag in view.card.tags"
                :key="tag"
                size="sm"
                :variant="toneOf(tag)"
              >
                {{ tag }}
              </UidTag>
            </div>
            <div
              v-if="view.hasFoot"
              class="uid-kanban__card-foot"
            >
              <span
                v-if="view.due"
                class="uid-kanban__due"
                :class="{ 'uid-kanban__due--overdue': view.overdue }"
                :title="t.due"
              >{{ view.due }}</span>
              <span
                v-if="view.who"
                class="uid-kanban__who"
                :title="view.who"
              >
                <span
                  class="uid-kanban__avatar"
                  :style="{ '--uid-kanban-avatar': view.avatar }"
                >{{ initials(view.who) }}</span>
                <span>{{ view.who }}</span>
              </span>
            </div>
            <span
              v-if="view.images > 0"
              class="uid-kanban__has-desc uid-kanban__has-images"
              :title="`${t.images}: ${view.images}`"
            >
              <UidIcon
                :icon="ImageIcon"
                :size="12"
              />{{ view.images }}
            </span>
            <span
              v-else-if="view.card.description"
              class="uid-kanban__has-desc"
              :title="t.description"
            >≡</span>
          </div>
        </template>
      </template>
      <template #lane-header="{ lane }">
        <div class="uid-kanban__lane-head">
          <span class="uid-kanban__lane-title">{{ lane.title }}</span>
          <template v-if="canEdit">
            <button
              type="button"
              class="uid-kanban__add"
              :title="t.renameLane"
              :aria-label="`${t.renameLane}: ${lane.title}`"
              @click="openLaneDialog('rename', String(lane.key))"
            >
              <UidIcon
                :icon="Pencil"
                :size="14"
              />
            </button>
            <button
              type="button"
              class="uid-kanban__add"
              :title="t.removeLane"
              :aria-label="`${t.removeLane}: ${lane.title}`"
              @click="openLaneDialog('remove', String(lane.key))"
            >
              <UidIcon
                :icon="Trash2"
                :size="14"
              />
            </button>
          </template>
        </div>
      </template>
      <template #column-header="{ column, count, over }">
        <div
          class="uid-kanban__column-head"
          :class="{ 'uid-kanban__column-head--over': over }"
        >
          <span class="uid-kanban__column-title">{{ column.title }}</span>
          <span class="uid-kanban__count">{{ headerCount(column.key, count) }}</span>
          <button
            v-if="canEdit"
            type="button"
            class="uid-kanban__add"
            :title="t.addCard"
            :aria-label="`${t.addCard}: ${column.title}`"
            @click="newCard(String(column.key))"
          >
            <UidIcon
              :icon="Plus"
              :size="16"
            />
          </button>
        </div>
      </template>
    </UidBoard>

    <UidDrawer
      v-model="open"
      :title="drawerTitle"
      width="440px"
    >
      <form
        v-if="draft"
        class="uid-kanban__form"
        @submit.prevent="save"
      >
        <label class="uid-kanban__field">
          <span class="uid-kanban__label">{{ t.cardTitle }}</span>
          <UidInput
            v-model="draft.title"
            required
          />
        </label>
        <label class="uid-kanban__field">
          <span class="uid-kanban__label">{{ t.column }}</span>
          <UidSelect
            :options="columnOptions"
            :model-value="draft.columnId"
            @update:model-value="(x) => draft && (draft.columnId = String(x))"
          />
        </label>
        <label
          v-if="lanes.length > 0"
          class="uid-kanban__field"
        >
          <span class="uid-kanban__label">{{ t.lane }}</span>
          <UidSelect
            :options="laneOptions"
            :model-value="draft.lane"
            @update:model-value="(x) => draft && (draft.lane = String(x))"
          />
        </label>
        <label class="uid-kanban__field">
          <span class="uid-kanban__label">{{ t.tags }}</span>
          <UidTagsInput v-model="draft.tags" />
        </label>
        <div class="uid-kanban__row">
          <label class="uid-kanban__field">
            <span class="uid-kanban__label">{{ t.priorityLabel }}</span>
            <UidSelect
              :options="priorityOptions"
              :model-value="draft.priority"
              @update:model-value="(x) => draft && (draft.priority = x as '' | KanbanPriority)"
            />
          </label>
          <label class="uid-kanban__field">
            <span class="uid-kanban__label">{{ t.due }}</span>
            <UidDatePicker v-model="draft.due" />
          </label>
        </div>
        <label class="uid-kanban__field">
          <span class="uid-kanban__label">{{ t.who }}</span>
          <UidInput v-model="draft.who" />
        </label>
        <div
          ref="descField"
          class="uid-kanban__field uid-kanban__description-field"
          :class="{ 'uid-kanban__description-field--drop': dropping }"
          @paste="onPaste"
          @focusout="onDescriptionBlur"
          @dragover="onDragOver"
          @dragleave="dropping = false"
          @drop="onDrop"
        >
          <label class="uid-kanban__field">
            <span class="uid-kanban__label">{{ t.description }}</span>
            <UidTextarea
              v-model="draft.description"
              :rows="5"
              auto-grow
              :hint="uploadEnabled ? t.imageHint : undefined"
            />
          </label>
          <div
            v-if="draftImages.length > 0"
            class="uid-kanban__thumbs"
          >
            <button
              v-for="(img, i) in draftImages"
              :key="i"
              type="button"
              class="uid-kanban__thumb"
              :title="img.alt || img.url"
              @click="showImage(img.url, img.alt)"
            >
              <img
                :src="img.url"
                :alt="img.alt"
                loading="lazy"
              >
            </button>
          </div>
          <div
            v-if="uploadEnabled"
            class="uid-kanban__upload"
          >
            <UidButton
              size="sm"
              variant="secondary"
              :icon="ImagePlus"
              :loading="uploading > 0"
              :disabled="uploading > 0"
              @click="filePicker?.click()"
            >
              {{ uploading > 0 ? t.uploading : t.attachImage }}
            </UidButton>
            <input
              ref="filePicker"
              type="file"
              accept="image/*"
              multiple
              hidden
              @change="onPicked"
            >
            <span
              v-if="uploadError"
              class="uid-kanban__upload-error"
              role="alert"
            >{{ uploadError }}</span>
          </div>
        </div>
        <label class="uid-kanban__field">
          <span class="uid-kanban__label">{{ t.extra }}</span>
          <UidTextarea
            v-model="draft.extra"
            :rows="2"
            auto-grow
            placeholder="key: value"
          />
        </label>
        <div class="uid-kanban__buttons">
          <UidButton
            type="submit"
            variant="primary"
            :disabled="uploading > 0"
          >
            {{ t.save }}
          </UidButton>
          <UidButton
            variant="ghost"
            @click="open = false"
          >
            {{ t.cancel }}
          </UidButton>
          <UidButton
            v-if="draft.id !== null"
            variant="danger"
            class="uid-kanban__delete"
            @click="remove"
          >
            {{ t.delete }}
          </UidButton>
        </div>
      </form>
      <div
        v-else-if="viewing"
        class="uid-kanban__details"
      >
        <div
          v-if="viewing.card.tags.length"
          class="uid-kanban__card-meta"
        >
          <UidTag
            v-for="tag in viewing.card.tags"
            :key="tag"
            size="sm"
            :variant="toneOf(tag)"
          >
            {{ tag }}
          </UidTag>
        </div>
        <dl class="uid-kanban__props">
          <template
            v-for="([k, val], i) in detailRows"
            :key="i"
          >
            <dt>{{ k }}</dt>
            <dd>{{ val }}</dd>
          </template>
        </dl>
        <!-- A picture opens full size; links open in a new tab, the board stays. -->
        <div
          v-if="viewing.card.description"
          class="uid-kanban__description"
          @click="onDescriptionClick"
        >
          <UidMarkdown
            :source="kanbanAutolink(viewing.card.description)"
            :internal-links-in-place="false"
          />
        </div>
      </div>
    </UidDrawer>

    <UidModal
      v-model="laneOpen"
      :title="laneTitle"
      size="sm"
    >
      <form
        v-if="laneDialog"
        class="uid-kanban__form uid-kanban__lane-form"
        @submit.prevent="applyLane"
      >
        <label
          v-if="laneDialog.mode !== 'remove'"
          class="uid-kanban__field"
        >
          <span class="uid-kanban__label">{{ t.laneName }}</span>
          <UidInput
            v-model="laneDialog.name"
            :error="laneNameError || undefined"
          />
        </label>
        <template v-else-if="laneRemoveInfo">
          <p
            v-if="laneRemoveInfo.last"
            class="uid-kanban__note"
          >
            {{ t.lastLane }}
          </p>
          <p
            v-else-if="laneRemoveInfo.cards === 0"
            class="uid-kanban__note"
          >
            {{ t.laneEmpty }}
          </p>
          <label
            v-else
            class="uid-kanban__field"
          >
            <span class="uid-kanban__label">{{ t.moveCardsTo }} ({{ laneRemoveInfo.cards }})</span>
            <UidSelect
              :options="laneRemoveInfo.options"
              :model-value="laneDialog.moveTo"
              @update:model-value="(x) => laneDialog && (laneDialog.moveTo = String(x))"
            />
          </label>
        </template>
        <div class="uid-kanban__buttons">
          <UidButton
            type="submit"
            :variant="laneDialog.mode === 'remove' ? 'danger' : 'primary'"
            :disabled="laneDialog.mode !== 'remove' && laneNameProblem !== null"
          >
            {{ laneDialog.mode === 'remove' ? t.delete : t.save }}
          </UidButton>
          <UidButton
            variant="ghost"
            @click="laneOpen = false"
          >
            {{ t.cancel }}
          </UidButton>
        </div>
      </form>
    </UidModal>

    <UidModal
      v-model="lightboxOpen"
      size="full"
      :title="lightbox?.alt || t.images"
    >
      <div
        v-if="lightbox"
        class="uid-kanban__lightbox"
      >
        <img
          :src="lightbox.url"
          :alt="lightbox.alt"
        >
        <a
          :href="lightbox.url"
          target="_blank"
          rel="noopener noreferrer"
        >{{ t.openOriginal }}</a>
      </div>
    </UidModal>
  </div>
</template>
