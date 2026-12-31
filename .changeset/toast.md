---
'@human-kit/design': minor
---

On a phone, toasts now stand at the top of the screen: they enter and stack downward and are swiped away upward, so they no longer cover the buttons at the foot of a sheet. Elsewhere they stay at the bottom. `Toast.Provider` takes `position="bottom"` or `position="top"` to force one edge.

**Migration:** to keep toasts at the bottom on phones too, pass `position="bottom"`. Update `theme.css` together with Toast.

The stack also stands above every open dialog and drawer, instead of under their scrim.
