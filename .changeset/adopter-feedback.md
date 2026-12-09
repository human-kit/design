---
'@human-kit/design': minor
---

Fixes from the first production migration to the kit.

- `init` writes the theme to its own file, `human-kit-theme.css`, beside the app's CSS file, and adds one `@import './human-kit-theme.css';` after the Tailwind import. It no longer pastes the theme into the app's CSS or moves the user's `@import` lines. A second run changes nothing, a theme block pasted by an older version is replaced, and every change to the app's CSS is printed.
- Registry items can list the parts they are used with (`registryDependencies` in `registry.json`): `add checkbox-group` now copies `checkbox`, and the other items whose documented usage needed a part `add` did not copy were swept.
- `Button.Root` takes `href` and renders an `<a>` with the same hover, press and focus states; a disabled one has no `href` and gets `aria-disabled`.
- New `labels` helper: the words the parts say on their own (close buttons, empty lists, screen reader text) come from one source with English defaults, set once for the app with `provideLabels()` in the root layout, through a Svelte context. Props still win.
- `Dialog.Footer` and `Drawer.Footer` take `orientation: 'horizontal' | 'vertical'`, from one shared recipe.
- `Combobox.Root` with `items` and a row snippet filters without `virtualizer` too.
