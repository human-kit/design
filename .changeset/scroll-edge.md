---
'@human-kit/design': minor
---

Scroll Edge:

- `variant="fade"` washes the content away with no blur. `blur` stays the default.
- `show="always"` draws the effect where nothing scrolls, as over a canvas, and `more` is for an edge that stands over a scroller. `--scroll-edge-wash` thins the wash.
- An edge with nothing on it reaches `2.5rem` instead of `4rem`, so it hides fewer rows. Pass `size="4rem"` for the old reach.
- With the squircle corners the blur no longer ends in a hard line or goes missing, nor on Android phones where Chrome ignored its masks. On touch it takes three panes instead of six.

Update `theme.css` together with the component.
