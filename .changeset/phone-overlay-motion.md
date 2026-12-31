---
'@human-kit/design': patch
---

Overlays move more smoothly on a phone.

- Menu action sheet: a searchable submenu takes the keyboard once it has arrived, and it is as wide
  as the sheet.
- Bottom sheets: they slide with the on-screen keyboard, whether it covers the page or resizes it, instead of jumping.
- Popovers: a trigger takes its size back at once when it opens, so the panel is placed once and
  does not shift as it appears.
- Drawer and sheets: the curtain takes no press while it fades out.
- Drawer and sheets: the panel and its curtain are layers from the start, and the strip the library
  adds past the edge, which the corners hid, is no longer painted.
- Drawer and sheets: a drag restyles the panel alone, not everything it holds. The drag variables
  (`--drawer-swipe-movement-x`/`-y`, `--drawer-swipe-progress`, `--drawer-swipe-strength`,
  `--drawer-overdrag`, `--drawer-snap-point-offset`, `--snap-x`/`-y`) are no longer inherited: if a
  child of the panel reads one, give it `inherit` on each element down to it. Update `theme.css`.
- Drawer: on touch a panel from the left or the right travels its whole width, solid, in the time of a bottom
  sheet, instead of 28px and a fade.
- Timeline: its CSS no longer makes the browser restyle the whole page each time an overlay opens or closes.

Update `theme.css` together with the menu: `glass-behind` now sets only the inks, and the card's surface is a `glass` element of its own.

- Drawer and sheets: a panel let go half way out leaves through the half that is left, in the time of the exit. It
  aimed a whole panel past the finger, so what was in view was gone in two frames.
