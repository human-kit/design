---
'@human-kit/design': patch
---

The sizes of the multi-line fields and of the pin input tell apart on a touch device, where the type is 16px at every size. `Textarea` takes the room above and below its text from the single-line field of its size (32, 40 and 44px a line), and `sm` starts at two lines instead of three, on every device: pass `minRows={3}` to keep them. A pin cell is 32, 40 and 44px tall on touch, where it was 36px at every size. Run `add textarea pin-input` to take the change.
