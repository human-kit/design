---
'@human-kit/design': minor
---

`sidebar` and `nav-list` are removed: the kit has no sidebar component. A copy in your app is your own, keeps working and gets no more updates. What it reads from `lib/density` and `lib/labels` (`density.nav`, `mainNavigation`, `collapseSidebar` and `expandSidebar`) stays there for now, marked as deprecated, and goes in a later version: move those entries into your copy before then.
