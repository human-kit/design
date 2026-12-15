---
'@human-kit/design': patch
---

A column carried along a Kanban board no longer empties the columns it passes. The primitive writes `--sortable-shift` only on an item that makes room, and a custom property is inherited: the cards of a column that made room took its shift, slid down by a column's width and left the tray, so the column looked empty until the drop. Each item of Sortable and Kanban now states its own shift (and each list its own room) as none, so only the item the primitive moves moves; a Sortable list held in another one's item kept the same fault and is fixed with it. Run `add kanban` or `add sortable` to bring the updated `drag` recipe into your project.
