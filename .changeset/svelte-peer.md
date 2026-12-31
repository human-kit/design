---
'@human-kit/design': minor
---

The components now need `@human-kit/ui` ^1.23.0 and Svelte 5.31 or later. `add` warns when the project's Svelte or `@human-kit/ui` is older: update both with your package manager, for example `pnpm add @human-kit/ui@^1.23.0 svelte@^5.31.0`.

With `@human-kit/ui` 1.23.0, `Enter` no longer checks a Checkbox: only `Space` does, as a native checkbox. A shortcut or a test that pressed `Enter` on one presses `Space`.
