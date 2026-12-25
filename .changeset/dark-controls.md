---
'@human-kit/design': minor
---

In the dark theme a control has one even line around a thin fill. Light does not change.

- Outline buttons, selects, fields, toggles, badges and keys lose the light along the top and the fall, so a button and a select beside it are drawn alike.
- An empty Checkbox or Radio has a clearer ring, and so do the markers of the Stepper and the Timeline.
- Cards and panels have a softer edge, and a glass pane has one line in place of two. Placeholders are a step lighter.

New tokens: `--control`, `--control-hover`, `--control-pressed`, `--control-edge`, `--control-edge-strong`, `--control-fall`, `--control-fall-strong`, `--mark-edge`, `--mark-edge-strong` and `--glass-edge`. `--highlight` and `--highlight-strong` are gone.

Update `theme.css` together with the components.
