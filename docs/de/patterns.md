# Patterns und Layouts

Über atomare Komponenten hinaus liefert das Kit zwei zusätzliche Ebenen:

- **Patterns** — zusammengesetzte Blöcke: Header, Footer, Sidebar, TabBar, PageHeader, EmptyState, ErrorState, Result. "Größere Bausteine", aus Komponenten zusammengebaut.
- **Layouts** — Seitenvorlagen: Simple, Sidebar, Auth, Wizard. Eine "Box" insgesamt, die Header / Sidebar / Content / Footer anordnet und Slots für Inhalt lässt.

Die Idee ist einfach: oft brauchst du ein "Dashboard-Layout in 5 Minuten", nicht nur einen `UidButton`. Patterns und Layouts schließen genau diese Lücke.

## Component vs Pattern vs Layout

| Frage | Component | Pattern | Layout |
|---|---|---|---|
| Was ist das? | Atomares UI-Element | Wiedererkennbarer zusammengesetzter Block | Block-Anordnungs-Vorlage |
| Slots | 0–2 (default + opt. prepend/append) | 3–6 (logo, nav, actions, …) | 2–4 (header, sidebar, content, footer) |
| Baut auf | nur Tokens | Components | Patterns + Components |
| Beispiel | `UidButton`, `UidInput` | `UidHeader`, `UidSidebar` | `UidSidebarLayout` |

**Schlüsselregel:** Patterns und Layouts sind für den Konsumenten optional. Du kannst eine Seite nur aus atomaren Komponenten bauen — das Kit unterstützt das.

## Patterns

Jedes Pattern löst eine kanonische Seitenaufgabe. Jedes hat einen festen Slot-Satz, minimale Props und maximale Slot-Anpassung (statt Flag-Inflation).

### `UidHeader` — Top-Bar

App-Top-Bar. Logo links, Navigation in der Mitte, Aktionen (Profil, Theme, Suche) rechts.

| Slot | Zweck |
|---|---|
| `logo` | Markenzeichen, Link zur Startseite |
| `nav` | Hauptmenü (`UidLink`, `UidMenu`) |
| `actions` | Rechte Icons/Buttons: Theme, Benachrichtigungen, Profil |
| `mobile` | Ersetzt `nav` unterhalb des Breakpoints |

Props (minimal): `sticky?`, `bordered?`, `transparent?`.

### `UidFooter` — Fußbereich

Footer mit Navigation, Copyright, Links.

| Slot | Zweck |
|---|---|
| `default` | Inhalt für einfache Fälle |
| `columns` | Link-Spalten (Resources / Company / Legal) |
| `bottom` | Untere Zeile: Copyright + Social-Icons |

Props: `variant?: 'minimal' \| 'columns'`.

### `UidSidebar` — Seitennavigation

Vertikales App-Menü.

| Slot | Zweck |
|---|---|
| `header` | Sidebar-Top: Logo/Marke |
| `nav` | Hauptnavigation (`UidSidebarItem`, `UidSidebarGroup`) |
| `footer` | Sidebar-Unten: Profil / Settings / Collapse |

Props: `collapsed?`, `width?`, `position?: 'left' \| 'right'`.

Sub-Komponenten: `UidSidebarItem`, `UidSidebarGroup`, `UidSidebarDivider`. Der Slot `action` einer Gruppe setzt ein Bedienelement neben ihren Titel — etwa eine Schaltfläche „Hinzufügen“; in der eingeklappten Sidebar wird es mit den Titeln ausgeblendet. Zähler eines Eintrags: `count` — eine neutrale Zahl (ungelesen), `alerts` — eine Warnzahl (dort ist etwas kaputt), `mentions` — eine Warnpille „@N“.

### `UidTabBar` — untere Navigation auf dem Telefon

Eine Reihe gleich breiter Tabs am unteren Rand eines kleinen Bildschirms: ein Symbol über einer kurzen Beschriftung, eine Zahl oder ein Punkt über dem Symbol. Jeder Tab ist mindestens 44 × 44 px groß; die Leiste berücksichtigt den sicheren Bereich.

```vue
<UidTabBar fixed>
  <UidTabBarItem :to="{ name: 'home' }" :active="route.name === 'home'" :badge="3">
    <template #icon><House :size="20" /></template>Start
  </UidTabBarItem>
  <UidTabBarItem :to="{ name: 'search' }">
    <template #icon><Search :size="20" /></template>Suche
  </UidTabBarItem>
</UidTabBar>
```

Props von `UidTabBar`: `label?` (zugänglicher Name; standardmäßig aus der Locale), `fixed?` (am unteren Fensterrand halten). Props von `UidTabBarItem`: `to?` / `href?` / `as?`, `active?` (setzt `aria-current="page"`), `disabled?`, `badge?` (0 wird nicht angezeigt), `dot?`. CSS-Variablen: `--uid-tab-bar-height`, `--uid-tab-bar-bg`, `--uid-tab-bar-color-active`.

### `UidProductSwitcher` — Wechsel zwischen Produkten

Wechselt zwischen verwandten Anwendungen einer Familie und öffnet dasselbe Objekt in der anderen, wenn es dort existiert. Gehört in den `header`-Slot der Sidebar neben die Marke.

| Prop | Zweck |
|---|---|
| `items` | `{ key, label, href, icon?, current? }[]` — die Produkte; `current` markiert das aktuelle |
| `compact` | Eine ⇄-Schaltfläche zum nächsten Produkt (eingeklappte Sidebar) |
| `label` | Zugänglicher Name der Gruppe |
| `hint` | `(item) => string` — Titel des Links, z. B. `Open KB-12 in Docs` |

Das aktuelle Produkt hat `aria-current="page"` und ist kein Link.

### `UidAppLauncher`: App-Startleiste

Verknüpfungen zu Anwendungen und externen Links in einem Panel, gedacht für das ausfahrbare Panel der Kopfzeile neben den Benachrichtigungen. Die Person ändert Auswahl und Reihenfolge; Pflicht-Verknüpfungen bleiben an ihrem Platz. Die Komponente speichert nichts und stellt keine Anfragen: Das Layout nimmt der Host entgegen und gibt es zurück.

| Prop | Zweck |
|---|---|
| `apps` | `{ key, label, href, icon?, target?, group?, required?, current? }[]`: die angehefteten Verknüpfungen in der angezeigten Reihenfolge; die `required` stehen immer zuerst |
| `available` | Verknüpfungen, die die Person dem Panel hinzufügen darf |
| `badges` | `Record<key, number>`: ein Zähler über dem Symbol; die aktuelle App (`current`) zeigt keinen, sie hat ihre eigene Glocke |
| `editable` | Ob die Schaltfläche „Anpassen“ erscheint (standardmäßig `true`) |
| `label` | Zugänglicher Name des Panels |
| `v-model:editing` | Bearbeitungsmodus: Symbole mit Schaltflächen „nach oben“, „nach unten“, „entfernen“, die Liste der verfügbaren Apps und „Auf Standard zurücksetzen“ |

Ereignisse: `update:layout` (`{ pinned: string[] }`, die neue Auswahl und Reihenfolge der Schlüssel), `reset` (Bitte, das Standard-Layout wiederherzustellen), `select` (`app`, `event`, Klick auf eine Verknüpfung). Verknüpfungen, deren Adresse weder `http(s)` noch relativ ist (`javascript:`, `data:`), werden nicht angezeigt. Eine Verknüpfung mit `target: 'blank'` öffnet sich in einem neuen Tab, die anderen im selben. Die Reihenfolge ändert sich per Ziehen und mit den Schaltflächen; eine Pflicht-Verknüpfung lässt sich weder ziehen noch entfernen.

`useAppBadges(sources, { interval? })` holt die Zähler: `sources` ist `{ key, url }[]`, die Adresse antwortet `{ success, payload: { count } }`; abgefragt wird einmal pro Minute und wenn der Tab wieder sichtbar wird. Es liefert ein `Ref<Record<string, number>>`, das in `badges` gehört.

CSS-Variablen: `--uid-app-launcher-icon-size`, `--uid-app-launcher-tile-width`. Die Texte stammen aus dem Schlüssel `appLauncher` der Locale.
### `UidPageHeader` — Seitenkopf

Seiten-Inhaltskopf mit Titel, Beschreibung, Breadcrumbs und Aktionen.

| Slot | Zweck |
|---|---|
| `breadcrumb` | `UidBreadcrumb` oder eigene |
| `title` | Titel (Default aus dem `title`-Prop) |
| `description` | Untertitel |
| `actions` | Rechtsbündige Aktionsbuttons |
| `tabs` | Optionale `UidTabs` darunter |

Props: `title?`, `description?`, `back?`.

Den oberen Abstand setzt `--uid-page-header-padding` (Standard `var(--uid-space-lg) 0 0`); auf `0` setzen, wenn die Seite oben bereits Abstand hat.

### `UidEmptyState`

Fallback, wenn keine Daten da sind ("keine Projekte", "nichts gefunden", "fang an mit…").

| Slot | Zweck |
|---|---|
| `illustration` | Top-Icon oder Illustration |
| `title` | (oder `title`-Prop) |
| `description` | (oder `description`-Prop) |
| `actions` | CTA-Buttons |

### `UidErrorState`

Wie `UidEmptyState`, aber fehlerorientiert. Standard-Icon alarmierend, Farben über `--uid-danger`. Akzeptiert `code?: '404' \| '500' \| 'network' \| string` und `message?: string`.

### `UidResult`

Vollseitiges success/info/warning/error-Ergebnis. Für Bestätigungs-/Fehlerseiten nach Formularsendung, Zahlung, Registrierung etc.

Props: `status?`, `title?`, `description?`, `compact?: boolean`.

Slots: `icon`, `title`, `description`, `default` (Zusatzinhalt), `actions`.

## Layouts

Layout = die "Seitenbox". Nimmt große Slots (header, sidebar, content, footer) entgegen und ordnet sie an. Keine Geschäftslogik — reine strukturelle Hülle.

### `UidSimpleLayout`

Einfachste Vorlage: vertikaler Stack — Header oben, Inhalt mittig, Footer unten.

Slots: `header`, `default` (Inhalt), `footer`.

```html
<UidSimpleLayout>
  <template #header>
    <UidHeader>
      <template #logo>Project</template>
      <template #nav>…</template>
    </UidHeader>
  </template>

  <main>
    <UidPageHeader title="Startseite" />
    …
  </main>

  <template #footer>
    <UidFooter>© 2026</UidFooter>
  </template>
</UidSimpleLayout>
```

### `UidSidebarLayout`

Zwei-Spalten-Vorlage: feste Sidebar links, Inhalt rechts. Optional Header oben und Footer unten. Häufigstes Admin/Dashboard-Layout.

Slots: `sidebar`, `header?`, `default`, `footer?`.

Props: `sidebarWidth?`, `sidebarCollapsed?`, `sidebarPosition?: 'left' \| 'right'`, `stickyHeader?: boolean` (Standard `false`: der ganze `header`-Slot — etwa ein Banner und eine obere Leiste — bleibt beim Scrollen oben).

Verhalten:
- Auf Mobile (unter Breakpoint, Default 768 px) klappt die Sidebar zu einem Drawer, der vom Header aus geöffnet wird (über `useSidebar()`).
- Das Composable `useSidebar()` gibt von überall innerhalb des Layouts Zugriff auf den `collapsed`/`expanded`-Zustand.

### `UidAuthLayout`

Vorlage für Login-/Sign-up-/Recovery-Seiten: zentrierte Vollbild-Karte, optionale Aside-Illustration.

Slots: `default` (Formular-Karte), `aside?`, `footer?`.

Props: `variant?: 'centered' \| 'split'`.

### `UidWizardLayout`

Vorlage für mehrschrittige Prozesse (Onboarding, Multi-Step-Forms, Setup-Wizards).

| Slot | Zweck |
|---|---|
| `header` | Optionaler Prozesskopf |
| `stepper` | Schrittindikator (Default: `UidStepper` aus Props) |
| `default` | Inhalt des aktuellen Schritts |
| `nav` | Zurück/Weiter-Buttons |

Wird mit `UidWizard` (siehe unten) verwendet oder eigenständig — das Layout schreibt das State-Management nicht vor.

## Wizards

Drei Bausteine:

- `UidStepper` — visueller Schrittindikator (horizontal/vertikal). Eigenständig nutzbar.
- `UidWizard` — Orchestrator: aktueller Schritt, Validierung, Navigation. Liefert Context an Kinder.
- `UidWizardStep` — Wrapper eines Schritts. Subscribed zum Context, rendert nur, wenn aktiv. Optional sync/async-Validator.

```html
<UidWizard
  :steps="[
    { id: 'profile', title: 'Profil' },
    { id: 'preferences', title: 'Einstellungen' },
    { id: 'review', title: 'Bestätigung' },
  ]"
  @finish="onFinish"
>
  <template #default="{ current, next, prev, isFirst, isLast }">
    <UidWizardLayout>
      <template #stepper>
        <UidStepper :steps="steps" :current="current" />
      </template>

      <UidWizardStep id="profile" :validate="validateProfile">
        <ProfileForm v-model="form.profile" />
      </UidWizardStep>
      <UidWizardStep id="preferences"><PreferencesForm v-model="form.preferences" /></UidWizardStep>
      <UidWizardStep id="review"><Review :data="form" /></UidWizardStep>

      <template #nav>
        <UidButton variant="ghost" :disabled="isFirst" @click="prev">Zurück</UidButton>
        <UidButton @click="next">{{ isLast ? 'Fertig' : 'Weiter' }}</UidButton>
      </template>
    </UidWizardLayout>
  </template>
</UidWizard>
```

Externe Komponenten können sich via `useWizard()` einklinken (z. B. ein eigener Header, der den aktuellen Schritt anzeigt).

## Pagination-Set

Ein einzelnes `UidPagination` mit Varianten deckt nicht alle Fälle ab — die Mechanik unterscheidet sich. Das Kit liefert mehrere Komponenten, jede mit eigenem Zweck.

| Komponente | UI | Wann |
|---|---|---|
| `UidPagination` | `« 1 2 [3] 4 … 10 »` | Gesamtzahl bekannt, direkter Sprung |
| `UidPaginationCursor` | `← Zurück · Weiter →` | Cursor-basierte APIs (Slack, Twitter), unbekannte Gesamtzahl |
| `UidLoadMore` | "Mehr laden"-Button | Feed; Nutzer entscheidet |
| `UidInfiniteScroll` | Sentinel am Ende | Endlos-Feed; Auto-Load beim Scrollen |
| `UidPageSize` | "10 / 25 / 50"-Selector | Ergänzt `UidPagination` |

## Prinzipien

1. **Slots vor Props.** Wenn etwas in einen Slot geht, dort hin. Vermeidet Boolean-Flag-Wälder à la `showLogo`.
2. **Keine Geschäftslogik.** Patterns kennen kein Routing, Auth, API. Router-Link kommt über einen Slot; Navigation via `to`-Prop + `navigate`-Event.
3. **Komposition statt Vererbung.** Layout = `<header-slot> + <content-slot> + <footer-slot>`. Kein "Seitenprotokoll". Etwas Außergewöhnliches? Aus Komponenten bauen.
4. **Theming über dieselben CSS-Variablen.** Patterns/Layouts führen keine neuen semantischen Tokens ein — nur lokale `--uid-header-*`, `--uid-sidebar-*`, `--uid-layout-*` mit Fallback auf Semantik.
5. **Sinnvolles A11y-Gerüst.** `UidSimpleLayout` rendert echtes `<header>`, `<main>`, `<footer>`. `UidSidebarLayout` markiert die Sidebar als `<aside>`. Das ist das Gerüst der Seite — nicht abkürzen.
