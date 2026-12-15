---
'@human-kit/design': patch
---

Moves to `@human-kit/ui` 1.18.1, which writes `--sortable-shift` on every Sortable item and `--sortable-list-shift` on every list, `0px` included and on the server too. The `drag` lib no longer resets them to `0px` itself: the reset added in 0.8.2 to keep a Kanban board's cards in place while a column is carried is now the primitive's. Run `add kanban` and `add sortable` to bring the updated `drag` lib into your project.
