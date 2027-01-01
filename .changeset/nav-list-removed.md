---
'@human-kit/design': minor
---

`sidebar` and `nav-list` are removed: the kit has no sidebar component. A copy in your app is your own, keeps working and gets no more updates. It reads `density.nav` and the `mainNavigation`, `collapseSidebar` and `expandSidebar` labels, which `lib/density.ts` and `lib/labels.ts` no longer have: if `add` updates those two files, move these entries into your copy.
