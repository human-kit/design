---
'@human-kit/design': patch
---

A selected day under the mouse keeps its primary fill. The hover grey of the day cell outranked the selected fill in the stylesheet, so in light mode a chosen day turned into its white number on a pale grey, with only the fill's indigo edge left around it, and read as an empty cell. The hover and press grey now only fall on a day that is free and not taken, and the selected fill deepens to `--primary-hover` under the pointer as it was meant to. A selected day and a day inside a range now show the focus halo when reached from the keyboard, and a day of the month around it uses the muted text grey, which keeps 4.5:1 on the surface and under the hover grey. The fix lives in the shared day recipe, so the Calendar, the Range Calendar and the Date Picker and Date Range Picker popovers all get it. Run `add calendar --overwrite` to bring the updated file into your project.
