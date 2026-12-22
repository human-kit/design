---
'@human-kit/design': minor
---

`scroll-area` is now built on `@human-kit/ui` ScrollArea: a thin thumb drawn over the content in place of the native bar, the same in every browser, with `visibility` and a `ScrollArea.Scrollbar` for other scrollers. Without script the native bar stays.

Breaking: `class` now styles the box around the scroller. Move padding and layout classes (`p-3`, `flex`, `gap-2`) to `contentClass`. The `data-more-start` and `data-more-end` attributes are now `data-overflow-y-start` and `data-overflow-y-end` (`x` for a horizontal one).
