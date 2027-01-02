---
'@human-kit/design': patch
---

- An outline `ToggleGroup` is one raised box holding its toggles, and an outline toggle that is on lies flat and grey, with no line round it.
- The chip of a segmented control (`Tabs` and `ToggleGroup`) shrinks while the picked option is pressed, and another option dims.
- A checkbox and a radio give a little under a press.
- `invalid` only changes the colour of a `Checkbox`, `Radio`, `Switch` or `Slider` line: no edge grows or vanishes as the error comes and goes.
- The pages of a `Pagination` are square, and the steps ahead of a `Stepper` and the empty stars of a `Rating` are easier to see.
- A `Rating` dragged with a finger or a mouse magnifies the star under it, as in `@human-kit/ui`, and no longer shrinks a star on a press. The hover preview ends when the pointer leaves the stars.
- On a phone a horizontal `Stepper` shows its marks in one row and names the current step under them, and a vertical one wraps long names.
- Segmented `Tabs` and `ToggleGroup` with more options than fit scroll inside their rail instead of widening the page, with a fade at the ends and the picked one in view; on a phone their options share the width.
- The chip of segmented `Tabs` and `ToggleGroup` no longer goes missing, nor do the arrow keys stop, when `variant` changes on a set already on screen.
