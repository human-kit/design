---
'@human-kit/design': patch
---

Transfer List stacks its two lists by the width of its container instead of the screen's (under 448px, 512px at the touch density), so it fits a narrow column on any device. Pagination narrows its places, down to three quarters of a square, where its row has less room than it wants, instead of pushing the page sideways on a phone. A double click on a Transfer List row, or on a table's column resizer, now acts only when both presses land on that same row or handle: a tap on one row and a quick tap on the next no longer sends the second row across.
