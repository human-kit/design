---
'@human-kit/design': patch
---

`init` and `add` save the packages that only the CSS imports (`tw-animate-css` and the Geist fonts) as dev dependencies, with each package manager's flag. In `dependencies`, `tw-animate-css` broke the production build of a fresh SvelteKit app with adapter-node: its server build resolves every runtime dependency as JavaScript, and the package exports only a stylesheet. A project that already has it in `dependencies` gets a warning with the command that moves it.
