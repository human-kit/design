---
'@human-kit/design': patch
---

Fixes from the HILO migration to 0.2.0.

- Select, Combobox and the other floating parts work inside a Dialog or a Drawer again: their options were `inert` and `aria-hidden` on `@human-kit/ui` up to 1.11.1. The components now need `@human-kit/ui@^1.11.3`, which fixed it, and `add` warns when the project has an older version of a package the components are built for (it installs only missing packages, so an old lock kept the old version). An end-to-end suite opens every floating part inside a modal.
- Every `tailwind-variants` recipe moved out of its component into a `<file>-variants.ts` module beside it: importing `searchFieldVariants` (or any recipe) from that module no longer loads the component. The namespace exports (`SearchField.Root`, `searchFieldVariants`, ...) are unchanged, and Toggle Group's index now exports `toggleGroupVariants` like Toggle.
- The Geist faces moved out of the theme into their own file, `human-kit-font.css`, imported on the line after the theme. `init --no-font` leaves them out (about 150 KB of fonts) and records `"font": false` in `human-kit.json`; on a project that has the font it removes the import and the file. `init --font` puts it back. `init` takes the font imports out of a theme file written by 0.2.0, so an untouched one is not reported as changed. The default look is unchanged.
- The commands the CLI prints use the runner that started it (`pnpm dlx`, `npx`, `yarn dlx`, `bunx`), not always `npx`, and `add` prints the command that replaces skipped files.
