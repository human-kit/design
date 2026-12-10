# @human-kit/design

## 0.3.0

### Minor Changes

- [#6](https://github.com/human-kit/design/pull/6) [`739e0e9`](https://github.com/human-kit/design/commit/739e0e9905d6843a7b72caf5f73f3e8fa46cc9bf) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Menu gets checkable rows, and the parts need `@human-kit/ui` 1.12.0.

  - `Menu.CheckboxItem` turns one thing on or off: bind `checked` (or give `defaultChecked`), or listen with `onCheckedChange`. It is `role="menuitemcheckbox"` with `aria-checked`, and stays open on a toggle (`closeOnSelect` turns that back on).
  - `Menu.RadioGroup` (bind `value`, or `defaultValue` and `onValueChange`) holds `Menu.RadioItem` rows of one choice (`value`). They are `role="menuitemradio"` with `aria-checked`, and close the menu as the root says, true by default; `closeOnSelect` on the group or the row changes it.
  - Both wrap the primitives `@human-kit/ui` 1.12.0 ships, with its `Menu.ItemIndicator`. The check sits on the left, in a column kept on every checkable row, so the texts line up whichever rows are on. A plain `Menu.Item`, `Menu.SubmenuTrigger` or `Menu.GroupLabel` in a panel that holds a checkable row starts its text at the same place, on its own (`menuInset`, a `:has()` rule on the panel).
  - Floating panels keep their own caps: the positioning writes the room to the viewport's edge as an inline `max-width`, which lifted them, so a menu grew past 320px and a long tooltip past 256px. The new `floating` lib item takes the smaller of a panel's `--panel-max-width` and the room; Menu, Popover and Tooltip use it. Change a cap with the variable: `class="[--panel-max-width:24rem]"`.
  - `init` in a SvelteKit 3 project turns `"#lib/*": "./src/lib/*"` in `package.json` into `["./src/lib/*", "./src/lib/*.js", "./src/lib/*/index.js"]`, so a short import such as `#lib/components/ui/menu` has its types in svelte-check.

## 0.2.1

### Patch Changes

- [#4](https://github.com/human-kit/design/pull/4) [`5078c8d`](https://github.com/human-kit/design/commit/5078c8d2bbb9cf34caf48d78419d2195fede9a81) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Fixes from the HILO migration to 0.2.0.

  - Select, Combobox and the other floating parts work inside a Dialog or a Drawer again: their options were `inert` and `aria-hidden` on `@human-kit/ui` up to 1.11.1. The components now need `@human-kit/ui@^1.11.3`, which fixed it, and `add` warns when the project has an older version of a package the components are built for (it installs only missing packages, so an old lock kept the old version). An end-to-end suite opens every floating part inside a modal.
  - Every `tailwind-variants` recipe moved out of its component into a `<file>-variants.ts` module beside it: importing `searchFieldVariants` (or any recipe) from that module no longer loads the component. The namespace exports (`SearchField.Root`, `searchFieldVariants`, ...) are unchanged, and Toggle Group's index now exports `toggleGroupVariants` like Toggle.
  - The Geist faces moved out of the theme into their own file, `human-kit-font.css`, imported on the line after the theme. `init --no-font` leaves them out (about 150 KB of fonts) and records `"font": false` in `human-kit.json`; on a project that has the font it removes the import and the file. `init --font` puts it back. `init` takes the font imports out of a theme file written by 0.2.0, so an untouched one is not reported as changed. The default look is unchanged.
  - The commands the CLI prints use the runner that started it (`pnpm dlx`, `npx`, `yarn dlx`, `bunx`), not always `npx`, and `add` prints the command that replaces skipped files.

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
