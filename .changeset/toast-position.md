---
'@human-kit/design': patch
---

On a phone, toasts now stand at the top of the screen: they enter and stack downward and are swiped away upward, so they no longer cover the buttons at the foot of a sheet. Elsewhere they stay at the bottom. `Toast.Provider` takes `position="bottom"` or `position="top"` to force one edge.

**Migration:** to keep toasts at the bottom on phones too, pass `position="bottom"`. Update `theme.css` together with Toast.
