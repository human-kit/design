---
'@human-kit/design': patch
---

Overlays that hold a text field now end above a phone's on-screen keyboard. A new `visual-viewport` lib tracks `window.visualViewport` while an overlay is open and writes the visible height on `<html>` (`--visual-viewport-height`, `--visual-viewport-top`, `--keyboard-inset`), only while the keyboard covers something. The Dialog and the Command Palette fit the part above the keyboard, a Drawer's bottom sheet (and the Select's sheet) rides up on top of it, and the Popover, Menu and Tooltip caps never exceed it. The panel keeps its rounded corners in view and its list scrolls inside it. This covers iOS Safari and Chrome on Android, which shrink only the visual viewport. On Android, also add `interactive-widget=resizes-content` to the viewport tag in `src/app.html`, so the page shrinks with the keyboard and the overlays fit before hydration. Run `add dialog drawer command-palette popover menu --overwrite` to bring the updated files into your project.
