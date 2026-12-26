---
'@human-kit/design': patch
---

A project's own colours in `:root` and `.dark` now hold on every device. On a touch device the light theme redeclared `--ink`, `--ink-muted`, `--ink-subtle`, `--primary`, `--primary-hover`, `--primary-edge` and `--primary-ink` with a selector that beat a plain `:root` rule, so an app with its own accent showed the kit's indigo on phones, and a `data-density` subtree did the same under a mouse. A subtree also dropped a project's `--ring`, `--selected` and state colours. A project that changes nothing looks as before. A section with a theme of its own that changes the tones declares the state colours (`--danger-*` and the others) too, and a themed section without `data-density` declares `--ring` and `--selected` too. Forced-density subtrees now use container style queries (Chrome 111, Safari 18, Firefox 151); an older browser keeps the surrounding colours inside them.

To update, run `add theme`. If you edited your theme file, `add` keeps it: copy the block that starts at `The light theme on touch` (up to `Exposes each token as a Tailwind utility`) and the two `What derives from other tokens` rules above `The density of the kit`. If you had repeated your colours under `[data-density]` or `(pointer: coarse)` selectors to work around this, you can delete those rules.
