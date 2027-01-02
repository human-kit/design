---
'@human-kit/design': minor
---

Tables on a phone. A table wider than its frame blurs at the side where it goes on (the Scroll Edge), and keeps the column that names the row (`rowHeader`) at the start, unless it pins columns of its own; on a frame under 30rem a column pinned at the end, and a pinned checkbox, scroll with the rest. While the frame is under 30rem no word is cut: a column takes the width of its words, and a cell of more than about 8rem of them goes to two lines where that makes the table fit (columns with grips, pins or `fr` widths keep theirs). A wide frame lays out as before. Rows a thumb can press, choose or open are 44px tall. The new `stack` prop draws the table as one list, each row its name over labelled values, always or while the frame is narrow (`stack="narrow"`), with `sortLabel` before the names that sort. Update `table` and `theme`.
