---
"@dskripchenko/ui": minor
---

`UidKanban`: swimlanes, links and pictures from the board itself.
  - Lanes without markup: on an editable board **Add a lane** above the board adds one (on a board without lanes it writes `lanes:`, and every card is in the new, first lane); the pencil and the bin in a lane's title row rename it (in `lanes:` and in every card's `{lane: …}`) and remove it (an empty lane at once; the cards of a lane with cards move to the lane picked; the only lane takes `lanes:` and the cards' `lane` with it). Each edit rewrites only the lines it touches and is emitted as `change`. A card whose `lane` is not in `lanes:` is now shown in the first lane instead of nowhere. New pure functions: `addKanbanLane`, `renameKanbanLane`, `removeKanbanLane`, `kanbanCardLane`, `kanbanLaneNameProblem`; `KanbanDoc` gets `titleLine` and `settingLines`.
  - Links: bare `http(s)://` addresses in card titles and descriptions are links (`kanbanInlineMarkdown`, new `kanbanAutolink`); description links open in a new tab.
  - Pictures: `![alt](url)` in a description is shown at most as wide as the drawer, loaded lazily, and opens full size in a dialog with a link to the original; only relative and `http(s)` addresses. A card with pictures shows a picture mark with their number; the card form shows them as thumbnails. New `kanbanImages`, `kanbanImageMarkdown`.
  - `uploadImage?: (file: File) => Promise<{ url: string; name?: string }>` (`KanbanUploadImage`): with it the card form's description takes pasted and dropped images and has an **Attach an image** button; each upload goes in at the cursor as `![name](url)`, Save waits while one is in flight, a rejection is shown with its message.
  - New `kanban` locale keys (en, ru) for lanes and pictures.

`UidBoard`: a `lane-header` slot (`{ lane, index }`) for a swimlane's title row.
