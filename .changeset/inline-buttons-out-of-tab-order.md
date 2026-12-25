---
"@dskripchenko/ui": minor
---

The buttons inside a field are no longer tab stops: the clear button of `UidDatePicker`, `UidDateRangePicker`, `UidTimePicker`, `UidCombobox`, `UidSelect`, `UidTreeSelect` and `UidCascader`, the chip remove buttons of `UidTreeSelect` and `UidTagsInput`, and the calendar button of an `editable` `UidDatePicker` have `tabindex="-1"`. Tab now moves from the field to the next field instead of stopping on the cross and drawing the keyboard focus ring around it; the mouse works as before. So that the keyboard keeps a way to clear a value, `Delete` (and `Backspace` for a single value) on the focused `UidDatePicker`, `UidDateRangePicker`, `UidTimePicker`, `UidSelect`, `UidTreeSelect` and `UidCascader` clears it when it is clearable and the panel is closed (a multiple `UidSelect` keeps `Backspace` for its last tag, a multiple `UidTreeSelect` clears on `Delete` only); in `UidCombobox` an emptied text clears the selection. New helper `isClearKey`.
