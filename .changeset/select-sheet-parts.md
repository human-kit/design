---
'@human-kit/design': minor
---

The select's sheet is composable. Among the options of `Select.Content`, `Select.SheetBar` replaces the sheet's bar, with the API of `Drawer.Bar`: `start` and `end` snippets and the title as its children, the field's name when left out. `Select.SheetAction` takes `tone="cancel" | "confirm"`, as `Drawer.Action`, and both close the sheet: `confirm` keeps the choice, `cancel` puts back the value the select had when the sheet opened. Give the root `closeOnSelect={false}` so a choice waits for one of the two. `Select.SheetFooter` adds an optional footer under the list. In a popover the three draw nothing, and with no `Select.SheetBar` the sheet keeps its default bar, the title and Done.

The bar and its actions come from one source for the family: the new `sheet-bar` lib, which `Drawer.Bar` and `Drawer.Action` now draw from, and which the select's sheet reaches through them. The drawer's output is unchanged, and `drawerBarVariants`, `drawerActionVariants` and `DrawerActionTone` are still exported by the drawer.
