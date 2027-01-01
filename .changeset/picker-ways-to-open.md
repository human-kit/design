---
'@human-kit/design': minor
---

`Select` and `Combobox` open three ways: `presentation="popover"`, `"sheet"` or `"dialog"`, a panel in the middle of the screen over a dimmed page. `auto`, the default, is what each did before: a select is a sheet on a phone and a popover elsewhere, a combobox a popover on both. `Combobox.Root` takes `presentation`, `sheetTitle`, `sheetClass`, `dialogClass` and `doneLabel`; as a sheet or a dialog it has a search box at the top, and `trigger="focus"` acts as `press`. `Select.Content` takes `dialogClass`. Run `add` again for `select` and `combobox`: both install the new `picker-panel`.
