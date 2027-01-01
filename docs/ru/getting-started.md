# Быстрый старт

## Установка

```bash
pnpm add @dskripchenko/ui
# либо npm install @dskripchenko/ui
```

Vue 3.4+ — peer-зависимость. Иконки Lucide идут в комплекте.

## Подключение стилей

Импортируйте таблицы стилей набора в точке входа приложения:

```ts
// main.ts
import { createApp } from 'vue'
import App from './App.vue'

import '@dskripchenko/ui/styles/tokens.css'   // примитивные дизайн-токены
import '@dskripchenko/ui/styles/themes.css'   // семантические токены: светлая и тёмная тема
import '@dskripchenko/ui/styles/reset.css'    // минимальный reset, необязателен
import '@dskripchenko/ui/styles/fonts.css'    // необязательно: Inter, Inter Display, IBM Plex Mono, IBM Plex Serif

createApp(App).mount('#app')
```

`reset.css` можно не подключать, если в приложении уже есть свой сброс стилей. `tokens.css` и `themes.css` обязательны.

`fonts.css` подключает шрифты, которые называют токены (Inter для интерфейса, Inter Display для крупных заголовков через `--uid-font-family-display`, IBM Plex Mono для кода, IBM Plex Serif для редакционных заголовков через `--uid-font-family-serif`); без него используются системные замены.

## Первый компонент

```vue
<script setup lang="ts">
import { UidButton, UidIcon } from '@dskripchenko/ui'
import { Check } from '@dskripchenko/ui/icons'
</script>

<template>
  <UidButton variant="primary">
    <UidIcon :icon="Check" /> Сохранить
  </UidButton>
</template>
```

Это всё — ни глобальной регистрации, ни установки плагина. Каждый компонент самостоятелен.

## Тема

В наборе есть темы `light` и `dark`, переключаются атрибутом `data-theme` на `<html>` (или на любом предке):

```html
<html data-theme="dark">
```

Без атрибута действует светлая тема. Про переключение, свои темы и `useTheme()` — в [теминге](./theming.md).

## Кольцо фокуса

Элементы кита показывают кольцо при фокусе с клавиатуры (`:focus-visible`). Браузер показывает его и на элементе, по которому только что щёлкнули, стоит нажать клавишу-модификатор; вызовите `trackFocusModality()` один раз при запуске — кольцо не появится, пока не нажата клавиша, кроме модификаторов. Кольцо выглядит как мягкое свечение, без линии: это токен `--uid-focus-glow` (`--uid-focus-glow-inset` для элементов, у которых свечение идёт внутрь) цвета `--uid-color-focus-ring`. В режиме forced-colors браузер рисует обычный контур:

```ts
import { trackFocusModality } from '@dskripchenko/ui'

trackFocusModality()
```

## Локаль

По умолчанию все встроенные строки компонентов — на русском. Чтобы перейти на английский (или другой язык), оберните приложение в `UidLocaleProvider`:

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

Про частичные переопределения и свои локали — в [i18n](./i18n.md).

## Формы

В набор встроен маленький валидатор (`useField`, `useForm`), поэтому для простых случаев отдельная библиотека форм не нужна. Подробности — в [валидации](./validation.md).

```vue
<UidInput v-model="email" rules="required|email" label="Email" />
```

## Что дальше

- **[Теминг](./theming.md)** — цвета, темы, свои палитры
- **[Токены](./tokens.md)** — справочник дизайн-токенов (отступы, типографика, скругления…)
- **[Иконки](./icons.md)** — `UidIcon` и 1500+ иконок Lucide
- **[Паттерны и лейауты](./patterns.md)** — Header, Sidebar, Wizard, шаблоны страниц
- **[Валидация](./validation.md)** — проверка форм
- **[Графики](./charts.md)** — Sparkline, ProgressRing, Gauge, Heatmap
- **[Markdown](./markdown.md)** — документы, оглавление, подключаемые рендереры блоков
- **[i18n](./i18n.md)** — многоязычность

Живой каталог компонентов — на [сайте Storybook](https://dskripchenko.github.io/ui/).
