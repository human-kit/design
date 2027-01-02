---
'@human-kit/design': patch
---

Less work for the browser on every change of style, as on each frame of a drag: the theme no longer looks for control radii in the text of every element's class. A box drawn with a control's or a row's radius now says so with the new `corner-control` utility. The corners look as they did.

This matters only if your app uses the squircle flag:

- **Your own parts** with `rounded-[var(--control-radius…)]`, `rounded-[var(--row-radius…)]` or the pill radius: add `corner-control` to the same element. Without it they are drawn as squircles, and with the pill flag too, a pill is drawn as a lozenge.
- **A radius of your own over one of the kit's**, as `class="rounded-lg"` on a Button: with both the squircle and the pill flag, add `corner-theme` beside it, or the box keeps the round corner of a control.
- **Copies of the kit you have not updated**, with the new `theme.css`: run `add` again for them, and copy `lib/` again, or add `corner-control` by hand. The old `theme.css` with new copies changes nothing.
