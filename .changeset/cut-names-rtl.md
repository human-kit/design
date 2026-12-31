---
'@human-kit/design': patch
---

A long file name in `Dropzone.Files` and a long `Shimmer` label now follow the direction of their own words. On a right-to-left page, the two halves of a Latin file name do not change places, and a Latin label is cut at its end. `splitMiddle` does not cut a name with right-to-left text in the middle. If its stem ends with a right-to-left letter and its extension starts with a left-to-right letter, the tail is the extension only. If not, the name is cut at its end. Run `add dropzone shimmer` to take the change. If you use `middle-truncate` in your own lists, add `dir="auto"` to the element that has `middleTruncate.visual`.
