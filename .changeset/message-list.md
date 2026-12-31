---
'@human-kit/design': minor
---

New `message-list` component: a chat transcript over `@human-kit/ui` MessageList, virtualized and following the latest message. Runs of one author sit together with tightened corners, plain, filled or outlined, or as accent and grey bubbles with pictures. Days are marked with `DateSeparator` and a `StickyDate` that shows while scrolling, `UnreadSeparator` marks the first message not seen, and the jump button counts what arrived while reading above.

Typing dots turn into the message, a sent message rises out of the field, a swipe shows the times, and a message eases in once, never again on scrolling back. The messages blur into the edges they go on past, and `Footer` floats a composer over them.
