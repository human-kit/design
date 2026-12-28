---
'@human-kit/design': minor
---

New options for panels.

- `Drawer.Content` takes `curtain={false}`, for a panel that shares the screen with the page. Use it
  with `modal={false}` and `shouldCloseOnInteractOutside={false}` on the root.
- `Dialog.Content` and `Popover.Content` take `sheetFocus`: what takes the focus when they show as a
  sheet, so a phone's keyboard does not come up over one opened to be read.
