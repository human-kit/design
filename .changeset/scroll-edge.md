---
'@human-kit/design': minor
---

Add `scroll-edge`, the edge of a scrolling region where the content blurs and washes away as it passes under floating controls.

`ScrollEdge.Root` stands on the `top`, `bottom`, `left` or `right` edge, `sticky` inside what scrolls or `fixed` over the page, holds the floating title, buttons or tab bar, and shows only while the content goes on past that edge. The effect ends where the box of what it holds ends (`4rem` with nothing in it); `size` sets how far it reaches instead, `blur` how strong it is at the edge, and `wash` the surface it fades into. The blur is four stacked `backdrop-filter` panes; with reduced transparency, in forced colours, and without `backdrop-filter`, the wash alone stays.

The effect's styles are in the theme, so `add scroll-edge` updates the theme too. If you edited your theme file, the command keeps it and says so: copy the "Scroll edge" block from the registry's theme into it.
