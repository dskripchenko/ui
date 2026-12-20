import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import UidKanban from './UidKanban.vue'

const meta = {
  title: 'Data/Kanban',
  component: UidKanban,
  tags: ['autodocs'],
  argTypes: {
    editable: { control: 'boolean' },
    locked: { control: 'boolean' },
    lockable: { control: 'boolean' },
  },
} satisfies Meta<typeof UidKanban>

export default meta
type Story = StoryObj<typeof meta>

const SOURCE = `# Release 3.0
lanes: Payments, Refunds
tags: payments=info, refunds=warning

## Backlog
- Instant payments #payments {lane: Payments, who: Anna, due: 2026-11-15}
- Partial refunds over the API #refunds !high {lane: Refunds}
  Merchants ask to refund part of an amount without a call.
  Ticket: https://example.com/ACME-412

  ![The refund form](https://picsum.photos/id/1015/1600/1000)

## In progress {wip: 3}
- [ACME-398](https://example.com/ACME-398) Antifraud v2 {lane: Payments, who: Oleg}

## Done {done}
- Signed webhooks #payments {lane: Payments}
`

/** An editable board that keeps its own source, as a host would after saving. */
export const Editable: Story = {
  args: { source: SOURCE, editable: true, lockable: true },
  render: (args) => ({
    components: { UidKanban },
    setup() {
      const source = ref(args.source ?? '')
      const locked = ref(false)
      return { args, source, locked }
    },
    template: '<UidKanban v-bind="args" :source="source" :locked="locked" @change="source = $event" @lock="locked = $event" />',
  }),
}

export const ReadOnly: Story = {
  args: { source: SOURCE },
}

const NO_LANES = `# Sprint 14

## To do
- Login with a passkey #auth
- Export to CSV https://example.com/ACME-501

## Doing
- Dark theme #ui {who: Anna}

## Done {done}
- Faster search
`

/**
 * Lanes from the UI: "Add a lane" above the board (on this board without
 * lanes the first one takes every card), the pencil and the bin in a lane's
 * title row rename and remove it.
 */
export const LanesFromScratch: Story = {
  args: { source: NO_LANES, editable: true },
  render: (args) => ({
    components: { UidKanban },
    setup() {
      const source = ref(args.source ?? '')
      return { args, source }
    },
    template: `<div style="display: grid; gap: 12px">
      <UidKanban v-bind="args" :source="source" @change="source = $event" />
      <pre style="margin: 0; font-size: 12px; opacity: .7">{{ source }}</pre>
    </div>`,
  }),
}

/**
 * Pictures in a card: paste a screenshot (Ctrl+V) or drop an image into the
 * description, or press "Attach an image". This story's \`uploadImage\`
 * stands in for a real one: it waits a second and answers with a stock
 * picture, and refuses files over 5 MB.
 */
export const ImageUploads: Story = {
  args: { source: SOURCE, editable: true },
  render: (args) => ({
    components: { UidKanban },
    setup() {
      const source = ref(args.source ?? '')
      const uploadImage = (file: File): Promise<{ url: string; name: string }> =>
        new Promise((resolve, reject) => {
          setTimeout(() => {
            if (file.size > 5 * 1024 * 1024) reject(new Error('the file is over 5 MB'))
            else resolve({ url: `https://picsum.photos/seed/${encodeURIComponent(file.name)}/1280/720`, name: file.name })
          }, 1000)
        })
      return { args, source, uploadImage }
    },
    template: '<UidKanban v-bind="args" :source="source" :upload-image="uploadImage" @change="source = $event" />',
  }),
}
