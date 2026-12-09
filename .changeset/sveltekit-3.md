---
'@human-kit/design': minor
---

Works on a fresh `sv create` app (SvelteKit 3).

- `init` finds the CSS file that imports Tailwind: `src/routes/layout.css` from `sv create`, `src/app.css` from older templates, or any CSS file under `src`.
- `init` uses `#lib` aliases when `package.json` maps `#lib/*`, as SvelteKit 3 does: it has no `$lib` alias. `#lib` imports are written with the file and its extension (`#lib/utils.ts`, `#lib/components/ui/button/index.ts`), since subpath imports add neither.
- `add` warns when a `$lib` config runs on SvelteKit 3.
- `add toggle` installs `@lucide/svelte`, which its documented usage imports.
