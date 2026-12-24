---
'@human-kit/design': minor
---

A dialog with `role="alertdialog"` no longer closes on a press outside it: a confirmation waits for one of its answers, and Escape still closes it. To keep the old behaviour, pass `shouldCloseOnInteractOutside` to its `Dialog.Content`. Run `add dialog` to take the change.
