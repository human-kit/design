---
'@human-kit/design': minor
---

Menu gets checkable rows.

- `Menu.CheckboxItem` turns one thing on or off: bind `checked`, or listen with `onCheckedChange`. It is `role="menuitemcheckbox"` with `aria-checked`, and stays open on a toggle (`closeOnSelect` turns that back on).
- `Menu.RadioGroup` (bind `value`, or `onValueChange`) holds `Menu.RadioItem` rows of one choice (`value`). They are `role="menuitemradio"` with `aria-checked`, and close the menu as the root says, true by default; `closeOnSelect` on the group or the row changes it.
- The check sits on the left, in a column kept on every checkable row, so the texts line up whichever rows are on. A plain `Menu.Item`, `Menu.SubmenuTrigger` or `Menu.GroupLabel` in a panel that holds a checkable row starts its text at the same place, on its own (`menuInset`, a `:has()` rule on the panel). Enter, Space and the typeahead work as on any row.
- `Menu.Content` holds at 320px again: the positioning's inline `max-width` lifted the cap, and a long row stretched the panel instead of ending in an ellipsis.
