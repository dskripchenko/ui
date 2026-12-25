---
"@dskripchenko/ui": minor
---

`UidDatePicker` `editable`: the value is a text field, so a date can be typed or pasted (`DD.MM.YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`, eight digits in a row; the dots are put in while typing) as well as picked in the calendar, which opens by its button or by ArrowDown. Text that is not a real date inside `min`/`max` clears the value, marks the field `aria-invalid` (`uid-datepicker--invalid`) and is reported by the new `invalid` event. Without `editable` nothing changes.
