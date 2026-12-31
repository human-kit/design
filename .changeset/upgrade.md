---
'@human-kit/design': minor
---

**Upgrading.** The components now need `@human-kit/ui` ^1.23.0 and Svelte 5.34.2 or later, and many of them need the new theme. `add` warns when the project's Svelte or `@human-kit/ui` is older: update both with your package manager, for example `pnpm add @human-kit/ui@^1.23.0 svelte@^5.34.2`. Update `theme.css` together with the components (`add theme`; if you edited yours, `add` keeps it, so copy the changes over).

Behaviour that comes with `@human-kit/ui` 1.23.0:

- `Enter` no longer checks a Checkbox: only `Space` does, as a native checkbox. A shortcut or a test that pressed `Enter` on one presses `Space`.
- A typed date that does not exist stays written and invalid, with no value.
- Android's Back button closes the open dialog, drawer, popover or menu.
