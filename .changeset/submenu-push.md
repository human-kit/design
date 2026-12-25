---
'@human-kit/design': patch
---

The phone's menu action sheet pushes its submenus, as a phone's navigation does, and glass stays
glass while anything moves.

- Menu: a submenu is a page on the sheet. It slides in from the trailing edge (mirrored in a
  right-to-left page), its rows fading in while the ones under it fade out, and its bar crossfades
  in place. The page is there in 150ms, the sheet's height follows from its top edge in 250ms, and
  the Cancel stays put. Only `translate` and `opacity` move, the height is laid out once, and Back
  mid-way turns round from where it is. With reduced motion, a short fade. Rows light as the finger
  lands.
- A submenu has no card or surface of its own now: the sheet's one surface shows behind every page.
  Styles that targeted a submenu's `[data-menu-surface]` or its `[data-under]` fade no longer match.
- Glass (`data-material="glass"`): sheets keep their material from the first frame to the last,
  as they open, are dragged and close, instead of turning nearly solid while they move.

Update `theme.css` together with the menu and the drawer.

- Menu: a choice made two or more submenus deep closes the whole menu, not just the two nearest.
