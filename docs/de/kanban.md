# Kanban

`UidKanban` ist ein Kanban-Board, das als Klartext-Markup geschrieben und mit [`UidBoard`](./board.md) gezeichnet wird. Das Markup ist die einzige Quelle der Wahrheit: Die Komponente liest es, und jede Bearbeitung (ein Verschieben, eine neue oder geänderte Karte) schreibt nur die betroffenen Zeilen neu und wird als `change` mit dem gesamten neuen Text ausgegeben. Kommentare, Leerzeilen und der übrige Text bleiben unverändert, sodass das Markup in einer Datei, einem Datenbankfeld oder auf einer Seite liegen kann.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UidKanban } from '@dskripchenko/ui'

const source = ref(`# Release 3.0
lanes: Payments, Refunds
tags: payments=info, refunds=warning

## Backlog
- Instant payments #payments {lane: Payments, who: Anna, due: 2026-11-15}
- Partial refunds over the API #refunds !high {lane: Refunds}
  Merchants ask to refund part of an amount without a call.

## In progress {wip: 3}
- [ACME-398](https://example.com/ACME-398) Antifraud v2 {who: Oleg}

## Done {done}
- Signed webhooks #payments
`)
const locked = ref(false)
</script>

<template>
  <UidKanban
    :source="source"
    editable
    lockable
    :locked="locked"
    @change="source = $event"
    @lock="locked = $event"
  />
</template>
```

## Markup

Das Markup liest sich wie Markdown:

- `# …` — der Titel des Boards.
- `key: value`-Zeilen vor der ersten Spalte — Einstellungen:
  - `lanes` — Swimlanes, durch Kommas getrennt, in Reihenfolge;
  - `tags` — eine Tönung pro Tag: `tag=tone`, durch Kommas getrennt; Tönungen sind `info`, `success`, `warning`, `danger`. Ein Tag ohne Tönung erhält eine stabile, aus seinem Namen abgeleitete.
- `## Column {wip: 3, done}` — eine Spalte. `wip` ist ein Work-in-Progress-Limit (der Zähler wird oberhalb davon rot); `done` markiert die Spalte der erledigten Karten (durchgestrichen, nie überfällig).
- `- Card title #tag !high {lane: …, who: …, due: YYYY-MM-DD, any: value}` — eine Karte (`*` funktioniert ebenso wie `-`):
  - der Titel akzeptiert Inline-Markdown: Links (auch nackte `http(s)://`-Adressen), `code`, **fett**, *kursiv*;
  - `#tag` — Tags (Buchstaben, Ziffern, `_`, `-`);
  - `!high` / `!low` — Priorität;
  - Eigenschaften in geschweiften Klammern am Zeilenende: `lane` (ihre Swimlane; ohne sie oder mit einer Lane, die `lanes` nicht nennt — die erste Lane), `who` (die zuständige Person), `due` (das Fälligkeitsdatum) und beliebige eigene. Ein Teil ohne Doppelpunkt ist ein Flag (`{blocked}`); ein Teil, der nicht wie ein Name aussieht, setzt den vorherigen Wert fort (`{links: a, b}`).
- Unter einer Karte eingerückte Zeilen (zwei Leerzeichen oder ein Tab) — die Beschreibung der Karte, in Markdown. Links (`[Text](url)` und nackte `http(s)://`-Adressen) öffnen sich in einem neuen Tab; Bilder `![alt](url)` werden höchstens so breit wie der Drawer angezeigt, verzögert geladen und öffnen sich per Klick in voller Größe. Nur relative und `http(s)`-Adressen (bei Links auch `mailto`) werden verwendet; alle anderen bleiben Text. Eine Karte, deren Beschreibung Bilder enthält, zeigt ein Bildsymbol mit ihrer Anzahl.
- `<!-- comments -->` (ein- oder mehrzeilig) werden übersprungen und beibehalten.

Zeilen, die nichts davon sind, werden in `parseKanban(source).problems` gemeldet und im Tab **Source** (Quelltext) aufgelistet.

## Verhalten

Ein Klick auf eine Karte (oder Enter auf einer fokussierten) öffnet ihre Details in einem Drawer und gibt `open` aus. Über dem Board gibt es Filter nach Tag und nach Person.

Mit `editable` (und nicht `locked`):

- Karten werden zwischen Spalten und Lanes gezogen (Alt+←/→ verschiebt eine fokussierte Karte);
- **Add a lane** (Lane hinzufügen) über dem Board fügt eine Swimlane nach den anderen hinzu. Auf einem Board ohne Lanes schreibt es die Einstellung `lanes:`, und alle Karten liegen in der neuen Lane (eine Karte ohne `lane` liegt in der ersten). Der Stift in der Titelzeile einer Lane benennt sie um — in `lanes:` und im `{lane: …}` jeder Karte; der Papierkorb entfernt sie: eine leere Lane sofort, die Karten einer Lane mit Karten wandern in die gewählte Lane, und das Entfernen der einzigen Lane entfernt `lanes:` und das `lane` der Karten (das Board hat wieder keine Lanes). Ein Lane-Name darf nicht leer sein, keinen anderen wiederholen und kein `,`, `{` oder `}` enthalten;
- `+` in einem Spaltenkopf öffnet das Formular für eine neue Karte;
- der Drawer bearbeitet eine Karte (Titel, Spalte, Lane, Tags, Priorität, Fälligkeitsdatum, zuständige Person, Beschreibung, weitere Eigenschaften als `key: value`-Zeilen) oder löscht sie;
- mit `uploadImage` nimmt die Beschreibung eingefügte (Strg+V) und hineingezogene Bilddateien an und hat eine Schaltfläche **Attach an image** (Bild anhängen) (Dateiauswahl, nur Bilder). Jede Datei geht an `uploadImage`; die Antwort wird an der Cursorposition als `![name](url)` in einer eigenen Zeile eingefügt. Während des Hochladens zeigt die Schaltfläche das an und **Save** (Speichern) wartet; eine Ablehnung wird unter der Beschreibung mit der Fehlermeldung angezeigt. Ohne `uploadImage` bleibt das Formular wie bisher. Die Bilder der Beschreibung erscheinen als Vorschaubilder darunter;
- der Tab **Source** bearbeitet das Markup selbst, mit Problemen pro Zeile; Eingaben werden nach einer Pause von 300 ms als `change` ausgegeben.

`locked` macht das Board schreibgeschützt, unabhängig von `editable`. `lockable` zeigt den Sperr-Button, der `lock` mit dem neuen Zustand ausgibt: Der Host hält ihn und gibt ihn als `locked` zurück, so wie er den Quelltext bei `change` hält.

## Props

| Prop | Typ | Standard | |
|---|---|---|---|
| `source` | `string` | `''` | Das Markup. Ein neuer Wert ersetzt das Board, sofern es nicht der ist, den die Komponente gerade ausgegeben hat. |
| `editable` | `boolean` | `false` | Verschieben, neue und geänderte Karten, der Quelltext-Tab. |
| `locked` | `boolean` | `false` | Schreibgeschützt, unabhängig von `editable`. |
| `lockable` | `boolean` | `false` | Den Sperr-Button zeigen. |
| `today` | `string` | heute (UTC) | `YYYY-MM-DD`: ein `due`-Datum davor wird als überfällig angezeigt. |
| `uploadImage` | `(file: File) => Promise<{ url: string; name?: string }>` | — | Lädt ein Bild für die Beschreibung einer Karte hoch (`KanbanUploadImage`); `name` ist der Alt-Text, standardmäßig der Dateiname. Damit nimmt das Kartenformular eines bearbeitbaren Boards eingefügte und hineingezogene Bilder an und hat eine Schaltfläche **Attach an image** (Bild anhängen). |

## Events

| Event | Payload | |
|---|---|---|
| `change` | `string` | Das gesamte neue Markup nach einer Bearbeitung. |
| `lock` | `boolean` | Der Sperr-Button wurde gedrückt: der angeforderte `locked`-Zustand. |
| `open` | `{ id, title, column }` | Eine Karte wurde geöffnet (`KanbanOpen`). |

## Funktionen

Die Markup-Funktionen sind rein und werden für die Nutzung ohne die Komponente exportiert — auf einem Server, in einem Skript, in Tests. Karten- und Spalten-IDs sind positionsbasiert (`card-0`, `col-0`, …), nimm sie also aus einem frischen `parseKanban` desselben Textes.

| Funktion | |
|---|---|
| `parseKanban(source)` | → `KanbanDoc`: `title`, `settings`, `lanes`, `tagTones`, `columns` (jede mit ihren `cards`), `problems`. |
| `moveKanbanCard(source, cardId, toColumnId, beforeCardId, lane?)` | Verschiebt eine Karte samt Beschreibung vor eine andere Karte (`null` — ans Ende der Spalte); `lane` ändert ihre Swimlane (`null` entfernt sie). |
| `addKanbanCard(source, columnId, fields)` | Fügt eine Karte am Ende einer Spalte hinzu. |
| `updateKanbanCard(source, cardId, fields)` | Schreibt die Zeilen einer Karte neu. |
| `removeKanbanCard(source, cardId)` | Entfernt eine Karte und ihre Beschreibung. |
| `addKanbanColumn(source, title)` | Fügt am Ende eine Spalte hinzu. |
| `addKanbanLane(source, name)` | Fügt eine Lane nach den anderen hinzu; schreibt `lanes:` (nach dem Titel und den anderen Einstellungen), wenn das Board keine hat. |
| `renameKanbanLane(source, from, to)` | Benennt eine Lane in `lanes:` und in den Karten mit diesem `lane` um; in deren Zeilen ändern sich nur die `{…}`. |
| `removeKanbanLane(source, name, moveTo?)` | Entfernt eine Lane; eine Lane mit Karten braucht `moveTo` (eine andere Lane), sonst wird ein Fehler geworfen. Die einzige Lane: entfernt `lanes:` und das `lane` ihrer Karten. |
| `kanbanCardLane(doc, card)` | Die Lane, in der eine Karte gezeichnet wird: ihr `lane`, wenn `lanes` es nennt, sonst die erste; `null` ohne Lanes. |
| `kanbanLaneNameProblem(doc, name, current?)` | `'empty'`, `'invalid'` (`,` `{` `}`), `'taken'` oder `null`. Die Lane-Funktionen werfen bei einem abgelehnten Namen und bei einer nicht vorhandenen Lane. |
| `serializeKanbanCard(fields)` | Eine Karte als Markup-Zeilen. |
| `kanbanInlineMarkdown(title)` | Ein Kartentitel als HTML (zuerst maskiert; Links nur zu `http(s)`, `mailto`, `/` und `#`). Nackte `http(s)://`-Adressen werden zu Links. |
| `kanbanAutolink(markdown)` | Eine Beschreibung, deren nackte `http(s)://`-Adressen als Markdown-Links geschrieben sind (nicht in Code, Links, Bildern oder `<…>`). |
| `kanbanImages(markdown)` | → `KanbanImage[]` (`{ alt, url }`): die Bilder, die eine Beschreibung zeigt (relative oder `http(s)`-Adressen, außerhalb von Code). |
| `kanbanImageMarkdown(name, url)` | `![name](url)` für ein hochgeladenes Bild (eine Adresse mit Leerzeichen oder Klammern in `<…>`). |
| `parseMarkupProps(inner)`, `serializeMarkupProps(props)`, `splitMarkupProps(text)` | Die `{key: value, flag}`-Eigenschaften (eine `Map<string, string>`, Flags werden auf `''` abgebildet). |

```ts
import { parseKanban, moveKanbanCard } from '@dskripchenko/ui'

const doc = parseKanban(source)
const card = doc.columns[0].cards[0]
const next = moveKanbanCard(source, card.id, doc.columns[2].id, null)
```

Typen: `KanbanDoc`, `KanbanColumn`, `KanbanCard`, `KanbanProblem`, `KanbanPriority`, `KanbanCardFields`, `MarkupProps`, `KanbanImage`, `KanbanLaneNameProblem`, `KanbanUploadImage`, `KanbanOpen`, `UidKanbanProps`.

## Texte

Beschriftungen kommen aus dem Locale-Paket, Abschnitt `kanban` (siehe [i18n](./i18n.md)); eine unvollständige Locale überschreibt nur die Schlüssel, die sie nennt. Problemmeldungen in `problems` sind auf Englisch.
