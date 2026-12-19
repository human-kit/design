---
'@human-kit/design': patch
---

Motion audit: a calendar eases its height when the month has a different number of weeks, instead of snapping, and a second month step during the fade carries on from where the days are. Folding the Sidebar fades its names and moves its button and rows with the width. A Morph box eases straight to its new size when a part grows beside text that changes, and words wider than a growing box are cut at its content edge. A Select drawn as a sheet keeps its title while it closes. A Tree's branches open at once with reduced motion and close without a step at the end. Accordion, Collapsible and Tree open on the same 200ms clock. Overlays (Dialog, Popover, Select, Combobox, Menu, Command Palette, the pickers, Tooltip) enter and exit on transitions from a shared `overlay-motion` lib, so one closed while it opens leaves from where it is. `Table.Row` takes `fold`: rows that come and go under another ease the table open and shut.
