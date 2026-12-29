---
'@dskripchenko/ui': minor
---

`UidNumberInput`: the `clampOnBlur` prop (on by default, so nothing changes). Off, a value typed outside `min`/`max` is kept when the field loses focus instead of being pulled into the range, so a form can hand it to a server-side check and show that check's message; the steppers and the arrow keys still stay within `min`/`max`, and `precision` still rounds on blur.
