---
'@human-kit/design': patch
---

The press no longer holds while an overlay is open. The primitive keeps `data-pressed` on a Menu, Popover or Select trigger for as long as its overlay is open, and the `press` utility read it as a press, so a button-look trigger stayed shrunk at 0.97 until its menu, popover or sheet closed. The scale now skips `aria-expanded="true"`, `data-state="open"` and `data-open`: the trigger keeps its pressed fill at its full size. A full-width button (`w-full`, `block`, or a stacked button of a dialog's or drawer's footer) no longer shrinks either: it sinks its fill and shadow and keeps its edges lined up with the fields around it (`sm:[--press-full:initial]` gives one full width on a phone only its press back). Triggers drawn as fields (Select, Combobox, the date and time pickers, the inline Select) do not press, now under test. Run `add theme` to bring the updated utility into your theme file.
