---
'@human-kit/design': minor
---

The command palette, redrawn. Its search has no box of its own, rows can be grouped (`group`) and carry a few words more (`description`), the likely ones can lead before anything is typed (`suggested`), and it says when it is loading (`loading`). On a phone it is a sheet that stands on the on-screen keyboard. It is built on the `command` primitive now: its search is a `combobox`, not a `searchbox`, and matches are ranked. Run `add command-palette` again.
