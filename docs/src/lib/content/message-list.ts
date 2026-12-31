import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as MessageList from '$lib/components/ui/message-list';
</${'script'}>

<MessageList.Root class="h-96">
	<MessageList.Viewport items={messages} isOwn={(m) => m.role === 'user'} aria-label="Chat">
		{#snippet children(message)}
			<MessageList.Item own={message.role === 'user'}>{message.text}</MessageList.Item>
		{/snippet}
	</MessageList.Viewport>
	<MessageList.ScrollToLatest />
</MessageList.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A conversation',
			description:
				'It opens at the newest message and follows it. Scroll away and a button leads back.'
		},
		variants: {
			title: 'Variants',
			description: 'An item is `plain`, `outline` or `filled`.'
		},
		history: {
			title: 'Dates, groups and older messages',
			description:
				'`messageGroup` joins the messages of one person, `DateSeparator` and `StickyDate` say the day, and `onReachStart` loads what came before without moving what you read.'
		},
		assistant: {
			title: 'An answer that streams',
			description:
				'`anchor="start"` puts a new question at the top, with room below for the answer. `streaming` keeps a screen reader from reading each word.'
		}
	},
	guidelines: [
		'Give the list a height, or a flex box that sets one. The newest message is at the bottom and the list follows it until the reader scrolls up.',
		'Leave space with padding inside a message, not with margins around your own wrappers: the list measures each row.',
		'Put a composer below the list, not over it.',
		'Keep other authors on `plain` in a conversation with an assistant, whose answers are long. Between people, give them `outline`.'
	],
	keyboard: [
		{ keys: '`Page Up` / `Page Down`', description: 'Move between messages.' },
		{ keys: '`Home` / `End`', description: 'The first or the last message.' }
	],
	accessibility: [
		'The viewport is a `role="feed"` of articles. `Page Up` and `Page Down` move between messages, `Home` and `End` go to the ends.',
		'A new message of the others is read once, when it is complete.',
		'Give the viewport an `aria-label` that names the conversation.',
		'Where motion is reduced, a new message appears without moving.'
	],
	api: [
		{
			part: 'MessageList.Root',
			props: [
				{
					name: 'context',
					type: 'MessageListContext',
					description:
						'`atBottom`, `unread`, `firstUnreadKey`, `firstVisibleKey`, `scrollToMessage` and `scrollToLatest`. Bindable.'
				}
			]
		},
		{
			part: 'MessageList.Viewport',
			note: 'Plus the other props of `MessageList.Viewport` of `@human-kit/ui`.',
			props: [
				{ name: 'items', type: 'T[]', description: 'The messages, oldest first.' },
				{
					name: 'isOwn',
					type: '(item: T) => boolean',
					description: 'Which messages are the reader’s own.'
				},
				{
					name: 'anchor',
					type: "'end' | 'start'",
					default: "'end'",
					description: 'Where a new message of the reader goes.'
				},
				{
					name: 'streaming',
					type: 'boolean',
					default: 'false',
					description: 'The last message still grows.'
				},
				{
					name: 'onReachStart',
					type: '() => void | Promise<unknown>',
					description: 'Called near the oldest message, to load the ones before it.'
				},
				{
					name: 'fade',
					type: 'boolean',
					default: 'true',
					description: 'The messages blur away into an edge they go on past.'
				},
				{
					name: 'wash',
					type: "'canvas' | 'surface' | 'overlay'",
					default: "'surface'",
					description: 'The surface the list stands on, which the edges wash into.'
				},
				{ name: 'contentClass', type: 'string', description: 'Classes around the messages.' }
			]
		},
		{
			part: 'MessageList.Footer',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description: 'What floats over the foot of the list, such as a composer.'
				}
			]
		},
		{
			part: 'MessageList.Item',
			props: [
				{ name: 'own', type: 'boolean', default: 'false', description: 'At the end of the line.' },
				{
					name: 'variant',
					type: "'plain' | 'filled' | 'outline'",
					description: 'The box round it. By default `filled` for the reader’s, else `plain`.'
				},
				{
					name: 'group',
					type: "'single' | 'start' | 'middle' | 'end'",
					default: "'single'",
					description: 'Where it stands in a run of one author.'
				},
				{ name: 'header', type: 'Snippet', description: 'Over the first message of a run.' },
				{ name: 'bodyClass', type: 'string', description: 'Classes for the box.' }
			]
		},
		{
			part: 'MessageList.DateSeparator',
			note: 'A `<div>`: the day between two rules.',
			props: []
		},
		{
			part: 'MessageList.StickyDate',
			note: 'The day at the top edge, floating once its own rule has scrolled away. Beside the viewport, inside the root.',
			props: [
				{
					name: 'children',
					type: 'Snippet<[key]>',
					description: 'The day of the message with that key.'
				}
			]
		},
		{
			part: 'MessageList.UnreadSeparator',
			note: 'Before each item: it shows over the first message not seen yet. Its words are `labels.unreadMessages`.',
			props: [
				{ name: 'messageKey', type: 'MessageKey', description: 'The key of the message after it.' }
			]
		},
		{
			part: 'MessageList.ScrollToLatest',
			note: 'A button that shows while the list is not at the end, with the count of new messages. Its words are `labels.scrollToLatest` and `labels.newMessages`.',
			props: []
		}
	]
};
