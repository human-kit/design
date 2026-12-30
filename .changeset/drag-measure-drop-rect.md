---
'@human-kit/design': patch
---

Sortable and Kanban adopt `@human-kit/ui` 1.21. The settle of a dropped item starts from the `dropRect` that `onDragEnd` now gives, instead of looking the copy under the pointer up in the page, so the overlays no longer carry `data-drag-overlay`. The settle moves and tilts the item in its `transform` only, which the drag now leaves out when it measures: an item picked up again mid-settle is no longer stopped at the press, it keeps moving until the copy appears where it was drawn, and the copy takes its tilt and shadow over on the same spring. Table passes `defaultSortDescriptor` to the primitive again, now that it keeps a starting sort.

Three faults of the drag are gone with it. The copy under the pointer keeps the inline styles of what it holds, so a card with a checkbox no longer shows a second box. A settling row or column takes a ground of its own, so it no longer reads through what it passes over. The row's fades out as it arrives. An item let go outside the board, or outside whatever scrolls around it, settles in full view instead of vanishing and sliding in from the edge. A row or card that still settles when the next drag opens slides out of its way instead of jumping there.

In a horizontal Sortable that wraps, the items make room across lines and the list grows by a line when the dragged item needs one, with the version of `@human-kit/ui` that gives those distances.

The button of the menu of moves shows on the copy and all the way down, instead of appearing once the item has landed, and the copy reads right to left where its root does.

Run `add kanban`, `add sortable` and `add table` to bring the updated files into your project, with `@human-kit/ui` ^1.22.2.
