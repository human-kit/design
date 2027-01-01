---
'@human-kit/design': minor
---

Content now passes under what floats over it, and the kit does it by itself.

- **Drawer and Dialog.** A body with more than it holds runs under the header (or the `Drawer.Bar`) and the footer, and blurs away there. The footer has no ledge then. While the content fits, nothing changes. `scrollUnder={false}` on the body keeps the three apart. The select's sheet does the same.
- **Scroll Area.** New `header` and `footer` snippets float over the ends of the area. The rows at both ends stand clear of them, a focused row scrolls into the clear, and the scroll bar ends where they do. For something outside the area, use `insetTop` and `insetBottom`. `wash` names the surface the area stands on.
- **Any other scroller.** Set `--scroll-edge-clear-top` or `--scroll-edge-clear-bottom` on it, and place an empty `ScrollEdge.Root` first or last in it. It needs no script.

On glass (`data-material="glass"`) a bare edge no longer draws a band of flat colour over the pane. The content itself fades there, with a mask on what scrolls.

In a rounded box the wash no longer rounds the corners at its inner end, which showed as a curve across the content. A Scroll Area with a header or a footer has round corners under the squircle flag, so nothing shows sharp past them.

What changes in an existing Drawer or Dialog, when its body scrolls: the body is taller (it is pulled under the header and the footer, with the same room added as padding), and the footer loses its background and its border.

Update `theme.css`, `drawer`, `dialog`, `select`, `scroll-area` and `scroll-edge`. The first four copy the new `scroll-under` file.
