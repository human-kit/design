---
'@human-kit/design': patch
---

A dropped item of Sortable and Kanban settles into its place instead of snapping. Its lift (the tilt and the floating shadow) was drawn on the copy under the pointer, which goes at the drop, so the item lay flat at once and only slid. It now settles from the copy, in one place for every part of the drag family (the `drag` lib): it travels from where it was let go to its slot, and its tilt and shadow come down on the same spring, the kit's `--ease-spring` played in 320ms. A shadow with nothing to rest at keeps its layers and turns clear, so it never shrinks into a hard edge. Picked up again mid-settle, the copy goes on from the pose the item had on the screen. With reduced motion the item is in its place at once and only its shadow fades, in 150ms.

Run `add kanban` and `add sortable` to bring the updated `drag` lib into your project.
