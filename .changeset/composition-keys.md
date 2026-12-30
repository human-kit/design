---
'@human-kit/design': patch
---

A key that belongs to an input method composition, as for Japanese or Chinese text, no longer acts on a component: `Escape` does not close the Command Palette or clear a search of the Transfer List, and `Ctrl+K` does not open the palette. Run `add command-palette transfer-list` to take the change.
