---
'@human-kit/design': patch
---

List rows rest in full ink. Menu, Select, Combobox, Autocomplete, Listbox, Command Palette, Transfer List, Tree and Nav List rows no longer rest in grey and darken under the pointer: hover and keyboard focus change only the fill. Row icons rest one step under the label (`ink-muted`), and shortcuts, headings, placeholders and disabled rows stay quieter.

`menuItemVariants` drops its `checkable` variant, which only darkened the checked row.

Run `add menu select combobox autocomplete listbox command-palette transfer-list tree nav-list --overwrite` to take the change.
