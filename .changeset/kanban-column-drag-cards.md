---
'@human-kit/design': patch
---

Moves to `@human-kit/ui` 1.18.0 and drops the two workarounds it makes unneeded, and keeps the cards of a Kanban board in place while a column is carried.

- `@human-kit/ui` ^1.18.0. A double click now acts only when both presses land on the same element, and on touch or pen within 500ms and 16px, in the primitive itself: the `double-activation` lib is gone, with its guards on Transfer List and the table's column resizer. Run `add transfer-list` and `add table` to drop them, and delete `lib/double-activation.ts`.
- Sortable and Kanban no longer aim a drag themselves: the primitive now takes the list the carried item covers most, and the place between the items by its centre, which also drives the scroll near an edge. `aimAtCentre` is gone from the `drag` lib and from both roots. Kanban's columns still run as tall as the tallest, so the room under the last card of a short column is that column's; the trays no longer reach into the gaps between columns, which the primitive covers.
- A column carried along a board no longer empties the columns it passes. The primitive writes `--sortable-shift` only on an item that makes room, and a custom property is inherited: the cards of a column that made room took its shift, slid down by a column's width and left the tray, so the column looked empty until the drop. Each item of Sortable and Kanban now states its own shift (and each list its own room) as none, so only the item the primitive moves moves; a Sortable list held in another one's item had the same fault and is fixed with it.

Run `add kanban` and `add sortable` to bring the updated `drag` lib and parts into your project.
