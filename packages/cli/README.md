# @human-kit/design

Styled, accessible components for Svelte 5. The CLI copies them into your project, and then the code is yours.

The behavior and the accessibility come from [`@human-kit/ui`](https://ui.human-kit.com). This kit adds the look: design tokens, a light and a dark theme, variants, and Tailwind CSS classes.

Documentation and the list of components: [design.human-kit.com](https://design.human-kit.com).

## Requirements

- SvelteKit with Svelte 5.31.0 or later
- Tailwind CSS v4, imported in a CSS file (`@import 'tailwindcss';`)
- Node.js 20.16 or later

## Set up

Run `init` in the root of the project:

```bash
npx @human-kit/design init
```

`init` does these steps:

- It writes `human-kit.json`, the configuration of the kit.
- In a SvelteKit 3 project, which imports `src/lib` as `#lib`, it adds two fallbacks to `"#lib/*"` in the `imports` of `package.json`: `["./src/lib/*", "./src/lib/*.js", "./src/lib/*/index.js"]`. TypeScript adds no extension or `index` to a subpath import on its own, so without them `import * as Menu from '#lib/components/ui/menu'` has no types. An array you wrote yourself is left as it is.
- It copies the `cn()` helper to `src/lib/utils.ts`.
- It writes the theme to `src/human-kit-theme.css`, and adds one line to `src/app.css`, after the import of Tailwind: `@import './human-kit-theme.css';`. Use `--css <path>` for a different file; the theme goes beside it.
- It writes the Geist faces to `src/human-kit-font.css` and imports it on the next line. `init --no-font` leaves them out (about 150 KB of fonts), for a site with a typeface of its own: the theme then falls back to the system's faces until you set `--font-sans`. It writes `"font": false` to `human-kit.json`, and on a project that has the font it removes the import and the file. `init --font` puts it back.

No other line of your CSS file moves, and a second run changes nothing. A theme block that an older version pasted into the file is taken out, and the command prints each change it makes.

- It installs the packages that the helper and the theme import.

## Add components

```bash
npx @human-kit/design add button dialog select
```

`add` copies the components to `src/lib/components/ui`, together with the components that they import. Then it installs the missing npm packages with the package manager of the project (pnpm, yarn, bun or npm, from the lockfile).

### Updates and local edits

`add` records a hash of each file it writes in `human-kit-lock.json`. Commit it with `human-kit.json`. On the next run, it compares each file with that hash:

- A file still as the CLI wrote it takes the new version of the registry, with or without a flag.
- A file with local edits is kept, and the command prints a warning for it and the command that replaces it.
- `--overwrite` replaces the files of the components you name, even with local edits. The shared files they pull in (`lib/control.ts`, `lib/floating.ts`, `lib/labels.ts`, `utils.ts`, the theme) are still kept when edited: `add menu --overwrite` does not drop a patch you made to `control.ts`.
- `--force` replaces every file that differs from the registry, local edits or not.

A project from 0.3.0 or older has no hashes yet. There, a file that differs from the registry may have local edits, thus it is kept too: check it, then run with `--force`. Each file that matches the registry is recorded, so it updates cleanly from then on.

Before `--force`, commit your work: then `git diff` shows what the registry changed, and you can put back the edits you need. Better still, keep app-specific changes out of the kit's files. Pass a class to the component, or wrap it in a component of your own, so an update replaces the kit's files without a conflict.

With pnpm, yarn or bun, use `pnpm dlx`, `yarn dlx` or `bunx` in place of `npx`.

## Options

| Option             | Command | Effect                                                                  |
| ------------------ | ------- | ----------------------------------------------------------------------- |
| `--css <path>`     | `init`  | The CSS file that imports Tailwind. Default: `src/app.css`.             |
| `--registry <src>` | both    | A registry URL or folder. It replaces the registry in `human-kit.json`. |
| `--overwrite`      | `add`   | Replace the named components' files, even with local edits.             |
| `--force`          | `add`   | Replace every file that differs, shared files with local edits too.     |
| `--no-install`     | both    | Show the missing packages, but do not install them.                     |
| `-h`, `--help`     |         | Show the help.                                                          |
| `-v`, `--version`  |         | Show the version.                                                       |

## Configuration

`init` writes `human-kit.json`:

```json
{
	"$schema": "https://design.human-kit.com/schema.json",
	"registry": "https://design.human-kit.com/r",
	"css": "src/app.css",
	"font": true,
	"aliases": {
		"lib": "$lib",
		"ui": "$lib/components/ui"
	}
}
```

- `registry`: the URL, or a folder on the disk, that holds one `<name>.json` file for each item.
- `css`: the CSS file that imports Tailwind. It gets the `@import` of `human-kit-theme.css`, which is written beside it.
- `font`: whether `init` adds the Geist faces (`human-kit-font.css`). `false` leaves them out.
- `aliases`: the import paths of the copied files. Both must start with `$lib`.

## License

MIT
