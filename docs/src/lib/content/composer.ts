import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Composer from '$lib/components/ui/composer';
	import type { ComposerContext, ComposerSubmitDetail } from '$lib/components/ui/composer';

	let composer = $state<ComposerContext>();

	function send({ value, isEmpty }: ComposerSubmitDetail) {
		if (isEmpty) return;
		// Store \`value\` as it is (JSON), or as Markdown with toMarkdown(value).
		composer?.clear();
	}
</${'script'}>

<Composer.Root bind:context={composer} submitOn="enter" placeholder="Write a message" onSubmit={send}>
	<Composer.Content aria-label="Message" />
	<Composer.Bar>
		<Composer.Toolbar>
			<Composer.Formats />
		</Composer.Toolbar>
		<Composer.Actions>
			<Composer.Send />
		</Composer.Actions>
	</Composer.Bar>
</Composer.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		chat: {
			title: 'Chat',
			description:
				'Enter sends, Shift+Enter breaks the line. `@` mentions the team, the image button and a paste or a drop upload through `upload`, and each file shows as a tile with its progress until it is sent. The thread draws each message with `Composer.Prose`.'
		},
		comment: {
			title: 'Comment box',
			description:
				'The toolbar above the text, with undo and redo, three lines tall while empty. Ctrl+Enter, or ⌘+Enter on a Mac, posts it; Enter starts a new paragraph.'
		},
		markdown: {
			title: 'Markdown in and out',
			description:
				'`toMarkdown` and `fromMarkdown` from `@human-kit/ui/composer/markdown` turn the value into Markdown and back, mentions included (`@[Ana](ana)`). `setValue` on the context loads a new value.'
		},
		'read-only': {
			title: 'Read-only content',
			description:
				'`Composer.Prose` draws a value with the same type and chips and no editor: a message in a thread, a comment once posted. It renders on the server and loads the schema only, not the editor.'
		}
	},
	guidelines: [
		'Use the composer where a message carries formatting, mentions or images: a chat, a comment, a reply. For plain text, the textarea is lighter; for mentions alone, `Mention.Textarea`.',
		'In a chat, put the toolbar in `Composer.Bar` beside the send button and use `submitOn="enter"`. In a comment box or a longer note, put it above the text and use `"mod+enter"`, so Enter keeps starting paragraphs. On a phone, whose keyboard has no Shift+Enter, `"enter"` leaves Enter to start a line and `Composer.Send` sends: keep it in the box.',
		'Keep the toolbar short. `Composer.Formats` gives the kit’s set; for fewer, write the `Composer.Toggle`s you need, and leave a format out of the schema with `exclude` so a paste cannot bring it back either.',
		'Clear the composer yourself in `onSubmit`, with `clear()` on the context, once the message is accepted: a failed send keeps the text.',
		'The key and `Composer.Send` wait while the text is blank, while a file uploads and while one has failed, so clearing never loses a file. `Composer.Attachments` says why, and is where a failed one is retried or removed. For a send button of your own, ask `getSendBlock(context)`.',
		'Render the composer on the server, with the page. Its text is editable from the first paint, and what is typed before the editor mounts is kept: it becomes the value, undo takes it back and the caret stays at its end. A composer imported later on the client has no server copy, so those keys are lost.',
		'Store the value as it is (JSON) or as Markdown. Show a sent message with `Composer.Prose`, not with a read-only composer: it needs no editor.',
		'On a phone, give the chat’s composer `docked` when it sits at the foot of a full-height column: it rides up above the keyboard by a margin, so the thread above gives up the room and its last message stays in view. Its text never grows past 40% of what the keyboard leaves.',
		'Every part takes the field family’s four looks and three sizes from `variant` and `size` on the root.'
	],
	keyboard: [
		{
			keys: '`Enter`',
			description:
				'Sends with `submitOn="enter"`, except from an on-screen keyboard; otherwise starts a new paragraph or list item.'
		},
		{
			keys: '`Shift+Enter`',
			description:
				'A new paragraph with `"enter"`, a line break in the same paragraph with `"mod+enter"`.'
		},
		{ keys: '`Mod+Enter`', description: 'Sends with `submitOn="mod+enter"`.' },
		{ keys: '`Mod+B`, `Mod+I`', description: 'Bold, italic.' },
		{ keys: '`Mod+E`, `Mod+Shift+X`', description: 'Inline code, strikethrough.' },
		{
			keys: '`Mod+K`',
			description: 'Opens the link editor, when the toolbar has `Composer.Link`.'
		},
		{ keys: '`Mod+Shift+8`, `Mod+Shift+7`', description: 'A bulleted list, a numbered list.' },
		{ keys: '`Mod+Shift+9`', description: 'A quote.' },
		{ keys: '`Mod+]`, `Mod+[`', description: 'Indents and outdents a list item.' },
		{ keys: '`Mod+Z`, `Mod+Shift+Z`', description: 'Undo, redo (`Mod+Y` redoes too).' },
		{
			keys: '`**text**`, `*text*`, `~~text~~`, a word in backticks',
			description:
				'Bold, italic, strikethrough and code as you type. Backspace right after takes it back.'
		},
		{
			keys: '`- `, `1. `, `> `, three backticks',
			description:
				'At the start of a line: a bulleted list, a numbered list, a quote, a code block.'
		},
		{
			keys: '`←` `→` `Home` `End`',
			description: 'In the toolbar, move between its buttons. `Tab` leaves it.'
		}
	],
	accessibility: [
		'`Composer.Content` is a `textbox` with `aria-multiline`; name it with `aria-label` or `aria-labelledby`. The placeholder goes to `aria-placeholder`.',
		'The toolbar is one tab stop with `role="toolbar"`, named "Formatting". The arrows, Home and End move in it. A toggle says its state in `aria-pressed`, and its name stays the same in and out.',
		'A format turned on or off, by a button or a key, is announced politely: "Bold on".',
		'A format that does not apply at the caret stays in the toolbar with `aria-disabled`, so the buttons do not shift under the finger.',
		'`Tab` leaves the editor; the composer binds no Tab. While the mention list shows, the arrows, Enter, Tab and Escape go to the list, and Enter picks rather than sends.',
		'During an IME composition the Enter that picks a candidate never sends, and no trigger opens the mention list.',
		'The files are a list named "Attachments". Each tile names its file whole to a screen reader, even when the name is cut on screen, and its progress is a `progressbar`. The cross is "Remove" and the file’s name.',
		'Name the toolbar and every button in your language with `provideLabels`.'
	],
	api: [
		{
			part: 'Composer.Root',
			note: 'And every prop of the primitive’s root: `maxLength`, `readonly`, `attachmentMode`, `accept`, `onReject`, `plugins`, `formatAnnouncement`, `onAttachmentsChange`.',
			props: [
				{
					name: 'value',
					type: 'ComposerValue',
					description: 'The document as JSON. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'ComposerValue',
					description:
						'The document at the start, when no `value` is bound. `fromMarkdown` makes one.'
				},
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'default'",
					description: 'The look of the frame, as the input has.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description:
						'The type, the corner, the inset and the buttons, matching the fields of the same size.'
				},
				{
					name: 'submitOn',
					type: "'enter' | 'mod+enter' | 'none'",
					default: "'none'",
					description: 'The key that sends.'
				},
				{
					name: 'hasSendButton',
					type: 'boolean',
					default: 'true',
					description:
						'Set `false` when nothing but the key sends: an on-screen keyboard’s Enter then sends instead of starting a line.'
				},
				{
					name: 'onSubmit',
					type: '(detail: ComposerSubmitDetail) => void',
					description:
						'Gets the value, its text, `isEmpty` and the attachments. It does not clear the editor.'
				},
				{
					name: 'upload',
					type: '(file, { onProgress, signal }) => Promise<string>',
					description:
						'Uploads a picked, pasted or dropped image and returns its URL. Without it, the composer takes no files.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'The hint of the empty editor.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Stops every edit and command.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description: 'Marks the value as refused: a red ring and `aria-invalid` on the text.'
				},
				{
					name: 'docked',
					type: 'boolean',
					default: 'false',
					description:
						'At the foot of a phone’s screen: rides up above the on-screen keyboard while the text has the focus.'
				},
				{
					name: 'exclude',
					type: 'string[]',
					description:
						"Nodes and marks to leave out of the kit’s schema, as `['image', 'codeBlock']`. Read once."
				},
				{
					name: 'context',
					type: 'ComposerContext',
					description:
						'The state and the commands: `clear()`, `setValue()`, `focus()`, `isEmpty`, `attachments`. Bindable.'
				}
			]
		},
		{
			part: 'Composer.Content',
			note: 'Name it with `aria-label` or `aria-labelledby`.',
			props: [
				{
					name: 'minRows',
					type: 'number',
					default: '1',
					description: 'The lines it stands at while empty.'
				},
				{
					name: 'maxRows',
					type: 'number',
					default: '10',
					description: 'The lines it grows to before it scrolls.'
				}
			]
		},
		{
			part: 'Composer.Toolbar',
			note: 'Holds `Composer.Formats`, or `Composer.Toggle`, `Composer.Button`, `Composer.Link` and `Composer.Separator` of your own. Named "Formatting" unless given `aria-label`.',
			props: [
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'The direction of the arrow keys.'
				}
			]
		},
		{
			part: 'Composer.Formats',
			props: [
				{
					name: 'history',
					type: 'boolean',
					default: 'false',
					description: 'Adds undo and redo at the end. A phone keyboard has its own.'
				}
			]
		},
		{
			part: 'Composer.Toggle',
			note: 'An icon alone: give it `aria-label`.',
			props: [
				{
					name: 'mark',
					type: "'bold' | 'italic' | 'strike' | 'code'",
					description: 'The mark it turns on and off.'
				},
				{
					name: 'node',
					type: "'bulletList' | 'orderedList' | 'blockquote' | 'codeBlock'",
					description: 'The block it turns on and off.'
				}
			]
		},
		{
			part: 'Composer.Button',
			props: [
				{
					name: 'command',
					type: "'undo' | 'redo' | 'unlink' | 'sinkListItem' | 'liftListItem' | …",
					description: 'The built-in command it runs.'
				},
				{
					name: 'onPress',
					type: '(composer: ComposerContext) => void',
					description: 'A press of your own, after the command.'
				}
			]
		},
		{
			part: 'Composer.Link',
			note: 'The link button and its editor, which takes the place of its row: the address, Save, Remove inside a link, and Close; outside a bar and a toolbar it opens as a row at the foot. The text being linked stays highlighted. Pressed while the caret is in a link. `Mod+K` in the text opens it.',
			props: [
				{
					name: 'aria-label',
					type: 'string',
					default: "'Link'",
					description: 'The name of the button.'
				}
			]
		},
		{
			part: 'Composer.Attachments',
			note: 'The files as tiles under the text: the picture, the name cut in the middle, the size or the progress, a retry after an error, and a cross. Hidden while there are none. Under them, a line says why the send button waits. Without this part, one comes up at the foot when an upload fails. A row with more than fits fades at its end and takes the mouse wheel. A file that the composer does not take is named under the text.',
			props: [
				{
					name: 'aria-label',
					type: 'string',
					default: "'Attachments'",
					description: 'The name of the list.'
				}
			]
		},
		{
			part: 'Composer.Bar',
			note: 'The row at the foot: a `Composer.Toolbar` takes its room and scrolls, `Composer.Actions` holds the buttons at its end. `Composer.UploadTrigger` opens the file picker; `Composer.Send` sends, off while the text is blank, or a file is on its way or has failed.',
			props: [
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the row.'
				}
			]
		},
		{
			part: 'Composer.Mention',
			note: 'Put it in a `Composer.Root` inside a `Mention.Root`, with a `Mention.Popup` beside it. A chip is the Mention’s own token, in its trigger’s `tone`.',
			props: [
				{
					name: 'pasteMarkup',
					type: 'boolean',
					default: 'true',
					description: 'Turns pasted text with the markup, `@[Ana](ana)`, into chips.'
				}
			]
		},
		{
			part: 'Composer.Prose',
			note: 'Inside a `Mention.Root`, its chips take the triggers’ tones. Its code blocks and images reach past the text, as in the box: give it that room.',
			props: [
				{
					name: 'value',
					type: 'ComposerValue',
					description: 'The value to draw.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description: 'The type of the composer of that size.'
				},
				{
					name: 'tones',
					type: 'Record<string, MentionTone>',
					description: 'The tone of each trigger’s chips, outside a `Mention.Root`.'
				}
			]
		}
	]
};
