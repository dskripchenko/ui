# Getting started

## Install

```bash
pnpm add @dskripchenko/ui
# or npm install @dskripchenko/ui
```

Vue 3.4+ is a peer dependency. Lucide icons come bundled.

## Set up styles

Import the kit's stylesheets at your app entry point:

```ts
// main.ts
import { createApp } from 'vue'
import App from './App.vue'

import '@dskripchenko/ui/styles/tokens.css'   // primitive design tokens
import '@dskripchenko/ui/styles/themes.css'   // light + dark semantic tokens
import '@dskripchenko/ui/styles/reset.css'    // optional minimal reset
import '@dskripchenko/ui/styles/fonts.css'    // optional: Inter, Inter Display, IBM Plex Mono, IBM Plex Serif

createApp(App).mount('#app')
```

You can skip `reset.css` if your app already has a CSS reset. `tokens.css` and `themes.css` are required.

`fonts.css` bundles the typefaces the tokens name (Inter for the interface, Inter Display for large headings via `--uid-font-family-display`, IBM Plex Mono for code, IBM Plex Serif for editorial headlines via `--uid-font-family-serif`); without it the system fallbacks are used.

## First component

```vue
<script setup lang="ts">
import { UidButton, UidIcon } from '@dskripchenko/ui'
import { Check } from '@dskripchenko/ui/icons'
</script>

<template>
  <UidButton variant="primary">
    <UidIcon :icon="Check" /> Save
  </UidButton>
</template>
```

That's it — no global registration, no plugin install. Each component is a standalone Vue component.

## Theme

The kit ships with `light` and `dark` themes, switched via the `data-theme` attribute on `<html>` (or any ancestor):

```html
<html data-theme="dark">
```

Without the attribute, the light theme applies. See [theming](./theming.md) for theme switching, custom themes, and `useTheme()`.

## Focus rings

Kit controls show a focus ring on keyboard focus (`:focus-visible`). Browsers also show it on an element clicked earlier as soon as a modifier key is pressed; call `trackFocusModality()` once at startup and the ring stays hidden until a key other than a modifier is pressed. The ring is a soft glow, not a line: the `--uid-focus-glow` token (`--uid-focus-glow-inset` for controls that glow from the inside), drawn in `--uid-color-focus-ring`. In forced-colors mode the browser draws a plain outline instead:

```ts
import { trackFocusModality } from '@dskripchenko/ui'

trackFocusModality()
```

## Locale

By default, all built-in component strings are in Russian. To switch to English (or another locale), wrap your app in `UidLocaleProvider`:

```vue
<script setup lang="ts">
import { UidLocaleProvider, en } from '@dskripchenko/ui'
</script>

<template>
  <UidLocaleProvider :locale="en">
    <App />
  </UidLocaleProvider>
</template>
```

See [i18n](./i18n.md) for partial overrides and custom locales.

## Forms

The kit has a tiny built-in validator (`useField`, `useForm`) so you don't need a separate form library for simple cases. See [validation](./validation.md).

```vue
<UidInput v-model="email" rules="required|email" label="Email" />
```

## What's next

- **[Theming](./theming.md)** — colors, themes, custom palettes
- **[Tokens](./tokens.md)** — design tokens reference (spacing, typography, radii…)
- **[Icons](./icons.md)** — `UidIcon` and 1500+ Lucide icons
- **[Patterns & Layouts](./patterns.md)** — Header, Sidebar, Wizard, page templates
- **[Validation](./validation.md)** — form validation
- **[Charts](./charts.md)** — Sparkline, ProgressRing, Gauge, Heatmap
- **[Markdown](./markdown.md)** — documents, table of contents, pluggable block renderers
- **[i18n](./i18n.md)** — multi-language support

A live catalog is available at the [Storybook site](https://dskripchenko.github.io/ui/).
