---
'@human-kit/design': patch
---

The thumb of a Switch and the chip of a segmented Tabs or Toggle Group can be dragged, as on iOS. It follows a finger or the mouse from where it was grabbed, gives less past the ends, and goes where it is thrown, on the kit's spring. The value changes once, when it is let go; a tap and the keyboard work as before. The new `thumb-drag` item of the registry (`lib/thumb-drag.ts`) does it.
