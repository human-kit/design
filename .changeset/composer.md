---
'@human-kit/design': minor
---

Composer: a rich-text box for a message or a comment, on `@human-kit/ui/composer`. Bold, italic, strikethrough, inline code, links, bulleted and numbered lists, quotes, code blocks, images and mentions, from the toolbar, the keys or Markdown typed as you go.

- The frame is the field family's: the four looks, the three sizes and the touch density. It grows with its text up to `maxRows`, then scrolls.
- The toolbar is one tab stop with the toggle's look, above the text for a comment or in `Composer.Bar` beside the send button for a chat. It never wraps: past its width it scrolls.
- Every box inside the frame (a button, a code block, an image, a file) sits 4px in, the room a panel leaves around its rows, with the frame's corner less 4px, so its corners run parallel to the frame's. The bar's send button shows it: the same gap to the right edge as to the bottom one, and the toolbar's first icon starts about where the text does.
- Mention chips are the Mention's own token, written by the schema, so the server draws them as the editor does.
- Images upload through `upload` and show as tiles with their progress, a retry and a cross; long names are cut in the middle.
- `Composer.Send` and the key that sends wait while the text is blank, a file is on its way or one has failed, and a line under the files says why. `getSendBlock` is the same rule for a button of your own.
- With `submitOn="enter"`, the Enter of an on-screen keyboard starts a line, since there is no Shift+Enter there. A composer with no send button sets `hasSendButton={false}`.
- A dropped file lands from anywhere in the box. A bare domain given to the link editor is saved with `https://`. `docked` lifts a chat composer above a phone's keyboard. It stands as large as the toolbar's buttons, box and corner, with nothing painted outside its box at rest.
- `Composer.Prose` draws a value read-only, on the server, with no editor.
- A file that it does not take is named under the text.
- New labels for the toolbar, the link editor, the files and the send button.

- `bind:value` takes a plain `$state`.
- The link button works on a whole selection (Ctrl+A): it links the text and leaves images, chips and code as they are.
- The link editor takes the place of its row, the bar or a toolbar on its own: the address with no box of its own, as the composer's frame shows the focus, a check, an unlink button inside a link and a cross, each a toolbar button. Nothing floats over the composer. The text being linked stays painted as a selection, a long address fades where it is cut, and a link button outside a bar and a toolbar opens the editor as a row at the foot. Enter or the check saves, Escape or the cross closes, the focus leaving it closes it too, and the text gets its focus back. A refused address turns red.
- On the server `Composer.Content` is editable already, and the editor keeps what is typed before it mounts: the text becomes the value, undo takes it back, the caret stays at its end. Render the composer on the server to have it; one loaded later on the client cannot keep those keys.

Needs `@human-kit/ui` ^1.22.2.
