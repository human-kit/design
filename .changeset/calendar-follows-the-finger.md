---
'@human-kit/design': minor
---

The month follows a finger: drawn across the days of a `Calendar`, a `DatePicker` or a `DateRangePicker`, it moves with it, the next one coming in beside it, and lands on a spring with the speed of the hand. A short swipe turns back, and it gives like rubber past the first or the last month. It turned at the release before. Each flick goes a month further, one thrown while the last still lands too. A popover under a finger keeps the height of six weeks, so it does not move as the months turn.

The ends of a chosen range are dragged to other days, by a finger or the mouse, past one another and no further than the days that can be taken. The range is reported once, as it is let go.

A `DateRangePicker` no longer closes at the second day in a sheet, a dialog or a popover under a finger: they stay open with `Done`. A popover under a mouse closes there, as before. `closeOnSelect` says otherwise.

Run `add` again for `calendar`, `date-picker` and `date-range-picker`.
