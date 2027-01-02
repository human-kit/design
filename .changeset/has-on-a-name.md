---
'@human-kit/design': patch
---

A press no longer restyles the whole page. The menubar and the navigation menu asked `:has()` of any element, which made the browser check the page up to `<body>` on every press or hover: on a large page a drag on a phone stalled for seconds. They now ask it of their own root, and a date picker dims itself inside a disabled toolbar.
