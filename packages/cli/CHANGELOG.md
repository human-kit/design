# @human-kit/design

## 0.2.0

### Minor Changes

- [`2e9b0b4`](https://github.com/human-kit/design/commit/2e9b0b48bd8726b83d4381609c79810c072ef9d9) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Fixes from the first production migration to the kit.

  - `init` writes the theme to its own file, `human-kit-theme.css`, beside the app's CSS file, and adds one `@import './human-kit-theme.css';` after the Tailwind import. It no longer pastes the theme into the app's CSS or moves the user's `@import` lines. A second run changes nothing, a theme block pasted by an older version is replaced, and every change to the app's CSS is printed.
  - Registry items can list the parts they are used with (`registryDependencies` in `registry.json`): `add checkbox-group` now copies `checkbox`, and the other items whose documented usage needed a part `add` did not copy were swept.
  - `Button.Root` takes `href` and renders an `<a>` with the same hover, press and focus states; a disabled one has no `href` and gets `aria-disabled`.
  - New `labels` helper: the words the parts say on their own (close buttons, empty lists, screen reader text) come from one source with English defaults, set once for the app with `provideLabels()` in the root layout, through a Svelte context. Props still win.
  - `Dialog.Footer` and `Drawer.Footer` take `orientation: 'horizontal' | 'vertical'`, from one shared recipe.
  - `Combobox.Root` with `items` and a row snippet filters without `virtualizer` too.

- [`ee3b40d`](https://github.com/human-kit/design/commit/ee3b40df24c182b26cfd4230aed260a894b3dc85) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Works on a fresh `sv create` app (SvelteKit 3).

  - `init` finds the CSS file that imports Tailwind: `src/routes/layout.css` from `sv create`, `src/app.css` from older templates, or any CSS file under `src`.
  - `init` uses `#lib` aliases when `package.json` maps `#lib/*`, as SvelteKit 3 does: it has no `$lib` alias. `#lib` imports are written with the file and its extension (`#lib/utils.ts`, `#lib/components/ui/button/index.ts`), since subpath imports add neither.
  - `add` warns when a `$lib` config runs on SvelteKit 3.
  - `add toggle` installs `@lucide/svelte`, which its documented usage imports.

## 0.1.0

### Minor Changes

- [`920c035`](https://github.com/human-kit/design/commit/920c035ddc5b929f007a418e19b324a7cad2b2e2) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - First public release. `npx @human-kit/design init` writes `human-kit.json`, the `cn()` helper and the theme, and `npx @human-kit/design add <name...>` copies styled, accessible Svelte 5 components (built on `@human-kit/ui`) into the project, with the components they import and the npm packages they need.
