---
'@human-kit/design': patch
---

`PreviewCard` under a finger: a held card goes where the finger goes (it moved at about half its speed), comes all the way home when let go short, and is drawn on a layer of its own, so a drag repaints nothing. It leaves in 120ms, and the page's blur behind it goes at once, so that no frame of the exit draws it again.
