---
'@human-kit/design': minor
---

Content now passes under what floats over it, and the kit does it by itself.

- **Drawer and Dialog.** A body with more than it holds runs under the header (or the `Drawer.Bar`) and the footer, and blurs away there. The footer has no ledge then. While the content fits, nothing changes. `scrollUnder={false}` on the body keeps the three apart. The select's sheet does the same.
- **Menu.** The rows of a sheet that holds more than it shows fade at its ends, and a submenu's pass under its bar.
- **Scroll Area.** New `header` and `footer` snippets float over the ends of the area. The rows at both ends stand clear of them, a focused row scrolls into the clear, and the scroll bar ends where they do. For something outside the area, use `insetTop` and `insetBottom`. `wash` names the surface the area stands on.
- **Any other scroller.** Set `--scroll-edge-clear-top` or `--scroll-edge-clear-bottom` on it, and place an empty `ScrollEdge.Root` first or last in it. The room it keeps needs no script.

A `ScrollEdge.Root` now writes what it asks of its parent on it, as `data-edge-holder`, and `theme.css` selects that in place of `:has()`, which made a long Dialog or Drawer open slower. The blur of a panel comes once the panel has arrived.

The blur of a `ScrollEdge` is drawn in three passes under a mouse too, as it was on touch: half the work on each frame of a scroll, and the same look.

On glass (`data-material="glass"`) a bare edge no longer draws a band of flat colour over the pane. The content itself fades there, with a mask on what scrolls.

In a rounded box the wash no longer rounds the corners at its inner end, which showed as a curve across the content.

What changes in an existing Drawer or Dialog, when its body scrolls: the body is taller (it is pulled under the header and the footer, with the same room added as padding), and the footer loses its background and its border.

Update `theme.css`, `drawer`, `dialog`, `select`, `menu`, `scroll-area` and `scroll-edge`. All but the first and the last copy the new `scroll-under` file.
