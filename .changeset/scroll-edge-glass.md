---
'@human-kit/design': minor
---

Content now passes under what floats over it, and the kit does it by itself.

- **Drawer and Dialog.** A body with more than it holds runs under the header (or the `Drawer.Bar`) and the footer, and blurs away there. The footer has no ledge then. While the content fits, nothing changes. `scrollUnder={false}` on the body keeps the three apart.
- **Menu.** The rows of a sheet that holds more than it shows blur away at its ends, and a submenu's pass under its bar.
- **Pickers.** The rows of a `Select`, a `Combobox`, an `Autocomplete`, a `Mention`, a `CommandPalette` and a `TransferList` blur away at an edge the list goes on past, where they thinned out before. A list that fits, or is filtered down until it does, has none. A virtual list, and glass, keep the fade, which a list filtered down until it fits now drops too, as the composer and a `fade` Scroll Area do.
- **Scroll Area.** New `header` and `footer` snippets float over the ends of the area. The rows at both ends stand clear of them, a focused row scrolls into the clear, and the scroll bar ends where they do. For something outside the area, use `insetTop` and `insetBottom`. `wash` names the surface the area stands on.
- **Any other scroller.** Set `--scroll-edge-clear-top` or `--scroll-edge-clear-bottom` on it, and place an empty `ScrollEdge.Root` first or last in it. The room it keeps needs no script; add `data-scroll-clear` to it if an address with an anchor must land clear before one runs.

A `ScrollEdge.Root` now writes what it asks of its parent on it, as `data-edge-holder`, and `theme.css` selects that in place of `:has()`, which made a long Dialog or Drawer open slower. The blur of a panel comes once the panel has arrived. While a drawer is dragged it stands down, leaving the wash, and eases back once the drawer has landed.

The blur of a `ScrollEdge` is drawn in three passes under a mouse too, as it was on touch: half the work on each frame of a scroll, and the same look.

An edge with nothing in it now reaches a tenth of what scrolls, from `1.25rem` to `2.5rem`, so a small box gets a short one. A `MessageList` softens about a line at each end.

With the squircle corners a `Drawer`, a `Dialog` and a menu's sheet blur again, where they faded their content. A panel that scrolls no longer clips there: its body, header and footer each take its corner.

On glass (`data-material="glass"`) a bare edge no longer draws a band of flat colour over the pane. The content itself fades there, with a mask on what scrolls.

In a rounded box the wash no longer rounds the corners at its inner end, which showed as a curve across the content.

What changes in an existing Drawer or Dialog, when its body scrolls: the body is taller (it is pulled under the header and the footer, with the same room added as padding), and the footer loses its background and its border.

A `scroll-blur-y` or a `scroll-fade-y` of your own reads `data-fits`: give it the `markFits` attachment of `lib/mark-fits` if its content can shrink while it is scrolled.

Update `theme.css`, `drawer`, `dialog`, `menu`, `scroll-area`, `scroll-edge`, `select`, `combobox`, `autocomplete`, `mention`, `command-palette`, `transfer-list`, `composer` and `message-list`. `drawer`, `dialog`, `menu` and `scroll-area` copy the new `scroll-under` file, and the pickers, `composer` and `scroll-area` the new `mark-fits`.
