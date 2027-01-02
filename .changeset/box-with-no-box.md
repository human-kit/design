---
'@human-kit/design': patch
---

A `Toolbar` with a `ToggleGroup` in it no longer runs past its room: `Toolbar.Actions` counts the toggles again when it decides what goes to the menu. The new `rendered-children` item (`lib/rendered-children.ts`) reads a bar or a scroller through the box with no box of its own that stands round a line of tabs or a set of toggles, also in Scroll Edge, under an overlay's title, in a settings row and in a composer's toolbar.
