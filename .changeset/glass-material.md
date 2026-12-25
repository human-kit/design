---
'@human-kit/design': minor
---

Glass (`data-material="glass"`) is now a system sheet: a wide blur and vivid colour, so words behind never show through. Every surface in sight is glass, one over another too: a list in a dialog, a desktop submenu, each toast of an open stack. Buttons and fields on a pane take part of its fill, with one even edge, and its quiet words are stronger.

To keep the old blur and fill, add this after the theme:

```css
:root {
	--glass-tint: initial;
	--glass-opacity: 68%;
	--glass-filter: blur(8px) saturate(200%);
	--glass-rim: oklch(1 0 0 / 0.7);
}
.dark {
	--glass-opacity: 78%;
	--glass-filter: blur(8px) saturate(160%);
	--glass-rim: oklch(1 0 0 / 0.1);
}
```

New tokens: `--glass-tint`, `--glass-ink-danger`, `--glass-ink-primary` and `--glass-control`, `-hover` and `-pressed`. Update `theme.css` together with Toast and Tooltip.
