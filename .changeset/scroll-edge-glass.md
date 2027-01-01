---
'@human-kit/design': patch
---

Scroll Edge on glass (`data-material="glass"`): a bare edge at the top or the bottom no longer draws a band of flat colour over the pane. The content itself fades there, with a mask on what scrolls. Set its reach with `--scroll-edge-size` on the scroller.

A title or a foot can float over a pane's scroller, beside bare edges. Set `--scroll-edge-clear-top` or `--scroll-edge-clear-bottom` on the scroller to its height: on glass nothing shows behind it.

Update `theme.css`.
