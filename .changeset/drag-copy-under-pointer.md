---
'@human-kit/design': patch
---

Sortable and Kanban draw the copy that follows the pointer under the body, so it stays under the finger or the mouse inside an ancestor that transforms or contains its layout (`content-visibility`, `contain`, `transform`), where it used to land far off. On a touch screen a grip keeps its own box against a control beside it: a card's checkbox no longer takes a tap on the grip's dots. Morph grows a part with an `auto` margin (a row's menu of moves) at the end of its row instead of beside its neighbour, and to the opacity it rests at, so a hover-only button no longer flashes in.
