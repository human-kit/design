---
'@human-kit/design': minor
---

`scroll-area` is now built on `@human-kit/ui` ScrollArea: a thin thumb drawn over the content in place of the native bar, the same in every browser, with `visibility` and a `ScrollArea.Scrollbar` for other scrollers. Without script the native bar stays.

The area is now a box, a scroller and the content in it. `class` keeps working: padding and layout classes go to the content, `scroll-*`, `snap-*` and `overscroll-*` to the scroller, the rest to the box. `data-more-start` and `data-more-end` stay on the scroller.

Breaking: the children are inside one more element, so a selector or code that reached them as direct children of the scroller no longer does (`*:` and `[&>…]` classes are sent to the content). A display class that toggles the area (`hidden md:flex`) needs `md:flex` on a wrapper.

Scrolling no longer restyles everything inside the area on each frame.
