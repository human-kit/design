---
'@human-kit/design': minor
---

The pickers open three ways: `presentation="popover"`, `"sheet"` or `"dialog"`, a panel in the middle of the screen over a dimmed page. `auto`, the default, is what each did before: a select is a sheet on a phone and a popover elsewhere, the combobox and the date and time pickers a popover on both, a colour picker drawn on the page.

- `Select.Content` takes `dialogClass`.
- `Combobox.Root`, `DatePicker.Root`, `DateRangePicker.Root`, `TimePicker.Root` and `ColorPicker.Root` take `presentation`, `sheetTitle`, `sheetClass`, `dialogClass` and `doneLabel`. A combobox has its search box at the top of the sheet and of the dialog, where `trigger="focus"` acts as `press`. A date range shows its start and end there. A colour picker with a form other than `auto` is a field that opens it.
- New `Autocomplete.Content` opens a searchable list from a button of yours; there `auto` is a sheet on a phone and a popover elsewhere.

Run `add` again for `select`, `combobox`, `autocomplete`, `date-picker`, `date-range-picker`, `time-picker` and `color-picker`: they install the new `picker-panel`.

The sheet and the dialog are fetched on demand: a popover on a desktop loads neither, and a phone or a picker set to one of them fetches it as it mounts. A page with one `Select` loads less than it did.
