---
'@human-kit/design': minor
---

The parts stay compact under a mouse and grow for a finger. Where the primary pointer is coarse (a phone, a tablet; not a touch laptop driven by a mouse), or under `data-density="touch"`, a list row is 44px, a button or a field 40 (36 and 44 for `sm` and `lg`), an accordion row 48 and a calendar day 40, fields set 16px type so iOS does not zoom into them, and checkboxes, radios, switches, slider thumbs and small icon buttons keep their look with a 44px hit area. A labelled checkbox, radio or switch is a 44px row, and a stack of them drops its row gap on touch, so every stack keeps one rhythm. `data-density="compact"` keeps the compact sizes on any device, for the page or a part of it. The desktop look does not change by a pixel.

- The theme holds the heights as variables (`--row-height`, `--control-height-sm`, `--control-height`, `--control-height-lg`, `--section-height`, `--nav-height`, `--day-size`, `--tap-target`) and defines the `touch:` and `hovered:` variants and the `hit-area` utility. Update it with `add theme --overwrite`; a part added to a project with an older theme keeps its compact size.
- A new lib, `density`, holds the height classes every part reads and `densityHeight()`, which reads a height for a virtualized list once the page has mounted.
- Hover fills wait for `(hover: hover)`, so a tap never leaves a row grey. The drawer and the toasts clear the safe area, and the floating panels and the command palette size themselves in `dvh`.
