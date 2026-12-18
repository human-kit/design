---
'@human-kit/design': patch
---

The count of a Kanban column no longer jumps when a limit is set or lifted under a Morph (the docs playground's "Limit on Tests"). The text changed whole while the pill was held at its old width, so "1 / 2" broke onto a second line, the number rose by half a line, and the "2" sprang in at the end. The limit is now a part of its own in a row that never wraps: it grows in beside the number and the pill widens with it, frame by frame, the title in place.

The pill is a new shared `count-chip` lib, used by Kanban and Transfer List, which drew the same chip twice. Run `add kanban` and `add transfer-list` to bring it in.
