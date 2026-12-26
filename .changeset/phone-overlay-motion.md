---
'@human-kit/design': patch
---

Overlays move more smoothly on a phone.

- Menu action sheet: a searchable submenu takes the keyboard once it has arrived, and it is as wide
  as the sheet.
- Bottom sheets: they slide up over an on-screen keyboard that covers the page, instead of jumping.
- Popovers: a trigger takes its size back at once when it opens, so the panel is placed once and
  does not shift as it appears.
- Drawer and sheets: the curtain takes no press while it fades out.
- Drawer and sheets: the panel and its curtain are layers from the start, and the strip the library
  adds past the edge, which the corners hid, is no longer painted.
- Timeline: its CSS no longer makes the browser restyle the whole page each time an overlay opens or closes.

Update `theme.css` together with the menu: `glass-behind` now sets only the inks, and the card's surface is a `glass` element of its own.
