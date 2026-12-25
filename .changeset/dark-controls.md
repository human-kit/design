---
'@human-kit/design': minor
---

In the dark theme a control is a lighter fill with no line around it, as on a phone's dark screens. Light does not change.

- Outline buttons, selects, fields, toggles, badges and keys lose their edge, their fall and the light along the top. Primary and filled buttons lose their ring, so a row of controls is one size.
- An empty Checkbox or Radio keeps a ring, a clearer one, and so do the markers of the Stepper and the Timeline.
- Cards and panels have a softer edge, and a glass pane has one line in place of two. Placeholders are a step lighter.

New tokens: `--control`, `-hover` and `-pressed`, `--control-edge`, `--control-edge-strong`, `--control-fall`, `--control-fall-strong`, `--mark-edge`, `--mark-edge-strong`, `--primary-ring`, `--filled-ring` and `--glass-edge`. `--highlight` and `--highlight-strong` are gone.

To keep a line around dark controls, add this after the theme:

```css
.dark {
	--control: var(--surface);
	--control-hover: var(--surface-hover);
	--control-pressed: var(--surface-pressed);
	--control-edge: var(--edge);
	--control-edge-strong: var(--edge-strong);
}
```

Update `theme.css` together with the components.
