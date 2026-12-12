---
'@human-kit/design': minor
---

Add `sortable` and `kanban`, the styled parts of the new `Sortable` and `Kanban` primitives of `@human-kit/ui` 1.17.0, which the components now require.

`Sortable` (`Root`, `List`, `Item`, `Handle`, `MoveTargets`) is a list whose rows the user puts in order, by a drag, the keyboard or a menu of moves, in one list or across several. The rows are the listbox's (24px, 36 on touch) on its three looks, `outline`, `filled` and `ghost`; a horizontal list sets its items on chips. `Kanban` (`Root`, `Board`, `Column`, `Card`, `CardHandle`, `MoveTargets`) is a board of trays with cards: the column header is a section row with the title, a count that reads against `maxCards` and turns to the warning tone when full, and a lock for a `locked` column; `actions` puts controls beside it.

Both draw the drag from one shared lib, `drag`: the items slide out of the way in 150ms while a drag is open, a raised copy of the item follows the pointer (lifted through `@starting-style`, tilted a little for a card), the list or column it goes to takes a neutral grey, a keyboard drag carries the item itself, and on the drop each item slides to its new place in 200ms. Reduced motion turns every motion off. `MoveTargets` is a menu of the places an item can go, quiet until the row is under the pointer.
