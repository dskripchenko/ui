---
"@dskripchenko/ui": patch
---

fix(UidTable): the rows no longer stick out of a rounded corner. The scroll box takes the wrap's `border-radius`, so a host that rounds the wrap by its own CSS (the admin list rounds only the bottom corners) shows rounded corners instead of the square row backgrounds over the border.
