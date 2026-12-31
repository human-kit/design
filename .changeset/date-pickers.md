---
'@human-kit/design': minor
---

Date Picker, Date Range Picker and Time Picker:

- The panel now opens from the start edge of the field, 4px below it, as a select's does, instead of from its end. To keep the old place, pass `placement="bottom-end"` and drop `anchorRef` on the `Popover` in your copy.
- On a touch device the Date Picker's popover scrolls when the month is taller than the room, as under a large text size.
- On touch screens narrower than 360px, or with a large text size, the Date Range Picker puts its end date on a second line, so its button stays on screen.

Run `add date-picker date-range-picker time-picker` to take the change.
