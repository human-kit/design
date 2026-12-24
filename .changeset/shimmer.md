---
'@human-kit/design': minor
---

Add Shimmer, the status of an agent at work ("Thinking", "Searching…"), on `@human-kit/ui/shimmer` (1.20.0). `Shimmer.Root`, `Shimmer.Text`, `Shimmer.Status`, `Shimmer.Elapsed` and `Shimmer.Indicator`: a band of the full ink sweeps across the muted words while the work runs. The stop is one calm, interruptible crossfade of about 300ms: the band, the dot and the words fade out where they are, then the finished line fades in ("Thought for 12s"), turning to the full ink. The two labels never show at once and nothing slides, since the line takes its new layout while none of it is drawn. The sweep is a copy of the words in `::after` with an empty alternative, so a screen reader reads them once. With reduced motion there is no sweep, and the crossfade is quicker. `Shimmer.Status` brings each new label in through the Morph, `Shimmer.Elapsed` counts in tabular figures, and `Shimmer.Indicator` is a breathing dot by default or the turning circle. A label longer than its line ends in an ellipsis. Sizes `sm`, `default` and `lg` follow the type roles, and grow on touch.

The theme gains `--animate-shimmer-sweep` and `--animate-shimmer-pulse`, and `add shimmer` brings the theme along (an edited theme is kept, with a warning: copy the two keyframes into it). `@human-kit/ui` goes to `^1.20.0`.
