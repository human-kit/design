# @human-kit/design

## 0.11.0

### Minor Changes

- [#73](https://github.com/human-kit/design/pull/73) [`79817ca`](https://github.com/human-kit/design/commit/79817ca2147ef895713c59bda774ba4ce37bc54c) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New `carousel` component over `@human-kit/ui` Carousel: scrolling slides with round arrows over them, dots that stretch with the progress and fill with the autoplay's time, thumbnails with a ring that follows the finger, an edge fade or `edgeFade` blur, a vertical axis, a fade and the `depth` and `parallax` effects. A mouse gets rubber ends, and autoplay holds while the slides are held.

  It adds the `carousel-time` animation to the theme.

- [#73](https://github.com/human-kit/design/pull/73) [`543debb`](https://github.com/human-kit/design/commit/543debbd634c5a595b488ff074cdb6dd9ea21eaa) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Combobox: with `selectionMode="multiple"` the chosen values show as removable chips, the ones of Tags Input. Before, the box said nothing about them. The `tag` snippet draws your own. It needs the new `selectedValues` label.

- [#73](https://github.com/human-kit/design/pull/73) [`5d89373`](https://github.com/human-kit/design/commit/5d89373b9d8b450cf69a5d5c59f6da14d7fe1448) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Composer: a rich-text box for a message or a comment, on `@human-kit/ui/composer`. Bold, italic, strikethrough, inline code, links, bulleted and numbered lists, quotes, code blocks, images and mentions, from the toolbar, the keys or Markdown typed as you go.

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

- [#73](https://github.com/human-kit/design/pull/73) [`f1d80ee`](https://github.com/human-kit/design/commit/f1d80eed3dd7fcc4ff95933cec3f6b2714fbb1ac) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - In the dark theme a control has one even line around a thin fill. Light does not change.

  - Outline buttons, selects, fields, toggles, badges and keys lose the light along the top and the fall, so a button and a select beside it are drawn alike.
  - An empty Checkbox or Radio has a clearer ring, and so do the markers of the Stepper and the Timeline.
  - Cards and panels have a softer edge, and a glass pane has one line in place of two. Placeholders are a step lighter.

  New tokens: `--control`, `--control-hover`, `--control-pressed`, `--control-edge`, `--control-edge-strong`, `--control-fall`, `--control-fall-strong`, `--mark-edge`, `--mark-edge-strong` and `--glass-edge`. `--highlight` and `--highlight-strong` are gone.

  Update `theme.css` together with the components.

- [#73](https://github.com/human-kit/design/pull/73) [`ec216dc`](https://github.com/human-kit/design/commit/ec216dc62bb4c26e451ca509dbeeba2cdeec9f2d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Date Picker, Date Range Picker and Time Picker:

  - The panel now opens from the start edge of the field, 4px below it, as a select's does, instead of from its end. To keep the old place, pass `placement="bottom-end"` and drop `anchorRef` on the `Popover` in your copy.
  - On a touch device the Date Picker's popover scrolls when the month is taller than the room, as under a large text size.
  - On touch screens narrower than 360px, or with a large text size, the Date Range Picker puts its end date on a second line, so its button stays on screen.

  Run `add date-picker date-range-picker time-picker` to take the change.

- [#73](https://github.com/human-kit/design/pull/73) [`26b90d9`](https://github.com/human-kit/design/commit/26b90d924ef56cf9f60df24b2125c6e66c2e2ed1) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Glass (`data-material="glass"`) is now a system sheet: a wide blur and vivid colour, so words behind never show through. Every surface in sight is glass, one over another too: a list in a dialog, a desktop submenu, each toast of an open stack. Buttons and fields on a pane take part of its fill, and its quiet words are stronger.

  To keep the old blur and fill, add this after the theme:

  ```css
  :root {
  	--glass-tint: initial;
  	--glass-opacity: 68%;
  	--glass-filter: blur(8px) saturate(200%);
  	--glass-rim: oklch(1 0 0 / 0.7);
  }
  .dark {
  	--glass-opacity: 78%;
  	--glass-filter: blur(8px) saturate(160%);
  	--glass-rim: oklch(1 0 0 / 0.1);
  }
  ```

  New tokens: `--glass-tint`, `--glass-ink-danger`, `--glass-ink-primary` and `--glass-control`, `-hover` and `-pressed`. Update `theme.css` together with Toast and Tooltip.

- [#73](https://github.com/human-kit/design/pull/73) [`cd1f942`](https://github.com/human-kit/design/commit/cd1f94228577ca47e5c835c1a7554030ff857adb) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - `link` is now built on `@human-kit/ui` Link. New: `current` (full ink and line, with `aria-current`), `disabled` (no address, quiet words) and a bindable `element`; `children` receives the live state. `external`, `externalLabel`, `aria-current` and `rel="noopener noreferrer"` work as before.

- [#73](https://github.com/human-kit/design/pull/73) [`4ad89a2`](https://github.com/human-kit/design/commit/4ad89a2a6a1b469661295f2398fd805ff41f1092) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Add `mention`, the styled parts of the new `Mention` primitive of `@human-kit/ui`.

  `Mention` (`Root`, `Input`, `Textarea`, `Popup`, `List`, `Item`, `Empty`, `Loading`) suggests people, tags or commands after a trigger character, any of `@`, `#`, `/`, `:` or `$`, several in one field, and keeps each pick as a token in the text. The value is plain text with each token in the markup `@[label](id)`; `serializeMentions` and `parseMentions` come from the same module.

  `Mention.Input` and `Mention.Textarea` take the field family's four looks and three sizes, and grow on touch as every field does. The textarea grows with its text from three lines to twelve, as `Textarea` does. A token is drawn as a chip on a layer behind the field's text, on the exact characters, through wrapping and scrolling, cut to its own line so two lines of chips never touch: the primary tint by default, or a `tone` per trigger. The first Backspace next to a token selects it whole, drawn as a picked chip, and the next deletes it.

  The suggestions are the menu's panel and rows, anchored at the trigger character, with an avatar or an icon, a label and a quieter description, and an empty and a loading line. On a phone the panel is placed against the part of the screen the keyboard leaves, and flips above the caret when the room under the line is behind the keyboard.

  While it is open the panel keeps its side of the caret as the rows narrow and widen, a search that has rows keeps them in place, dimmed, while it runs, and the rows stay in the panel as it fades out. A pick at the end of a long line scrolls the field to it.

- [#73](https://github.com/human-kit/design/pull/73) [`a5fce1a`](https://github.com/human-kit/design/commit/a5fce1adfd96345c08bbc2878909fa8f194558bb) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New `menubar` component: a row of menus over `@human-kit/ui` Menubar, with the rows and the panel of `menu`, in the `ghost`, `outline` and `filled` looks. A move between open menus swaps the panels without motion. `menu` keeps the classes of its panel in `menu-panel.ts`, shared with it.

- [#73](https://github.com/human-kit/design/pull/73) [`f28e75c`](https://github.com/human-kit/design/commit/f28e75c01f3897c5017eea3ed9b40b1761c140f1) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New `message-list` component: a chat transcript over `@human-kit/ui` MessageList, virtualized and following the latest message. Runs of one author sit together with tightened corners, plain, filled or outlined, or as accent and grey bubbles with pictures. Days are marked with `DateSeparator` and a `StickyDate` that shows while scrolling, `UnreadSeparator` marks the first message not seen, and the jump button counts what arrived while reading above.

  Typing dots turn into the message, a sent message rises out of the field, a swipe shows the times, and a message eases in once, never again on scrolling back. The messages blur into the edges they go on past, and `Footer` floats a composer over them.

- [#73](https://github.com/human-kit/design/pull/73) [`289a9ee`](https://github.com/human-kit/design/commit/289a9eec748db5585c83aa2db62d7ab4e66a59cf) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New `meter` component: a measurement in a known range, as a bar (`Meter.Root`, with `segments` for steps) or a ring (`Meter.Circle`). With `low`, `high` or `optimum` the fill is green, amber or red by how good the value is, and a screen reader hears the status in words (`meterWarning` and `meterCritical` in the labels). The ring's drawing moved to `progress-ring.svelte`, which `Progress.Circle` now uses.

- [#73](https://github.com/human-kit/design/pull/73) [`875f74b`](https://github.com/human-kit/design/commit/875f74bab1d796d2d1fc0b09b1835a21b50cda65) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Motion kit: the `motion` lib (interruptible springs, rubber band, throw projection, siblings that make room, travelling pill) and the `--ease-spring-*` tokens. Segmented pills travel on a spring.

- [#73](https://github.com/human-kit/design/pull/73) [`b7fdec9`](https://github.com/human-kit/design/commit/b7fdec95261e28071012b3543340691116732424) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Navigation Menu: the links of a site, with panels that slide from one name to the next, in the `ghost`, `outline` and `filled` looks.

  Needs the `NavigationMenu` of `@human-kit/ui`, and the theme's new rule that shows a panel when there is no JavaScript.

- [#73](https://github.com/human-kit/design/pull/73) [`9a1d963`](https://github.com/human-kit/design/commit/9a1d963db3df20a149547954c725d3e1a95da8cc) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New options for panels.

  - `Drawer.Content` takes `curtain={false}`, for a panel that shares the screen with the page. Use it
    with `modal={false}` and `shouldCloseOnInteractOutside={false}` on the root.
  - `Dialog.Content` and `Popover.Content` take `sheetFocus`: what takes the focus when they show as a
    sheet, so a phone's keyboard does not come up over one opened to be read.

- [#73](https://github.com/human-kit/design/pull/73) [`0584175`](https://github.com/human-kit/design/commit/0584175571294e8ff0af444f36ab70008210bbff) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New `preview-card` component: a card about where a link leads, on hover or keyboard focus, over `@human-kit/ui` PreviewCard. One card can serve several links and slides between them. `popover` keeps the classes of its panel in `popover-panel.ts`, shared with it.

- [#73](https://github.com/human-kit/design/pull/73) [`1d6e928`](https://github.com/human-kit/design/commit/1d6e9281022efb82e411b7fa34a3e17b56169ae9) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Add Reasoning, the expandable thinking of an agent, on `@human-kit/ui/reasoning`. The status line is the styled Shimmer with a chevron that turns: "Thinking", or the running step's label, while it streams, and "Thought for 12s" once it ends, crossing to each new one as the Shimmer's stop does. It opens on the reasoning in the muted ink a type step smaller, tied to the line by a rail that runs through a timeline of the steps. Each step has a mark for its kind (thinking, search, tool, read, code, or a dot), a pending hollow dot, a spinner and a sweep while it runs, a check when done, its time in tabular figures, on an error the danger ink and a second line, "Failed after 4s" with a Retry (the new `stepFailed`, `stepFailedAfter` and `retry` labels), and a detail that opens with the Collapsible's motion. A tool's input and output are closed code frames with a copy button, and the sources are a row of site chips that opens on their list. The content sticks to the end while it streams, stops when the reader scrolls up, and offers "Jump to latest" while there is a run to catch up with. It comes in `ghost`, `outline` and `filled`, in `sm`, `default` and `lg`, grows on touch, and drops its motion for reduced motion. `add reasoning` brings the Shimmer and the theme along.

- [#73](https://github.com/human-kit/design/pull/73) [`90690cd`](https://github.com/human-kit/design/commit/90690cd4e2b8098f9d395332196052e07983e9d9) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - `scroll-area` is now built on `@human-kit/ui` ScrollArea: a thin thumb drawn over the content in place of the native bar, the same in every browser, with `visibility` and a `ScrollArea.Scrollbar` for other scrollers. Without script the native bar stays.

  The area is now a box, a scroller and the content in it. `class` keeps working: padding and layout classes go to the content, `scroll-*`, `snap-*` and `overscroll-*` to the scroller, the rest to the box. `data-more-start` and `data-more-end` stay on the scroller.

  Breaking: the children are inside one more element, so a selector or code that reached them as direct children of the scroller no longer does (`*:` and `[&>…]` classes are sent to the content). A display class that toggles the area (`hidden md:flex`) needs `md:flex` on a wrapper.

  Scrolling no longer restyles everything inside the area on each frame.

- [#73](https://github.com/human-kit/design/pull/73) [`ec216dc`](https://github.com/human-kit/design/commit/ec216dc62bb4c26e451ca509dbeeba2cdeec9f2d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Scroll Edge:

  - `variant="fade"` washes the content away with no blur. `blur` stays the default.
  - `show="always"` draws the effect where nothing scrolls, as over a canvas, and `more` is for an edge that stands over a scroller. `--scroll-edge-wash` thins the wash.
  - An edge with nothing on it reaches `2.5rem` instead of `4rem`, so it hides fewer rows. Pass `size="4rem"` for the old reach.
  - With the squircle corners the blur no longer ends in a hard line or goes missing, nor on Android phones where Chrome ignored its masks. On touch it takes three panes instead of six.

  Update `theme.css` together with the component.

- [#73](https://github.com/human-kit/design/pull/73) [`07e86fb`](https://github.com/human-kit/design/commit/07e86fbf7589626bf5b063814ec8833256e78b02) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The phone's menu action sheet pushes its submenus, as a phone's navigation does, and glass stays
  glass while anything moves.

  - Menu: a submenu is a page on the sheet. It slides in from the trailing edge (mirrored in a
    right-to-left page), its rows fading in while the ones under it fade out, and its bar crossfades
    in place. The page is there in 150ms, the sheet's height follows from its top edge in 250ms, and
    the Cancel stays put. Only `translate` and `opacity` move, the height is laid out once, and Back
    mid-way turns round from where it is. With reduced motion, a short fade. Rows light as the finger
    lands.
  - A submenu has no card or surface of its own now: the sheet's one surface shows behind every page.
    Styles that targeted a submenu's `[data-menu-surface]` or its `[data-under]` fade no longer match.
  - Glass (`data-material="glass"`): sheets keep their material from the first frame to the last,
    as they open, are dragged and close, instead of turning nearly solid while they move.

  Update `theme.css` together with the menu and the drawer.

  - Menu: a choice made two or more submenus deep closes the whole menu, not just the two nearest.

- [#73](https://github.com/human-kit/design/pull/73) [`8826778`](https://github.com/human-kit/design/commit/8826778396694848c15df62187d7bb5526a5dbb5) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Tags Input: a field that makes removable tags from what the user types or pastes, in the four field looks and three sizes. It comes with `chip-recipe`, `chip-field` and `chip-motion`, the look, the box and the motion of removable chips.

  Needs the `TagsInput` of `@human-kit/ui`, and two new entries in the theme and the labels: the `chip-bump` animation, `removeTag` and `clearTags`.

- [#73](https://github.com/human-kit/design/pull/73) [`ec216dc`](https://github.com/human-kit/design/commit/ec216dc62bb4c26e451ca509dbeeba2cdeec9f2d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - On a phone, toasts now stand at the top of the screen: they enter and stack downward and are swiped away upward, so they no longer cover the buttons at the foot of a sheet. Elsewhere they stay at the bottom. `Toast.Provider` takes `position="bottom"` or `position="top"` to force one edge.

  **Migration:** to keep toasts at the bottom on phones too, pass `position="bottom"`. Update `theme.css` together with Toast.

  The stack also stands above every open dialog and drawer, instead of under their scrim.

- [#73](https://github.com/human-kit/design/pull/73) [`980f9ba`](https://github.com/human-kit/design/commit/980f9ba6e63b14e7b975efccd819b853b18a6adf) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - New `toolbar` component: a set of controls behind one stop of `Tab`, over `@human-kit/ui` Toolbar. Buttons, toggle groups, links and fields go in as they are, with `Toolbar.Group` and `Toolbar.Separator`, plain, `outline` or `filled`.

  A field no longer answers the pointer while it is disabled: no hover edge or fill on its box, its clear button or its steppers.

- [#73](https://github.com/human-kit/design/pull/73) [`ec216dc`](https://github.com/human-kit/design/commit/ec216dc62bb4c26e451ca509dbeeba2cdeec9f2d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - **Upgrading.** The components now need `@human-kit/ui` ^1.23.1 and Svelte 5.31.0 or later, and many of them need the new theme. `add` warns when the project's Svelte or `@human-kit/ui` is older: update both with your package manager, for example `pnpm add @human-kit/ui@^1.23.1 svelte@^5.31.0`. Update `theme.css` together with the components (`add theme`; if you edited yours, `add` keeps it, so copy the changes over).

  Behaviour that comes with `@human-kit/ui` 1.23:

  - `Enter` no longer checks a Checkbox: only `Space` does, as a native checkbox. A shortcut or a test that pressed `Enter` on one presses `Space`.
  - A typed date that does not exist stays written and invalid, with no value.
  - Android's Back button closes the open dialog, drawer, popover or menu.

### Patch Changes

- [#73](https://github.com/human-kit/design/pull/73) [`ec216dc`](https://github.com/human-kit/design/commit/ec216dc62bb4c26e451ca509dbeeba2cdeec9f2d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Calendar:

  - The first change to a month with one more week no longer stops halfway. A clip over the last week made Chrome hold the screen for 80 to 240ms; the new week now takes its ink once the box has made room for it.
  - Under a large text size the days shrink so the seven columns always fit the screen.

  Run `add calendar` to take the change.

- [#73](https://github.com/human-kit/design/pull/73) [`adebd77`](https://github.com/human-kit/design/commit/adebd774bd904506be7550c317fd9197068429ae) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - On touch devices the Color Picker's hex field stays inside the card, and under a large text size the picker is no wider than the screen.

- [#73](https://github.com/human-kit/design/pull/73) [`09a42c5`](https://github.com/human-kit/design/commit/09a42c5483601ed0ad03ef08f597e9bfcf044138) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A key that belongs to an input method composition, as for Japanese or Chinese text, no longer acts on a component: `Escape` does not close the Command Palette or clear a search of the Transfer List, and `Ctrl+K` does not open the palette. Run `add command-palette transfer-list` to take the change.

- [#73](https://github.com/human-kit/design/pull/73) [`0bd5409`](https://github.com/human-kit/design/commit/0bd5409471d563ae971b1e3a46ddc39ecf11057d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A long file name in `Dropzone.Files` and a long `Shimmer` label now follow the direction of their own words. On a right-to-left page, the two halves of a Latin file name do not change places, and a Latin label is cut at its end. `splitMiddle` does not cut a name with right-to-left text in the middle. If its stem ends with a right-to-left letter and its extension starts with a left-to-right letter, the tail is the extension only. If not, the name is cut at its end. Run `add dropzone shimmer` to take the change. If you use `middle-truncate` in your own lists, add `dir="auto"` to the element that has `middleTruncate.visual`.

- [#73](https://github.com/human-kit/design/pull/73) [`554d1a1`](https://github.com/human-kit/design/commit/554d1a10ae9de83b6b60d91872a1781133cae0cc) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Sortable and Kanban: the settle of a dropped item starts from the `dropRect` that `onDragEnd` now gives, instead of looking the copy under the pointer up in the page, so the overlays no longer carry `data-drag-overlay`. The settle moves and tilts the item in its `transform` only, which the drag now leaves out when it measures: an item picked up again mid-settle is no longer stopped at the press, it keeps moving until the copy appears where it was drawn, and the copy takes its tilt and shadow over on the same spring. Table passes `defaultSortDescriptor` to the primitive again, now that it keeps a starting sort.

  Three faults of the drag are gone with it. The copy under the pointer keeps the inline styles of what it holds, so a card with a checkbox no longer shows a second box. A settling row or column takes a ground of its own, so it no longer reads through what it passes over. The row's fades out as it arrives. An item let go outside the board, or outside whatever scrolls around it, settles in full view instead of vanishing and sliding in from the edge. A row or card that still settles when the next drag opens slides out of its way instead of jumping there.

  In a horizontal Sortable that wraps, the items make room across lines and the list grows by a line when the dragged item needs one.

  The button of the menu of moves shows on the copy and all the way down, instead of appearing once the item has landed, and the copy reads right to left where its root does.

  Run `add kanban`, `add sortable` and `add table` to bring the updated files into your project.

- [#73](https://github.com/human-kit/design/pull/73) [`557bbd3`](https://github.com/human-kit/design/commit/557bbd338a05760e29fc38d4740e2701ed83b746) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Drawer: on the left or the top, a panel resting on a snap point shows the start of what it holds.
  Its title and first words were past the edge of the screen.

- [#73](https://github.com/human-kit/design/pull/73) [`ff12952`](https://github.com/human-kit/design/commit/ff12952fd04a33eb566dc5e620d684788bff1b44) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The sizes of the multi-line fields and of the pin input tell apart on a touch device, where the type is 16px at every size. `Textarea` takes the room above and below its text from the single-line field of its size (32, 40 and 44px a line), and `sm` starts at two lines instead of three, on every device: pass `minRows={3}` to keep them. A pin cell is 32, 40 and 44px tall on touch, where it was 36px at every size. Run `add textarea pin-input` to take the change.

- [#73](https://github.com/human-kit/design/pull/73) [`f8296bc`](https://github.com/human-kit/design/commit/f8296bc6777721db69422d2bc0d49c9e5ba22e6b) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Corners under the `data-shape="pill"` and `data-corners="squircle"` flags.

  - With both, the Table's card takes the squircle again in place of a very large round corner, and Kanban's cards and empty column take it too: a box of several lines is no pill. The theme has a `--box-radius` for them.
  - Under pill, the Command Palette's rows, the Toaster's close button, the ghost Accordion and Collapsible rows, the Rating's stars, the Breadcrumbs' button, a line tab and a Dropzone's file row are round as the rest of the kit.
  - On touch, the Command Palette's rows, the toast's close button and the ghost Accordion and Collapsible rows take a 9px corner, as other rows and controls there, in place of 8px.
  - A project's own class counts as a control or a row only when it reads `--control-radius`, `--row-radius` or `--pill-radius` as a radius, not when it copies one into another variable.

  Update `theme.css` together with Kanban.

- [#73](https://github.com/human-kit/design/pull/73) [`adebd77`](https://github.com/human-kit/design/commit/adebd774bd904506be7550c317fd9197068429ae) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A Dialog's or Drawer's footer buttons stack on touch devices when their labels do not fit side by side.

- [#73](https://github.com/human-kit/design/pull/73) [`7a92fee`](https://github.com/human-kit/design/commit/7a92fee8396cbed0d012feec62d254bb2391de72) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Under forced colours (Windows contrast themes) what is on, selected or current is filled with the system highlight, the focus has its own ring, and rows lose the box around them. Update `theme.css` together with the Slider, Progress, Stepper, Rating and Color Picker.

- [#73](https://github.com/human-kit/design/pull/73) [`21bbdb4`](https://github.com/human-kit/design/commit/21bbdb47f499e5508dfada96a92140a9bec5032b) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Overlays move more smoothly on a phone.

  - Menu action sheet: a searchable submenu takes the keyboard once it has arrived, and it is as wide
    as the sheet.
  - Bottom sheets: they slide with the on-screen keyboard, whether it covers the page or resizes it, instead of jumping.
  - Popovers: a trigger takes its size back at once when it opens, so the panel is placed once and
    does not shift as it appears.
  - Drawer and sheets: the curtain takes no press while it fades out.
  - Drawer and sheets: the panel and its curtain are layers from the start, and the strip the library
    adds past the edge, which the corners hid, is no longer painted.
  - Drawer and sheets: a drag restyles the panel alone, not everything it holds. The drag variables
    (`--drawer-swipe-movement-x`/`-y`, `--drawer-swipe-progress`, `--drawer-swipe-strength`,
    `--drawer-overdrag`, `--drawer-snap-point-offset`, `--snap-x`/`-y`) are no longer inherited: if a
    child of the panel reads one, give it `inherit` on each element down to it. Update `theme.css`.
  - Drawer: on touch a panel from the left or the right travels its whole width, solid, in the time of a bottom
    sheet, instead of 28px and a fade.
  - Timeline: its CSS no longer makes the browser restyle the whole page each time an overlay opens or closes.

  Update `theme.css` together with the menu: `glass-behind` now sets only the inks, and the card's surface is a `glass` element of its own.

  - Drawer and sheets: a panel let go half way out leaves through the half that is left, in the time of the exit. It
    aimed a whole panel past the finger, so what was in view was gone in two frames.

- [#73](https://github.com/human-kit/design/pull/73) [`bdd0da9`](https://github.com/human-kit/design/commit/bdd0da985d372ff0f6d5c6163e024df118a764f9) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Opening or closing an overlay, and anything else that restyles a whole page, costs the browser less: the kit no longer has a long list of CSS rules that the browser tries on every element. Nothing looks or behaves differently.

  **Update `theme.css` together with the components** (Accordion, Dialog and Drawer footers, Tabs, Toggle Group, Toaster, Kanban, Sortable). The line between the Accordion's rows now comes from the theme, so a new Accordion with an old `theme.css` has no lines.

  - Global rules in `theme.css` are written so the browser can skip them.
  - The Accordion draws its rows' lines from `theme.css`, in place of `divide-y divide-line` on its root. `divide-*` utilities on the root still override it.
  - A dialog's or drawer's footer styles its buttons with no specificity, so a class of your own on a button now always wins.

- [#73](https://github.com/human-kit/design/pull/73) [`e90f67f`](https://github.com/human-kit/design/commit/e90f67fe6c205ea190f2f22975d43e07250206bb) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Right to left: the Switch's thumb stays on its rail, and the Toggle Group's corners, the Badge's and Button's insets, the Select's text, the Dialog's and Drawer's close button, the Link's arrow and the Overflow Row's fade follow the direction.

  In a Menu, a shortcut keeps its room on the side of the label, and the submenu and Back chevrons point the right way and keep their space.

- [#73](https://github.com/human-kit/design/pull/73) [`fc76750`](https://github.com/human-kit/design/commit/fc767504712d86ca5eb0eeb95372953c081e8c02) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A long value in a `SettingsList.Row`, as an inline select's, is cut short with an ellipsis instead of running over the row's label. Run `add settings-list` to take the change.

- [#73](https://github.com/human-kit/design/pull/73) [`0f0136b`](https://github.com/human-kit/design/commit/0f0136b745de61187ba4dbdb7c340b670060d2e7) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A project's own colours in `:root` and `.dark` now hold on every device. On a touch device the light theme redeclared `--ink`, `--ink-muted`, `--ink-subtle`, `--primary`, `--primary-hover`, `--primary-edge` and `--primary-ink` with a selector that beat a plain `:root` rule, so an app with its own accent showed the kit's indigo on phones, and a `data-density` subtree did the same under a mouse. A subtree also dropped a project's `--ring`, `--selected` and state colours. A `--ring` or a `--selected` that a utility class sets on the element with `data-density` holds too. A project that changes nothing looks as before. A section with a theme of its own that changes the tones declares the state colours (`--danger-*` and the others) too, and a themed section without `data-density` declares `--ring` and `--selected` too. Forced-density subtrees now use container style queries (Chrome 111, Safari 18, Firefox 151); an older browser keeps the surrounding colours inside them.

  To update, run `add theme`. If you edited your theme file, `add` keeps it: copy the block that starts at `The light theme on touch` (up to `Exposes each token as a Tailwind utility`) and the two `What derives from other tokens` rules above `The density of the kit`. If you had repeated your colours under `[data-density]` or `(pointer: coarse)` selectors to work around this, you can delete those rules.

## 0.10.1

### Patch Changes

- [#69](https://github.com/human-kit/design/pull/69) [`3c9b9d2`](https://github.com/human-kit/design/commit/3c9b9d296086fa34eb17eac5caae0929291a97e0) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Security: the CLI checks each item that a registry sends before it uses it. An item with a file path outside the folders of the kit, or with a dependency that is not `name@range`, stops the command and nothing is written. The package manager starts without a shell, except on Windows. A project that uses the default registry is not affected.

## 0.10.0

### Minor Changes

- [#65](https://github.com/human-kit/design/pull/65) [`ff2c363`](https://github.com/human-kit/design/commit/ff2c3633dc34371d96e28d65e70903f54f536fab) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Overlays change form on a phone. `Menu.Content`, `Select.Content`, `Popover.Content` and `Dialog.Content` take `presentation`, `auto` by default: on a phone (a coarse pointer on a screen 40rem wide or 30rem tall at most) a menu opens as an action sheet, with full-width rows, its groups, a Cancel apart and its submenus drilled into with a Back, and a long press on a context trigger opens the same sheet; a select, a popover and a dialog open as a sheet from the bottom of the screen. Every sheet is the kit's drawer, the menu's included, with the menu or the popover in it in place, so a swipe down closes each. The rows of a sheet are in full ink, and a long title in a sheet's bar is cut short of its actions. A sheet with another opened over it, as a select's in a dialog's, is shaded. A `<form>` around the body and footer of a dialog or a drawer keeps the footer in view, above a phone's keyboard too, and a keyboard that comes up brings the field being typed in back into view. A dialog with `role="alertdialog"` stays centred. Elsewhere nothing changes. `presentation="popover"` (`"dialog"` on a dialog) or `"sheet"` forces one. The form is chosen as the overlay opens and kept until it closes.

  The select's `sheet` prop is deprecated: `always` is `presentation="sheet"`, and `touch` is the new default. The new `presentation` lib holds the phone query, `isPhone()` and the frame every sheet shares, which the drawer now draws from. The labels gain `cancel` and `back`, and `Drawer.Content` takes `grabBar={false}` for a sheet of cards of its own. The kit now needs `@human-kit/ui` 1.22.0. Run `add menu select popover dialog drawer` to take the change.

- [#65](https://github.com/human-kit/design/pull/65) [`d7a6935`](https://github.com/human-kit/design/commit/d7a6935e72317bb660a8b5a6b6d076eb879fd764) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A dialog with `role="alertdialog"` no longer closes on a press outside it: a confirmation waits for one of its answers, and Escape still closes it. To keep the old behaviour, pass `shouldCloseOnInteractOutside` to its `Dialog.Content`. Run `add dialog` to take the change.

- [#65](https://github.com/human-kit/design/pull/65) [`1e90c25`](https://github.com/human-kit/design/commit/1e90c25b6e92a7c7c5e28a6cc05fd18b7c24f751) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Add `scroll-edge`, the edge of a scrolling region where the content blurs and washes away as it passes under floating controls.

  `ScrollEdge.Root` stands on the `top`, `bottom`, `left` or `right` edge, `sticky` inside what scrolls or `fixed` over the page, holds the floating title, buttons or tab bar, and shows only while the content goes on past that edge. The effect ends where the box of what it holds ends (`4rem` with nothing in it); `size` sets how far it reaches instead, `blur` how strong it is at the edge, and `wash` the surface it fades into. The blur is four stacked `backdrop-filter` panes; with reduced transparency, in forced colours, and without `backdrop-filter`, the wash alone stays.

  The effect's styles are in the theme, so `add scroll-edge` updates the theme too. If you edited your theme file, the command keeps it and says so: copy the "Scroll edge" block from the registry's theme into it.

- [#65](https://github.com/human-kit/design/pull/65) [`af60d24`](https://github.com/human-kit/design/commit/af60d24ce426d96dd8c8c9601131c287059667b3) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Add Shimmer, the status of an agent at work ("Thinking", "Searching…"), on `@human-kit/ui/shimmer` (1.20.0). `Shimmer.Root`, `Shimmer.Text`, `Shimmer.Status`, `Shimmer.Elapsed` and `Shimmer.Indicator`: a band of the full ink sweeps across the muted words while the work runs. The stop is one calm, interruptible crossfade of about 300ms: the band, the dot and the words fade out where they are, then the finished line fades in ("Thought for 12s"), turning to the full ink. The two labels never show at once and nothing slides, since the line takes its new layout while none of it is drawn. The sweep is a copy of the words in `::after` with an empty alternative, so a screen reader reads them once. With reduced motion there is no sweep, and the crossfade is quicker. `Shimmer.Status` brings each new label in through the Morph, `Shimmer.Elapsed` counts in tabular figures, and `Shimmer.Indicator` is a breathing dot by default or the turning circle. A label longer than its line ends in an ellipsis. Sizes `sm`, `default` and `lg` follow the type roles, and grow on touch.

  The theme gains `--animate-shimmer-sweep` and `--animate-shimmer-pulse`, and `add shimmer` brings the theme along (an edited theme is kept, with a warning: copy the two keyframes into it). `@human-kit/ui` goes to `^1.20.0`.

- [#65](https://github.com/human-kit/design/pull/65) [`324f9a8`](https://github.com/human-kit/design/commit/324f9a8771b125697b09c1d869a1decffadf1745) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Theme flags: three opt-in switches the whole kit follows, in CSS alone. Put them on `<html>`, or on any element for what it holds:

  - `data-shape="pill"`: buttons, fields, toggles, segmented and toggle groups, badges, kbd, the select trigger, the search and the number field are fully round, and what sits inside them (addon buttons, steppers, a field's segments, a rail's chip) is a pill too. Panels, cards and dialogs grow their corner to half a row and its room (16px, 22px on touch), so a one-line row in a menu or a list is a pill, concentric with its panel. What is taller than one line (a text area, a vertical toggle group, a rail stood on end, a kanban card, a row of two lines) stops at that same corner instead of turning into a stadium. Joined groups keep their flat seams.
  - `data-corners="squircle"`: every rounded box takes `corner-shape: superellipse(1.7)`, each radius scaled by `--corner-scale` (1.52) so the corner cuts as deep as the round one it replaces. Nested corners stay concentric with inner = outer − scale × inset. A pill stays a true pill. Browsers without `corner-shape` keep round corners.
  - `data-material="glass"`: menus, popovers, select, combobox and picker lists, dialogs, drawers, tooltips, toasts and the command palette turn to frosted glass: the surface keeps its own tone and 68% of its fill (78% in dark), what is behind it is saturated and blurred by 8px, and a line of light runs along the rim (`--glass-rim`). Over a plain white page the pane is white; over content the backdrop comes through. The muted words are a step stronger on it, so text keeps 4.5:1 over any backdrop (the subtle marks 3:1), and separators become tints of ink. Only the open floating surface blurs; a surface opened over another one, and a toast stacked behind the front one, stay solid. It falls back to the solid surface without `backdrop-filter`, under `prefers-reduced-transparency` and in forced colours.

  Each flag can hold on one density only, with the kit's touch rule: `data-shape="touch:pill"`, `desktop:pill`. `default` takes a flag back out on a subtree. The same switches can be set in CSS: `:root { --pill-on-touch: 1; --pill-on-desktop: 1; }`.

  The density tokens `--control-radius`, `--control-radius-sm`, `--panel-radius` and `--row-radius` are now derived by the theme from `--control-corner`, `--control-corner-sm` and `--panel-corner`: a project that overrode one of the four should set the `-corner` one instead. Run `add theme` and re-add the parts to bring the flags in.

### Patch Changes

- [#65](https://github.com/human-kit/design/pull/65) [`641db4b`](https://github.com/human-kit/design/commit/641db4b17d0b236fef5f16c5db1ffa7267b3e8d4) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - On a phone the Date Range Picker's panel shows one month, its days across the whole panel, instead of two stacked months cut at the edge of the screen. Pass `visibleMonths={2}` to keep both. Run `add date-range-picker` to take the change.

- [#65](https://github.com/human-kit/design/pull/65) [`c5cd4ba`](https://github.com/human-kit/design/commit/c5cd4ba2b3a82711e460de0dd821eaadd0dae480) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - With `data-material="glass"`, a menu�s action sheet frosts its two cards, not a square box behind them. `Drawer.Content` takes `bare`: no surface of its own, for content that draws its own cards. Run `add theme drawer menu` to take the change.

- [#65](https://github.com/human-kit/design/pull/65) [`635222a`](https://github.com/human-kit/design/commit/635222a747aa743f669148c488fd5cafed6a7d66) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - List rows rest in full ink. Menu, Select, Combobox, Autocomplete, Listbox, Command Palette, Transfer List, Tree and Nav List rows no longer rest in grey and darken under the pointer: hover and keyboard focus change only the fill. Row icons rest one step under the label (`ink-muted`), and shortcuts, headings, placeholders and disabled rows stay quieter.

  `menuItemVariants` drops its `checkable` variant, which only darkened the checked row.

  Run `add menu select combobox autocomplete listbox command-palette transfer-list tree nav-list --overwrite` to take the change.

- [#65](https://github.com/human-kit/design/pull/65) [`d114658`](https://github.com/human-kit/design/commit/d1146580455fc003defc00210fbdfe351d21cfaf) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Motion audit: a calendar eases its height when the month has a different number of weeks, instead of snapping, and a second month step during the fade carries on from where the days are. Folding the Sidebar fades its names and moves its button and rows with the width. A Morph box eases straight to its new size when a part grows beside text that changes, and words that cannot wrap, wider than a growing box, are cut at its content edge. A Select drawn as a sheet keeps its title while it closes. A Tree's branches open at once with reduced motion and close without a step at the end. Accordion, Collapsible and Tree open on the same 200ms clock. Overlays (Dialog, Popover, Select, Combobox, Menu, Command Palette, the pickers, Tooltip) enter and exit on transitions from a shared `overlay-motion` lib, so one closed while it opens leaves from where it is. `Table.Row` takes `fold`: rows that come and go under another ease the table open and shut. With `@human-kit/ui` `^1.22.2`, switching rows of a single Accordion no longer sinks the list, and a Tree branch pressed again mid-slide turns round where it is.

## 0.9.0

### Minor Changes

- [#49](https://github.com/human-kit/design/pull/49) [`69b238e`](https://github.com/human-kit/design/commit/69b238eb8f39c8e59b34e62c9a018a19d048a2aa) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Number Field takes `layout="split"`: the minus at the start, the number centred and the plus at the end, as a quantity is picked in a cart or an order. Each button is a square as tall as the field, flush with its edge, and its fill sits 2px inside with a concentric corner. It works with every `variant` (`default`, `filled`, `ghost`, `underline`), every `size` and the touch density, and with the disabled, read-only and invalid states. The default, `layout="start"`, is the layout it had: both buttons at the start and the number at the end.

  The shared `field-recipe` lib also exports `fieldSize.addonFace`, the corner and the icon of a button inside a field without its size. Run `add number-field` to take the change.

### Patch Changes

- [#52](https://github.com/human-kit/design/pull/52) [`e05dc7b`](https://github.com/human-kit/design/commit/e05dc7b9a50351936d7b06bbbc77ad631fe9cd5a) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A selected day under the mouse keeps its primary fill. The hover grey of the day cell outranked the selected fill in the stylesheet, so in light mode a chosen day turned into its white number on a pale grey, with only the fill's indigo edge left around it, and read as an empty cell. The hover and press grey now only fall on a day that is free and not taken, and the selected fill deepens to `--primary-hover` under the pointer as it was meant to. A selected day and a day inside a range now show the focus halo when reached from the keyboard, and a day of the month around it uses the muted text grey, which keeps 4.5:1 on the surface and under the hover grey. The fix lives in the shared day recipe, so the Calendar, the Range Calendar and the Date Picker and Date Range Picker popovers all get it. Run `add calendar --overwrite` to bring the updated file into your project.

- [#50](https://github.com/human-kit/design/pull/50) [`5647256`](https://github.com/human-kit/design/commit/5647256b88e49b286dab30ef1ad715d8d1ce405d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The count of a Kanban column no longer jumps when a limit is set or lifted under a Morph (the docs playground's "Limit on Tests"). The text changed whole while the pill was held at its old width, so "1 / 2" broke onto a second line, the number rose by half a line, and the "2" sprang in at the end. The limit is now a part of its own in a row that never wraps: it grows in beside the number and the pill widens with it, frame by frame, the title in place.

  The pill is a new shared `count-chip` lib, used by Kanban and Transfer List, which drew the same chip twice. Run `add kanban` and `add transfer-list` to bring it in.

- [#50](https://github.com/human-kit/design/pull/50) [`5647256`](https://github.com/human-kit/design/commit/5647256b88e49b286dab30ef1ad715d8d1ce405d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A dropped item of Sortable and Kanban settles into its place instead of snapping. Its lift (the tilt and the floating shadow) was drawn on the copy under the pointer, which goes at the drop, so the item lay flat at once and only slid. It now settles from the copy, in one place for every part of the drag family (the `drag` lib): it travels from where it was let go to its slot, and its tilt and shadow come down on the same spring, the kit's `--ease-spring` played in 320ms. A shadow with nothing to rest at keeps its layers and turns clear, so it never shrinks into a hard edge. Picked up again mid-settle, the copy goes on from the pose the item had on the screen. With reduced motion the item is in its place at once and only its shadow fades, in 150ms.

  Run `add kanban` and `add sortable` to bring the updated `drag` lib into your project.

- [#51](https://github.com/human-kit/design/pull/51) [`8fbeb14`](https://github.com/human-kit/design/commit/8fbeb14ccb97c46d20318e45caa0e32d30e90d8e) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The Kbd variant `ghost` is now called `filled`, and so is the Dropzone's. Both draw a grey fill at rest with no edge (the Kbd's hover-grey chip, the Dropzone's sunken grey panel), which is what `filled` means in the field family; a `ghost` in the kit has no box at rest and only fills under the pointer. The look does not change. `ghost` still works on both as a deprecated alias with the same classes, marked `@deprecated` and kept for one release: switch `variant="ghost"` to `variant="filled"` on `Kbd.Root` and `Dropzone.Root`. The Command Palette's key hints use `filled`. Run `add kbd dropzone command-palette --overwrite` to bring the updated files into your project.

## 0.8.5

### Patch Changes

- [#45](https://github.com/human-kit/design/pull/45) [`63d314b`](https://github.com/human-kit/design/commit/63d314b3749b212ff0732934da14627942ec508f) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Overlays that hold a text field now end above a phone's on-screen keyboard. A new `visual-viewport` lib tracks `window.visualViewport` while an overlay is open and writes the visible height on `<html>` (`--visual-viewport-height`, `--visual-viewport-top`, `--keyboard-inset`), only while the keyboard covers something. The Dialog and the Command Palette fit the part above the keyboard, a Drawer's bottom sheet (and the Select's sheet) rides up on top of it, and the Popover, Menu and Tooltip caps never exceed it. The panel keeps its rounded corners in view and its list scrolls inside it. On touch, the Command Palette no longer shows its key hints at the foot: a phone has no such keys, and the row took height from the list. This covers iOS Safari and Chrome on Android, which shrink only the visual viewport. On Android, also add `interactive-widget=resizes-content` to the viewport tag in `src/app.html`, so the page shrinks with the keyboard and the overlays fit before hydration. Run `add dialog drawer command-palette popover menu --overwrite` to bring the updated files into your project.

  Moves to `@human-kit/ui` 1.19.0: a press outside an open overlay that dismisses it no longer activates what is under it, for every pointer. A tap that closes a Menu, a Select, a Popover, a picker, a Dialog or a Drawer does not also press the button or follow the link beneath, and with one menu open, a click on another menu's trigger only closes the first.

## 0.8.4

### Patch Changes

- [#44](https://github.com/human-kit/design/pull/44) [`3b5acfe`](https://github.com/human-kit/design/commit/3b5acfe4c73771698a4e6162a347eaeb64e698eb) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A field keeps the look its `variant` asks for on touch too. Since 0.7.0 the touch density painted every field of the family filled (a soft grey with no ring) whatever its `variant`, so on a phone the default white box with an edge could not be had and `variant` changed nothing. Now Input, Textarea, Select's field trigger, Combobox, Search Field, Number Field, Date Picker, Date Range Picker, Time Picker, Pin Input and Color Picker show their own look on touch, `default`, `filled`, `ghost` or `underline`, at the touch sizes and type. The filled look keeps its 1px edge in its own grey on touch, so it still stands as tall as a primary button beside it.

  If you liked the filled fields on a phone, set `variant="filled"` on them. Run `add` on the field parts (or on any one of them, which brings the shared `field-recipe` lib) to take the change.

## 0.8.3

### Patch Changes

- [#42](https://github.com/human-kit/design/pull/42) [`a949af0`](https://github.com/human-kit/design/commit/a949af0f4a6ffe9d123ea857646724e3777df633) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Moves to `@human-kit/ui` 1.18.1, which writes `--sortable-shift` on every Sortable item and `--sortable-list-shift` on every list, `0px` included and on the server too. The `drag` lib no longer resets them to `0px` itself: the reset added in 0.8.2 to keep a Kanban board's cards in place while a column is carried is now the primitive's. Run `add kanban` and `add sortable` to bring the updated `drag` lib into your project.

## 0.8.2

### Patch Changes

- [#40](https://github.com/human-kit/design/pull/40) [`2615e05`](https://github.com/human-kit/design/commit/2615e0509b3a99c317c631658109900480c5a797) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Moves to `@human-kit/ui` 1.18.0 and drops the two workarounds it makes unneeded, and keeps the cards of a Kanban board in place while a column is carried.

  - `@human-kit/ui` ^1.18.0. A double click now acts only when both presses land on the same element, and on touch or pen within 500ms and 16px, in the primitive itself: the `double-activation` lib is gone, with its guards on Transfer List and the table's column resizer. Run `add transfer-list` and `add table` to drop them, and delete `lib/double-activation.ts`.
  - Sortable and Kanban no longer aim a drag themselves: the primitive now takes the list the carried item covers most, and the place between the items by its centre, which also drives the scroll near an edge. `aimAtCentre` is gone from the `drag` lib and from both roots. Kanban's columns still run as tall as the tallest, so the room under the last card of a short column is that column's; the trays no longer reach into the gaps between columns, which the primitive covers.
  - A column carried along a board no longer empties the columns it passes. The primitive writes `--sortable-shift` only on an item that makes room, and a custom property is inherited: the cards of a column that made room took its shift, slid down by a column's width and left the tray, so the column looked empty until the drop. Each item of Sortable and Kanban now states its own shift (and each list its own room) as none, so only the item the primitive moves moves; a Sortable list held in another one's item had the same fault and is fixed with it.

  Run `add kanban` and `add sortable` to bring the updated `drag` lib and parts into your project.

## 0.8.1

### Patch Changes

- [#36](https://github.com/human-kit/design/pull/36) [`81ad888`](https://github.com/human-kit/design/commit/81ad8886a1a2da301a6434208c3db8dfce2fc911) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The press no longer holds while an overlay is open. The primitive keeps `data-pressed` on a Menu, Popover or Select trigger for as long as its overlay is open, and the `press` utility read it as a press, so a button-look trigger stayed shrunk at 0.97 until its menu, popover or sheet closed. The scale now skips `aria-expanded="true"`, `data-state="open"` and `data-open`: the trigger keeps its pressed fill at its full size. A full-width button (`w-full`, `block`, or a stacked button of a dialog's or drawer's footer) no longer shrinks either: it sinks its fill and shadow and keeps its edges lined up with the fields around it (`sm:[--press-full:initial]` gives one full width on a phone only its press back). Triggers drawn as fields (Select, Combobox, the date and time pickers, the inline Select) do not press, now under test. Run `add theme` to bring the updated utility into your theme file.

## 0.8.0

### Minor Changes

- [#32](https://github.com/human-kit/design/pull/32) [`34fe93a`](https://github.com/human-kit/design/commit/34fe93ad4c0b067ea555196e5ab83dedf954c628) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Buttons give a little while pressed and spring back when let go. Button (every variant and size, and the triggers built on it), Toggle, the toggles of a ghost or segment Toggle Group (an outline group, joined into one piece, stays still), segmented Tabs, Drawer.Action and the close buttons of Alert and Toast shrink on the new `press` utility: in over 110ms on the strong ease-out, back over 300ms on a damped spring (`linear()`). The depth is a token per size (`--press-scale`, `-sm`, `-lg`, `-icon`), so each moves about as many pixels. CSS only: it works before hydration and on touch, and a disabled or pending part, or any part under reduced motion, does not move. Run `add theme` to bring the new tokens and utility into your theme file.

- [#29](https://github.com/human-kit/design/pull/29) [`2617a0d`](https://github.com/human-kit/design/commit/2617a0ddb1729f393ac65757364de6fb6cf21447) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The select's sheet is composable. Among the options of `Select.Content`, `Select.SheetBar` replaces the sheet's bar, with the API of `Drawer.Bar`: `start` and `end` snippets and the title as its children, the field's name when left out. `Select.SheetAction` takes `tone="cancel" | "confirm"`, as `Drawer.Action`, and both close the sheet: `confirm` keeps the choice, `cancel` puts back the value the select had when the sheet opened. Give the root `closeOnSelect={false}` so a choice waits for one of the two. `Select.SheetFooter` adds an optional footer under the list. In a popover the three draw nothing, and with no `Select.SheetBar` the sheet keeps its default bar, the title and Done.

  The bar and its actions come from one source for the family: the new `sheet-bar` lib, which `Drawer.Bar` and `Drawer.Action` now draw from, and which the select's sheet reaches through them. The drawer's output is unchanged, and `drawerBarVariants`, `drawerActionVariants` and `DrawerActionTone` are still exported by the drawer.

### Patch Changes

- [#34](https://github.com/human-kit/design/pull/34) [`a27f5e1`](https://github.com/human-kit/design/commit/a27f5e1a500bf49cb66f7e4164ca70261cceb883) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A drag aims with the centre of what it carries, not with the pointer. A card grabbed by its edge could lie almost whole over the next column and still drop back in its own, as the pointer had not crossed yet. Now a Kanban card goes to the column its centre is over, and between the cards its centre falls between, and a Sortable row, in a column or in a row, swaps once its centre passes the next one's middle. The copy still follows the pointer where it was grabbed, a finger's long press aims the same way, the keyboard and the menu of moves are unchanged, and full and locked columns still refuse a card.

  A board's columns now run as tall as the tallest, and each tray takes drops from half the gap on either side down to its foot: the room under the last card of a short column, an empty column and the gap between two trays all take a card.

- [#33](https://github.com/human-kit/design/pull/33) [`06f5be6`](https://github.com/human-kit/design/commit/06f5be68adab0089bd194a8eba7faebb2589e243) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Transfer List stacks its two lists by the width of its container instead of the screen's (under 448px, 512px at the touch density), so it fits a narrow column on any device. Pagination narrows its places, down to three quarters of a square, where its row has less room than it wants, instead of pushing the page sideways on a phone. A double click on a Transfer List row, or on a table's column resizer, now acts only when both presses land on that same row or handle: a tap on one row and a quick tap on the next no longer sends the second row across.

- [#31](https://github.com/human-kit/design/pull/31) [`a2ca044`](https://github.com/human-kit/design/commit/a2ca0442351041131c478675445790fb2258cf9d) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Dropzone's file list cuts a long name in the middle, so its extension always shows, through a new `middle-truncate` lib (`splitMiddle()` and `middleTruncate`). Screen readers hear the whole name and a copy takes it whole.

- [#30](https://github.com/human-kit/design/pull/30) [`085c8d2`](https://github.com/human-kit/design/commit/085c8d250342a9a15c9271fe40a0cd4e952b5c2b) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - A settings list's row sets its value on the line of its label: the control's slot takes the row's type, so a select's inline trigger, inside the block its root renders, no longer sat 1px under the label (more under a mouse). In an `outline` or `filled` table, a sortable column's name takes the corner of a row in a panel, so it runs parallel to the frame's corner when it ends near it, as the last column of a table that scrolls across on a phone.

## 0.7.0

### Minor Changes

- [#26](https://github.com/human-kit/design/pull/26) [`f981779`](https://github.com/human-kit/design/commit/f981779955e766ed4c1a27a035b15f302b36e2cb) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The touch density reads as a phone's own controls. A row inside a panel is 36px and what spans the screen on its own is 40: a field, a default button, a row of a settings list. The type is a phone's: 16px in a row and a field, 15 at weight 550 on a button, a 14 medium label in a grey under the ink, 13 for the quiet words and 17 semibold on a title, with a slightly tighter tracking. In light, the greys stand a step further apart and the primary is a step deeper, on touch only. The corners stay as they were, and nest: `--row-radius` is now derived, `calc(var(--panel-radius) - var(--panel-pad))`.

  On touch there are fewer boxes: a field takes the filled look whatever its variant (undone in 0.8.4: a field now keeps the look its `variant` asks for on touch too), the footer of a dialog and a drawer drops its grey ledge and sets its buttons side by side, half and half, and a filled button stands as tall as a primary one beside it. A labelled Checkbox, Radio or Switch with a description keeps its control on the first line of the label.

  New: `SettingsList` (`Root`, `Section`, `Row`, `Value`), a grouped list of settings in four looks, `outline`, `separated`, `filled` and `ghost`. `Drawer.Bar` and `Drawer.Action` give a sheet a phone's top bar, Cancel, title and Save, instead of a footer. `Select.Content` takes `sheet="touch"` to open its options in a sheet from the bottom on a touch device, and `Select.Trigger` takes `look="inline"` for the end of a settings row.

  Nested corners that did not run parallel now do, in both densities: the close button of a dialog and a side drawer sits a panel's room in, a calendar's days, the color picker's swatch, a kanban card's grip and menu of moves take their corner from what holds them, a ghost sortable list takes a panel's corner, and the count chips of Kanban and Transfer List are pills.

  `Select.Trigger` takes `native="touch" | "always"` to open the device's own picker, a real `<select>` drawn as the trigger, with the value, the name, the form and `disabled` kept by the root. Menus have no native counterpart on the web and keep the kit's list. `Select.Content` takes `sheetClass` for the sheet: `class` stays the popover's, so a popover width no longer squeezes the sheet, and the sheet's title falls back to what the root's `aria-labelledby` points at.

## 0.6.1

### Patch Changes

- [#24](https://github.com/human-kit/design/pull/24) [`eae3504`](https://github.com/human-kit/design/commit/eae3504947f7cf1486197c45fba883afaae47e17) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Sortable and Kanban draw the copy that follows the pointer under the body, so it stays under the finger or the mouse inside an ancestor that transforms or contains its layout (`content-visibility`, `contain`, `transform`), where it used to land far off. On a touch screen a grip keeps its own box against a control beside it: a card's checkbox no longer takes a tap on the grip's dots. Morph grows a part with an `auto` margin (a row's menu of moves) at the end of its row instead of beside its neighbour, and to the opacity it rests at, so a hover-only button no longer flashes in.

## 0.6.0

### Minor Changes

- [#22](https://github.com/human-kit/design/pull/22) [`e4be51b`](https://github.com/human-kit/design/commit/e4be51b68e1cf51813d39974780c06963438c677) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Add `sortable` and `kanban`, the styled parts of the new `Sortable` and `Kanban` primitives of `@human-kit/ui` 1.17.0, which the components now require.

  `Sortable` (`Root`, `List`, `Item`, `Handle`, `MoveTargets`) is a list whose rows the user puts in order, by a drag, the keyboard or a menu of moves, in one list or across several. The rows are the listbox's (24px, 36 on touch) on its three looks, `outline`, `filled` and `ghost`; a horizontal list sets its items on chips. `Kanban` (`Root`, `Board`, `Column`, `Card`, `CardHandle`, `MoveTargets`) is a board of trays with cards: the column header is a section row with the title, a count that reads against `maxCards` and turns to the warning tone when full, and a lock for a `locked` column; `actions` puts controls beside it.

  Both draw the drag from one shared lib, `drag`: the items slide out of the way in 150ms while a drag is open, a raised copy of the item follows the pointer (lifted through `@starting-style`, tilted a little for a card), the list or column it goes to takes a neutral grey, a keyboard drag carries the item itself, and on the drop each item slides to its new place in 200ms. Reduced motion turns every motion off. `MoveTargets` is a menu of the places an item can go, quiet until the row is under the pointer.

## 0.5.1

### Patch Changes

- [#19](https://github.com/human-kit/design/pull/19) [`03ba167`](https://github.com/human-kit/design/commit/03ba167ee3d741ac797eaf06125caf32106d2947) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The search at the head of a list, in Autocomplete and Transfer List, keeps one panel inset under it as well as above it, so the first row starts 8px under the search instead of 4px. The field and a lit first row no longer touch, in a card, a popover, a flush menu panel and under touch alike. The search and the rows keep their left and right edges.

## 0.5.0

### Minor Changes

- [#16](https://github.com/human-kit/design/pull/16) [`8a4b5f7`](https://github.com/human-kit/design/commit/8a4b5f749e022dc1dbebf0388f617fb4a0b30228) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - `Menu.Content` and `Popover.Content` take `flush`: no padding on the panel (and no gap on a popover), for content that brings its own inset, such as an `Autocomplete.Root`. A searchable submenu, a menu panel holding an Autocomplete, drew 4px from the panel and 4px more from the Autocomplete; with `flush` the search and the rows sit one inset from the edge. The Menu docs add a "Searchable submenu" example. Its focus on open and its close on a pick come from `@human-kit/ui` 1.16.0, which the components now require: `add` warns when a project has an older one.

### Patch Changes

- [#17](https://github.com/human-kit/design/pull/17) [`52ee17f`](https://github.com/human-kit/design/commit/52ee17f11e191bc198ab6b645e6395b569539efb) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - `init` and `add` save the packages that only the CSS imports (`tw-animate-css` and the Geist fonts) as dev dependencies, with each package manager's flag. In `dependencies`, `tw-animate-css` broke the production build of a fresh SvelteKit app with adapter-node: its server build resolves every runtime dependency as JavaScript, and the package exports only a stylesheet. A project that already has it in `dependencies` gets a warning with the command that moves it.

## 0.4.2

### Patch Changes

- [#13](https://github.com/human-kit/design/pull/13) [`abc69c2`](https://github.com/human-kit/design/commit/abc69c222dbe7795435641bac89a37ca69a873ec) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Touch density two steps down: on a phone 0.4.1 drew every part too big. Under a coarse pointer a row of a list is now 36px (was 44), a control or a field 28 · 32 · 36 (was 36 · 40 · 44), an accordion row 40, a nav item 36, a calendar day 32, a line tab 36, a pin cell 36 with 16px digits, a page 32, a selectable table row 36. Type, icons, side room and corners step down with them: rows 14px, buttons 12 · 13 · 14px, labels 13, quiet words 12 and 11, titles 15; icons 15 and 16; side room 9 · 11 · 14; corners 9, panels 13; checkboxes and radios 17px, the switch 38.25 × 21.25. Fields keep 16px type, so iOS does not zoom into them, and small controls and labelled choices keep a 44px target. On touch a button with an icon beside its label takes 2px less room a side, so a toolbar of a filter, a count and a sort menu holds one line of a phone again. Compact sizes do not change.

  The primary button no longer draws a darker ring around its fill: its 1px edge, kept so it stands as tall as an outline button beside it, is now the fill's own colour at rest, on hover, pressed and disabled; focused, the halo alone marks it (`--shadow-primary-focus`). This changes desktop too, on purpose. It comes from the shared `--shadow-primary`, `--shadow-primary-rest`, `--shadow-primary-pressed` and `--shadow-primary-inset` tokens, so every part built on them follows: the danger button (its edge is now red), primary icon buttons, a checked checkbox and radio, a switch that is on, and the selected day of a calendar, whose edge deepens with its fill on hover. `--primary-edge` and `--danger-edge` stay defined but nothing in the kit reads them.

  Checks move to the far end of the row, as in Slack's menus and iOS settings lists, so a check never pushes the text: a checked row, an unchecked one, a plain one and a group label all start their text at the same edge. This holds for `Menu.CheckboxItem` and `Menu.RadioItem` (text, shortcut, then check) and for the options of Select, Combobox, Listbox, Autocomplete and Transfer List, which share one indicator (`lib/option-check`): full ink, the size of the row's icons, centred. Checkable rows keep the check's slot while off, so their shortcuts line up, and the check ends where a plain row's shortcut does. The search at the head of an Autocomplete or Transfer List starts its magnifier where the rows' text does. `menuInset` is deprecated and now an empty string, kept so imports still build.

  On a phone: a calendar with two months stacks them, and its heading truncates rather than push it out of its column; the date range picker's panel scrolls when the stacked months are taller than the room, and its box grows to hold both dates at 16px rather than leave its button outside; read-only and disabled rating stars keep together instead of taking a 44px target each.

  Combobox: given `items` and static `Combobox.Item` rows (as the docs advise, so the input names a value set before the list opens), the list drew every row once per item, all copies with the same ids, and the focused row lit in each. It now draws static rows once; a row snippet still draws once per item.

## 0.4.1

### Patch Changes

- [#11](https://github.com/human-kit/design/pull/11) [`e7fafd5`](https://github.com/human-kit/design/commit/e7fafd52963a27e00e2302ad853c3b6029ede7fd) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Touch density now scales each part in proportion, not only its height. On a coarse pointer the type, icons, side room, gaps, corners, panel room, checkboxes, radios and switches grow with the rows and controls: buttons take 15px labels and 20px icons, list rows 16px text and 18px icons, field labels 15px, dialogs a 17px title. Every size is a theme variable (`--row-text`, `--control-text`, `--icon-size`, `--control-px`, `--row-px`, `--panel-pad`, `--control-radius`, `--choice-scale` and more) whose compact value is the desktop one, so nothing changes under a mouse. Line tabs scroll sideways on touch, and the transfer list stacks its two lists on a phone.

## 0.4.0

### Minor Changes

- [#9](https://github.com/human-kit/design/pull/9) [`c36f94f`](https://github.com/human-kit/design/commit/c36f94f00a749e4d887b03158aeda90cb0edcb3e) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - The parts stay compact under a mouse and grow for a finger. Where the primary pointer is coarse (a phone, a tablet; not a touch laptop driven by a mouse), or under `data-density="touch"`, a list row is 44px, a button or a field 40 (36 and 44 for `sm` and `lg`), an accordion row 48 and a calendar day 40, fields set 16px type so iOS does not zoom into them, and checkboxes, radios, switches, slider thumbs and small icon buttons keep their look with a 44px hit area. A labelled checkbox, radio or switch is a 44px row, and a stack of them drops its row gap on touch, so every stack keeps one rhythm. `data-density="compact"` keeps the compact sizes on any device, for the page or a part of it. The desktop look does not change by a pixel.

  - The theme holds the heights as variables (`--row-height`, `--control-height-sm`, `--control-height`, `--control-height-lg`, `--section-height`, `--nav-height`, `--day-size`, `--tap-target`) and defines the `touch:` and `hovered:` variants and the `hit-area` utility. Update it with `add theme --overwrite`; a part added to a project with an older theme keeps its compact size.
  - A new lib, `density`, holds the height classes every part reads and `densityHeight()`, which reads a height for a virtualized list once the page has mounted.
  - Hover fills wait for `(hover: hover)`, so a tap never leaves a row grey. The drawer and the toasts clear the safe area, and the floating panels and the command palette size themselves in `dvh`.

### Patch Changes

- [#8](https://github.com/human-kit/design/pull/8) [`b407a84`](https://github.com/human-kit/design/commit/b407a840643189b35bd60ab5173dde96e7760e22) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - `add` no longer drops local edits to shared files. It records a hash of each file it writes in `human-kit-lock.json`. A file still as the CLI wrote it takes the registry's new version; an edited one is kept with a warning. `--overwrite` now replaces only the files of the components you name: shared files they pull in (`lib/control.ts`, `lib/floating.ts`...) are kept when edited. The new `--force` replaces every file. On a project without hashes yet, a file that differs from the registry is treated as edited.

## 0.3.0

### Minor Changes

- [#6](https://github.com/human-kit/design/pull/6) [`739e0e9`](https://github.com/human-kit/design/commit/739e0e9905d6843a7b72caf5f73f3e8fa46cc9bf) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Menu gets checkable rows, and the parts need `@human-kit/ui` 1.12.0.

  - `Menu.CheckboxItem` turns one thing on or off: bind `checked` (or give `defaultChecked`), or listen with `onCheckedChange`. It is `role="menuitemcheckbox"` with `aria-checked`, and stays open on a toggle (`closeOnSelect` turns that back on).
  - `Menu.RadioGroup` (bind `value`, or `defaultValue` and `onValueChange`) holds `Menu.RadioItem` rows of one choice (`value`). They are `role="menuitemradio"` with `aria-checked`, and close the menu as the root says, true by default; `closeOnSelect` on the group or the row changes it.
  - Both wrap the primitives `@human-kit/ui` 1.12.0 ships, with its `Menu.ItemIndicator`. The check sits on the left, in a column kept on every checkable row, so the texts line up whichever rows are on. A plain `Menu.Item`, `Menu.SubmenuTrigger` or `Menu.GroupLabel` in a panel that holds a checkable row starts its text at the same place, on its own (`menuInset`, a `:has()` rule on the panel).
  - Floating panels keep their own caps: the positioning writes the room to the viewport's edge as an inline `max-width`, which lifted them, so a menu grew past 320px and a long tooltip past 256px. The new `floating` lib item takes the smaller of a panel's `--panel-max-width` and the room; Menu, Popover and Tooltip use it. Change a cap with the variable: `class="[--panel-max-width:24rem]"`.
  - `init` in a SvelteKit 3 project turns `"#lib/*": "./src/lib/*"` in `package.json` into `["./src/lib/*", "./src/lib/*.js", "./src/lib/*/index.js"]`, so a short import such as `#lib/components/ui/menu` has its types in svelte-check.

## 0.2.1

### Patch Changes

- [#4](https://github.com/human-kit/design/pull/4) [`5078c8d`](https://github.com/human-kit/design/commit/5078c8d2bbb9cf34caf48d78419d2195fede9a81) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Fixes from the HILO migration to 0.2.0.

  - Select, Combobox and the other floating parts work inside a Dialog or a Drawer again: their options were `inert` and `aria-hidden` on `@human-kit/ui` up to 1.11.1. The components now need `@human-kit/ui@^1.11.3`, which fixed it, and `add` warns when the project has an older version of a package the components are built for (it installs only missing packages, so an old lock kept the old version). An end-to-end suite opens every floating part inside a modal.
  - Every `tailwind-variants` recipe moved out of its component into a `<file>-variants.ts` module beside it: importing `searchFieldVariants` (or any recipe) from that module no longer loads the component. The namespace exports (`SearchField.Root`, `searchFieldVariants`, ...) are unchanged, and Toggle Group's index now exports `toggleGroupVariants` like Toggle.
  - The Geist faces moved out of the theme into their own file, `human-kit-font.css`, imported on the line after the theme. `init --no-font` leaves them out (about 150 KB of fonts) and records `"font": false` in `human-kit.json`; on a project that has the font it removes the import and the file. `init --font` puts it back. `init` takes the font imports out of a theme file written by 0.2.0, so an untouched one is not reported as changed. The default look is unchanged.
  - The commands the CLI prints use the runner that started it (`pnpm dlx`, `npx`, `yarn dlx`, `bunx`), not always `npx`, and `add` prints the command that replaces skipped files.

## 0.2.0

### Minor Changes

- [`2e9b0b4`](https://github.com/human-kit/design/commit/2e9b0b48bd8726b83d4381609c79810c072ef9d9) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Fixes from the first production migration to the kit.

  - `init` writes the theme to its own file, `human-kit-theme.css`, beside the app's CSS file, and adds one `@import './human-kit-theme.css';` after the Tailwind import. It no longer pastes the theme into the app's CSS or moves the user's `@import` lines. A second run changes nothing, a theme block pasted by an older version is replaced, and every change to the app's CSS is printed.
  - Registry items can list the parts they are used with (`registryDependencies` in `registry.json`): `add checkbox-group` now copies `checkbox`, and the other items whose documented usage needed a part `add` did not copy were swept.
  - `Button.Root` takes `href` and renders an `<a>` with the same hover, press and focus states; a disabled one has no `href` and gets `aria-disabled`.
  - New `labels` helper: the words the parts say on their own (close buttons, empty lists, screen reader text) come from one source with English defaults, set once for the app with `provideLabels()` in the root layout, through a Svelte context. Props still win.
  - `Dialog.Footer` and `Drawer.Footer` take `orientation: 'horizontal' | 'vertical'`, from one shared recipe.
  - `Combobox.Root` with `items` and a row snippet filters without `virtualizer` too.

- [`ee3b40d`](https://github.com/human-kit/design/commit/ee3b40df24c182b26cfd4230aed260a894b3dc85) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - Works on a fresh `sv create` app (SvelteKit 3).

  - `init` finds the CSS file that imports Tailwind: `src/routes/layout.css` from `sv create`, `src/app.css` from older templates, or any CSS file under `src`.
  - `init` uses `#lib` aliases when `package.json` maps `#lib/*`, as SvelteKit 3 does: it has no `$lib` alias. `#lib` imports are written with the file and its extension (`#lib/utils.ts`, `#lib/components/ui/button/index.ts`), since subpath imports add neither.
  - `add` warns when a `$lib` config runs on SvelteKit 3.
  - `add toggle` installs `@lucide/svelte`, which its documented usage imports.

## 0.1.0

### Minor Changes

- [`920c035`](https://github.com/human-kit/design/commit/920c035ddc5b929f007a418e19b324a7cad2b2e2) Thanks [@Agustin-Delgado](https://github.com/Agustin-Delgado)! - First public release. `npx @human-kit/design init` writes `human-kit.json`, the `cn()` helper and the theme, and `npx @human-kit/design add <name...>` copies styled, accessible Svelte 5 components (built on `@human-kit/ui`) into the project, with the components they import and the npm packages they need.
