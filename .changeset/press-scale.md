---
'@human-kit/design': minor
---

Buttons give a little while pressed and spring back when let go. Button (every variant and size, and the triggers built on it), Toggle, the toggles of a ghost or segment Toggle Group (an outline group, joined into one piece, stays still), segmented Tabs, Drawer.Action and the close buttons of Alert and Toast shrink on the new `press` utility: in over 110ms on the strong ease-out, back over 300ms on a damped spring (`linear()`). The depth is a token per size (`--press-scale`, `-sm`, `-lg`, `-icon`), so each moves about as many pixels. CSS only: it works before hydration and on touch, and a disabled or pending part, or any part under reduced motion, does not move. Run `add theme` to bring the new tokens and utility into your theme file.
