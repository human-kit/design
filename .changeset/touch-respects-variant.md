---
'@human-kit/design': patch
---

A field keeps the look its `variant` asks for on touch too. Since 0.7.0 the touch density painted every field of the family filled (a soft grey with no ring) whatever its `variant`, so on a phone the default white box with an edge could not be had and `variant` changed nothing. Now Input, Textarea, Select's field trigger, Combobox, Search Field, Number Field, Date Picker, Date Range Picker, Time Picker, Pin Input and Color Picker show their own look on touch, `default`, `filled`, `ghost` or `underline`, at the touch sizes and type. The filled look keeps its 1px edge in its own grey on touch, so it still stands as tall as a primary button beside it.

If you liked the filled fields on a phone, set `variant="filled"` on them. Run `add` on the field parts (or on any one of them, which brings the shared `field-recipe` lib) to take the change.
