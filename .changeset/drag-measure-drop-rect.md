---
'@human-kit/design': patch
---

Sortable and Kanban adopt `@human-kit/ui` 1.21. The settle of a dropped item starts from the `dropRect` that `onDragEnd` now gives, instead of looking the copy under the pointer up in the page, so the overlays no longer carry `data-drag-overlay`. The settle moves and tilts the item in its `transform` only, which the drag now leaves out when it measures: an item picked up again mid-settle is no longer stopped at the press, it keeps moving until the copy appears where it was drawn, and the copy takes its tilt and shadow over on the same spring. Table passes `defaultSortDescriptor` to the primitive again, now that it keeps a starting sort.

Run `add kanban`, `add sortable` and `add table` to bring the updated files into your project, with `@human-kit/ui` ^1.21.0.
