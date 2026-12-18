---
'@human-kit/design': patch
---

The Kbd variant `ghost` is now called `filled`, and so is the Dropzone's. Both draw a grey fill at rest with no edge (the Kbd's hover-grey chip, the Dropzone's sunken grey panel), which is what `filled` means in the field family; a `ghost` in the kit has no box at rest and only fills under the pointer. The look does not change. `ghost` still works on both as a deprecated alias with the same classes, marked `@deprecated` and kept for one release: switch `variant="ghost"` to `variant="filled"` on `Kbd.Root` and `Dropzone.Root`. The Command Palette's key hints use `filled`. Run `add kbd dropzone command-palette --overwrite` to bring the updated files into your project.
