---
'@human-kit/design': minor
---

`nav-list` is removed. Its links are parts of `sidebar` now: run `add sidebar`, use `Sidebar.Nav`, `Sidebar.Group` and `Sidebar.Item` where you had `NavList.Root`, `NavList.Group` and `NavList.Item` (the props are the same), and delete your `nav-list` folder. A copy you keep still works and gets no more updates. The parts work outside a sidebar too.
