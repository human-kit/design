---
'@human-kit/design': minor
---

New `scheduler` component: an event calendar over `@human-kit/ui` Scheduler, with day, week, month and agenda views, a column per resource and blocked ranges. Events take a `tone` of the badge. `classes` on `Scheduler.Root` goes over the kit's class of each element.

Under a finger a swipe turns the day, week or month, a change of view zooms from the day touched, and a held event lifts and settles. The day view has a week strip over it (`dayStrip`), and `detail` shows an event in a popover, or in a sheet on a phone.

On a phone a week is three days, and a month is dots with the events of the picked day under it.
