---
'@human-kit/design': patch
---

A long file name in `Dropzone.Files` and a long `Shimmer` label now follow the direction of their own words. On a right-to-left page, the two halves of a Latin file name do not change places, and a Latin label is cut at its end. `splitMiddle` does not cut inside a Hebrew or Arabic word, or inside a run that reads against the direction of the name. In a name with right-to-left text, a pair of brackets and a number with its sign stay in one half, and a name whose extension belongs to such a run is not split: it is cut at its end. Run `add dropzone shimmer` to take the change. If you use `middle-truncate` in your own lists, add `dir="auto"` to the element that has `middleTruncate.visual`.
