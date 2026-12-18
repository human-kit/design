---
'@human-kit/design': minor
---

Number Field takes `layout="split"`: the minus at the start, the number centred and the plus at the end, as a quantity is picked in a cart or an order. Each button is a square as tall as the field, flush with its edge, and its fill sits 2px inside with a concentric corner. It works with every `variant` (`default`, `filled`, `ghost`, `underline`), every `size` and the touch density, and with the disabled, read-only and invalid states. The default, `layout="start"`, is the layout it had: both buttons at the start and the number at the end.

The shared `field-recipe` lib also exports `fieldSize.addonFace`, the corner and the icon of a button inside a field without its size. Run `add number-field` to take the change.
