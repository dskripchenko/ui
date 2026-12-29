---
'@dskripchenko/ui': patch
---

`UidCode`: one scroller instead of two. With `maxHeight` the code scrolled inside the block on its own while the line numbers scrolled with the body, so the numbers ran past the end of the code and the horizontal scrollbar floated under the last line. Now the body scrolls both together, the horizontal scrollbar sits at the bottom edge, and the line numbers stay in view while a long line scrolls sideways.
