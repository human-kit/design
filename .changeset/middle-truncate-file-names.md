---
'@human-kit/design': patch
---

Dropzone's file list cuts a long name in the middle, so its extension always shows, through a new `middle-truncate` lib (`splitMiddle()` and `middleTruncate`). Screen readers hear the whole name and a copy takes it whole.
