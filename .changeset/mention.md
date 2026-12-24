---
'@human-kit/design': minor
---

Add `mention`, the styled parts of the new `Mention` primitive of `@human-kit/ui`. The components now require `@human-kit/ui` ^1.22.2.

`Mention` (`Root`, `Input`, `Textarea`, `Popup`, `List`, `Item`, `Empty`, `Loading`) suggests people, tags or commands after a trigger character, any of `@`, `#`, `/`, `:` or `$`, several in one field, and keeps each pick as a token in the text. The value is plain text with each token in the markup `@[label](id)`; `serializeMentions` and `parseMentions` come from the same module.

`Mention.Input` and `Mention.Textarea` take the field family's four looks and three sizes, and grow on touch as every field does. The textarea grows with its text from three lines to twelve, as `Textarea` does. A token is drawn as a chip on a layer behind the field's text, on the exact characters, through wrapping and scrolling, cut to its own line so two lines of chips never touch: the primary tint by default, or a `tone` per trigger. The first Backspace next to a token selects it whole, drawn as a picked chip, and the next deletes it.

The suggestions are the menu's panel and rows, anchored at the trigger character, with an avatar or an icon, a label and a quieter description, and an empty and a loading line. On a phone the panel is placed against the part of the screen the keyboard leaves, and flips above the caret when the room under the line is behind the keyboard.

While it is open the panel keeps its side of the caret as the rows narrow and widen, a search that has rows keeps them in place, dimmed, while it runs, and the rows stay in the panel as it fades out. A pick at the end of a long line scrolls the field to it.
