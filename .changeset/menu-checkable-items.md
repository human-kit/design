---
'@human-kit/design': minor
---

Menu gets checkable rows, and the parts need `@human-kit/ui` 1.12.0.

- `Menu.CheckboxItem` turns one thing on or off: bind `checked` (or give `defaultChecked`), or listen with `onCheckedChange`. It is `role="menuitemcheckbox"` with `aria-checked`, and stays open on a toggle (`closeOnSelect` turns that back on).
- `Menu.RadioGroup` (bind `value`, or `defaultValue` and `onValueChange`) holds `Menu.RadioItem` rows of one choice (`value`). They are `role="menuitemradio"` with `aria-checked`, and close the menu as the root says, true by default; `closeOnSelect` on the group or the row changes it.
- Both wrap the primitives `@human-kit/ui` 1.12.0 ships, with its `Menu.ItemIndicator`. The check sits on the left, in a column kept on every checkable row, so the texts line up whichever rows are on. A plain `Menu.Item`, `Menu.SubmenuTrigger` or `Menu.GroupLabel` in a panel that holds a checkable row starts its text at the same place, on its own (`menuInset`, a `:has()` rule on the panel).
- Floating panels keep their own caps: the positioning writes the room to the viewport's edge as an inline `max-width`, which lifted them, so a menu grew past 320px and a long tooltip past 256px. The new `floating` lib item takes the smaller of a panel's `--panel-max-width` and the room; Menu, Popover and Tooltip use it. Change a cap with the variable: `class="[--panel-max-width:24rem]"`.
- `init` in a SvelteKit 3 project turns `"#lib/*": "./src/lib/*"` in `package.json` into `["./src/lib/*", "./src/lib/*.js", "./src/lib/*/index.js"]`, so a short import such as `#lib/components/ui/menu` has its types in svelte-check.
