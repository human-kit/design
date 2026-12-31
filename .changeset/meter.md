---
'@human-kit/design': minor
---

New `meter` component: a measurement in a known range, as a bar (`Meter.Root`, with `segments` for steps) or a ring (`Meter.Circle`). With `low`, `high` or `optimum` the fill is green, amber or red by how good the value is, and a screen reader hears the status in words (`meterWarning` and `meterCritical` in the labels). The ring's drawing moved to `progress-ring.svelte`, which `Progress.Circle` now uses.
