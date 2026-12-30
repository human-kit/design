---
'@human-kit/design': patch
---

Calendar: the first change to a month with one more week no longer stops halfway. A clip that followed the rounded corners covered the last week while the calendar grew, and Chrome compiled it on first use, which held the screen for 80 to 240ms. The new week now takes its ink once the box has made room for it, with no clip. Run `add calendar` to bring the updated file into your project.
