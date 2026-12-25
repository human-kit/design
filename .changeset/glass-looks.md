---
'@human-kit/design': minor
---

Glass comes in three looks, picked with `data-glass` beside the material flag: `material` (the
default), `liquid` and `frosted`. Every surface in sight is now glass, one over another too: a
list in a dialog, a desktop submenu, each toast of an open stack.

Material replaces the previous glass. To keep the old look, add this after the theme:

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

New tokens: `--glass-tint`, `--glass-edge`, `--glass-sheen`, `--glass-ink-danger` and
`--glass-ink-primary`. The toast's and the tooltip's variants changed: update them with `add`.
