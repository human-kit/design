---
'@human-kit/design': patch
---

A press is seen through. A quick tap shows it, and a button that opens a panel sinks under it and comes back on its spring, instead of jumping back as the panel takes the focus. The new `press` item of the registry (`lib/press.ts`) does it; every part with the theme's `press` imports it. If you copied the theme, copy its `press` utility again: it now reads `[data-sunk]`, and no longer cuts the way back of an open trigger.
