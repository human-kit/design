---
'@human-kit/design': minor
---

Overlays change form on a phone. `Menu.Content`, `Select.Content`, `Popover.Content` and `Dialog.Content` take `presentation`, `auto` by default: on a phone (a coarse pointer on a screen 40rem wide or 30rem tall at most) a menu opens as an action sheet, with full-width rows, its groups, a Cancel apart and its submenus drilled into with a Back, and a long press on a context trigger opens the same sheet; a select, a popover and a dialog open as a sheet from the bottom of the screen. Every sheet is the kit's drawer, the menu's included, with the menu or the popover in it in place, so a swipe down closes each. A dialog with `role="alertdialog"` stays centred. Elsewhere nothing changes. `presentation="popover"` (`"dialog"` on a dialog) or `"sheet"` forces one. The form is chosen as the overlay opens and kept until it closes.

The select's `sheet` prop is deprecated: `always` is `presentation="sheet"`, and `touch` is the new default. The new `presentation` lib holds the phone query, `isPhone()` and the frame every sheet shares, which the drawer now draws from. The labels gain `cancel` and `back`, and `Drawer.Content` takes `grabBar={false}` for a sheet of cards of its own. The kit now needs `@human-kit/ui` 1.22.0. Run `add menu select popover dialog drawer` to take the change.
