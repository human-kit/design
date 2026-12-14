---
'@human-kit/design': minor
---

The touch density reads as a phone's own controls. A row inside a panel is 36px and what spans the screen on its own is 40: a field, a default button, a row of a settings list. The type is a phone's: 16px in a row and a field, 15 at weight 550 on a button, a 14 medium label in a grey under the ink, 13 for the quiet words and 17 semibold on a title, with a slightly tighter tracking. In light, the greys stand a step further apart and the primary is a step deeper, on touch only. The corners stay as they were, and nest: `--row-radius` is now derived, `calc(var(--panel-radius) - var(--panel-pad))`.

On touch there are fewer boxes: a field takes the filled look whatever its variant, the footer of a dialog and a drawer drops its grey ledge and sets its buttons side by side, half and half, and a filled button stands as tall as a primary one beside it. A labelled Checkbox, Radio or Switch with a description keeps its control on the first line of the label.

New: `SettingsList` (`Root`, `Section`, `Row`, `Value`), a grouped list of settings in four looks, `outline`, `separated`, `filled` and `ghost`. `Drawer.Bar` and `Drawer.Action` give a sheet a phone's top bar, Cancel, title and Save, instead of a footer. `Select.Content` takes `sheet="touch"` to open its options in a sheet from the bottom on a touch device, and `Select.Trigger` takes `look="inline"` for the end of a settings row.

Nested corners that did not run parallel now do, in both densities: the close button of a dialog and a side drawer sits a panel's room in, a calendar's days, the color picker's swatch, a kanban card's grip and menu of moves take their corner from what holds them, a ghost sortable list takes a panel's corner, and the count chips of Kanban and Transfer List are pills.

`Select.Trigger` takes `native="touch" | "always"` to open the device's own picker, a real `<select>` drawn as the trigger, with the value, the name, the form and `disabled` kept by the root. Menus have no native counterpart on the web and keep the kit's list. `Select.Content` takes `sheetClass` for the sheet: `class` stays the popover's, so a popover width no longer squeezes the sheet, and the sheet's title falls back to what the root's `aria-labelledby` points at.
