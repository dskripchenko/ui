---
'@dskripchenko/ui': minor
---

Keyboard focus is a soft glow instead of a solid outline. Every control that showed a 2px ring on `:focus-visible` now draws a halo in `--uid-color-focus-ring`, with no line around it, and the new tokens `--uid-focus-glow` and `--uid-focus-glow-inset` (for controls that glow from the inside) carry it. The glow goes away with the ring after a pointer click (`trackFocusModality()`), as before. The outline stays, transparent, so forced-colors mode still paints a ring. `UidButton` with `variant="danger"`, `UidAlert` close and the media controls tint the glow with their own colour.
