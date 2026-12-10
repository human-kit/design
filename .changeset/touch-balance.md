---
'@human-kit/design': patch
---

Touch density now scales each part in proportion, not only its height. On a coarse pointer the type, icons, side room, gaps, corners, panel room, checkboxes, radios and switches grow with the rows and controls: buttons take 15px labels and 20px icons, list rows 16px text and 18px icons, field labels 15px, dialogs a 17px title. Every size is a theme variable (`--row-text`, `--control-text`, `--icon-size`, `--control-px`, `--row-px`, `--panel-pad`, `--control-radius`, `--choice-scale` and more) whose compact value is the desktop one, so nothing changes under a mouse. Line tabs scroll sideways on touch, and the transfer list stacks its two lists on a phone.
