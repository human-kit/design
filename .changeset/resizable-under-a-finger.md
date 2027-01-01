---
'@human-kit/design': patch
---

`Resizable` works under a finger: the handle takes the drag (`touch-action: none`), where the browser scrolled the page and cancelled it, and the line moves by what the pointer has moved, from where it was, so a press beside it no longer makes it jump.
