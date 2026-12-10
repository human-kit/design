---
'@human-kit/design': patch
---

`add` no longer drops local edits to shared files. It records a hash of each file it writes in `human-kit-lock.json`. A file still as the CLI wrote it takes the registry's new version; an edited one is kept with a warning. `--overwrite` now replaces only the files of the components you name: shared files they pull in (`lib/control.ts`, `lib/floating.ts`...) are kept when edited. The new `--force` replaces every file. On a project without hashes yet, a file that differs from the registry is treated as edited.
