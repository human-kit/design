import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Mention from '$lib/components/ui/mention';

	const team = [
		{ id: 'lfernandez', label: 'Lucía Fernández' },
		{ id: 'mgimenez', label: 'Martín Giménez' }
	];

	let comment = $state('');
</${'script'}>

<Mention.Root triggers={[{ char: '@', items: team }]}>
	<Mention.Textarea aria-label="Comment" bind:value={comment} />
	<Mention.Popup>
		<Mention.Empty />
		<Mention.List>
			{#snippet children(person)}
				<Mention.Item item={person}>{person.label}</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>`;

const fieldProps = (element: string) => [
	{
		name: 'value',
		type: 'string',
		description:
			'The value with each token written in the markup, `@[Lucía Fernández](lfernandez)`. Bindable.'
	},
	{
		name: 'defaultValue',
		type: 'string',
		description: 'The value at the start, when no `value` is bound.'
	},
	{
		name: 'onValueChange',
		type: '(value: string, details: MentionValueDetails) => void',
		description: 'Runs on each change, with the plain text, the token ranges and the segments.'
	},
	{
		name: 'variant',
		type: fieldVariantType,
		default: "'default'",
		description: 'The look of the box, as the input has.'
	},
	{
		name: 'size',
		type: fieldSizeType,
		default: "'default'",
		description: 'The type, the corner and the inset, matching the fields of the same size.'
	},
	{
		name: 'atomicDelete',
		type: 'boolean',
		default: 'true',
		description:
			'The first Backspace or Delete next to a token selects it whole, the next removes it.'
	},
	{
		name: 'serialize',
		type: '(segments: MentionSegment[]) => string',
		default: 'serializeMentions',
		description: 'Writes the value in a markup of your own. Give `parse` with it.'
	},
	{
		name: 'parse',
		type: '(value: string) => MentionSegment[]',
		default: 'parseMentions',
		description: 'Reads a value in that markup back into text and tokens.'
	},
	{
		name: 'getTokenText',
		type: '(token: MentionToken) => string',
		default: 'trigger and label',
		description: 'The text a token shows in the field.'
	},
	{
		name: 'invalid',
		type: 'boolean',
		default: 'false',
		description: 'Marks the value as refused: a red ring and `aria-invalid`.'
	},
	{
		name: 'name',
		type: 'string',
		description: 'The name of a hidden input that carries the value with its markup, for a form.'
	},
	{
		name: 'boxClass',
		type: 'string',
		description:
			'Classes for the box around the control, which draws the look: set its width here. `class` goes to the control.'
	},
	{
		name: 'element',
		type: `${element} | null`,
		description: 'The native control. Bindable.'
	}
];

export const doc: ComponentDoc = {
	usage,
	examples: {
		tags: {
			title: 'Tags',
			description:
				'A `#` trigger on a one-line `Mention.Input`, its tokens in a tone of their own. `Mention.Empty` gets the query, to say it back.'
		},
		commands: {
			title: 'Commands',
			description:
				'A `/` that counts only at the start of a line, set with `boundary`. The rows carry an icon and what the command does.'
		},
		async: {
			title: 'A search on a server',
			description:
				'Give a function as `items`: it gets the query and an `AbortSignal`, and returns a promise. The root waits for the typing to pause (`debounce`), aborts the older request and drops a late answer. `Mention.Loading` shows while it runs.'
		},
		markup: {
			title: 'Storing the value',
			description:
				'The value is plain text with each token in the markup. `parseMentions` reads it back into text and tokens, to render a comment or to notify the people in it, and `serializeMentions` writes them again: the round trip gives the same string.'
		}
	},
	guidelines: [
		'Use mentions where a person, a tag or a command is picked in the middle of free text: a comment, a message, the title of a task. For a field whose whole value is one pick, use a combobox.',
		'Give each kind its own trigger: `@` for people, `#` for tags, `/` for commands. Several triggers can share one field.',
		'Keep the tokens in the primary tone, the default. Give a trigger a `tone` only when two kinds share a field and need telling apart, and keep it to two or three tones.',
		'Show who or what a row is with an avatar or an icon and a second, quieter text: a role, an email, what a command does. The label is what lands in the text.',
		'Store the value with its markup, never the plain text: the markup keeps the id of each token, the text only its name.',
		'Use `Mention.Textarea` for a message, `Mention.Input` for one line. Both take the field family’s four looks and three sizes.'
	],
	accessibility: [
		'`Mention.Input` takes `role="combobox"` while the suggestions show, with `aria-expanded`, `aria-controls` and `aria-activedescendant`. A textarea keeps its textbox role, as HTML allows no other, and gets the rest.',
		'The focus stays in the field. Up and Down move through the rows, Enter and Tab insert the active one, Escape closes the list and keeps the text, Home and End move the caret.',
		'The list is a `listbox` named by its `aria-label`, `Suggestions` by default; it says `aria-busy` while a search runs.',
		'During an IME composition the field reads no trigger and takes no key, so a word in Japanese or Chinese is never cut by the list.',
		'A token is plain text in the field: a screen reader reads its name as written. The chips are drawn on a layer hidden from it.',
		'Name the field with `aria-label`, or with `aria-labelledby` from a `Field.Root`.'
	],
	api: [
		{
			part: 'Mention.Root',
			note: 'It renders no element of its own. Every part goes inside it, with one field.',
			props: [
				{
					name: 'triggers',
					type: '(MentionTrigger<T> & { tone?: MentionTone })[]',
					default: "[{ char: '@' }]",
					description:
						'The characters that open the suggestions, each with its `items` (an array, or a function of the query that can return a promise), and its rules: `boundary`, `allowSpaces`, `maxLength`, `filter`, `getToken`. `tone` colours its tokens.'
				},
				{
					name: 'debounce',
					type: 'number',
					default: '150',
					description: 'How long a function of `items` waits for the typing to pause, in ms.'
				},
				{
					name: 'insertSpace',
					type: 'boolean',
					default: 'true',
					description: 'Puts a space after an inserted token.'
				},
				{
					name: 'anchor',
					type: "'trigger' | 'caret'",
					default: "'trigger'",
					description:
						'Where the list stands: at the trigger character, or moving with the caret as the query grows.'
				},
				{
					name: 'open',
					type: 'boolean',
					default: 'false',
					description: 'Whether the suggestions show. Bindable.'
				},
				{
					name: 'onSelect',
					type: '(details: MentionSelectDetails<T>) => void',
					description: 'Runs when a row is inserted, with its token, its item and the query.'
				},
				{
					name: 'onQueryChange',
					type: '(match: { trigger: string; query: string } | null) => void',
					description: 'Runs as the query at the caret changes.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Stops the suggestions; the field still takes text.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'A stable id for the ARIA ids, for a page rendered on the server.'
				}
			]
		},
		{
			part: 'Mention.Textarea',
			note: 'Plus every attribute of a native `<textarea>`.',
			props: [
				...fieldProps('HTMLTextAreaElement'),
				{
					name: 'autoResize',
					type: 'boolean',
					default: 'true',
					description: 'Grows the box with the text, between `minRows` and `maxRows`.'
				},
				{
					name: 'minRows',
					type: 'number',
					default: '3',
					description: 'The height at rest, in lines. `sm` starts at two.'
				},
				{
					name: 'maxRows',
					type: 'number',
					default: '12',
					description: 'The tallest it grows, in lines. Past it the text scrolls.'
				}
			]
		},
		{
			part: 'Mention.Input',
			note: 'Plus every attribute of a native `<input>`.',
			props: fieldProps('HTMLInputElement')
		},
		{
			part: 'Mention.Popup',
			note: 'Holds `Mention.Loading`, `Mention.Empty` and `Mention.List`. Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'placement',
					type: 'Placement',
					default: "'bottom-start'",
					description: 'Where it opens against the trigger. It flips when there is no room.'
				},
				{
					name: 'offset',
					type: 'number',
					default: '4',
					description: 'The gap to the line of text, in px.'
				}
			]
		},
		{
			part: 'Mention.List',
			props: [
				{
					name: 'children',
					type: 'Snippet<[T]>',
					description: 'Draws one row for each suggestion.'
				},
				{
					name: 'aria-label',
					type: 'string',
					default: "'Suggestions'",
					description: 'The name of the list.'
				}
			]
		},
		{
			part: 'Mention.Item',
			props: [
				{
					name: 'item',
					type: 'T',
					description: 'The suggestion the row stands for. Its token is inserted when it is picked.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'An avatar or an icon before the label.'
				},
				{
					name: 'description',
					type: 'string',
					description:
						'A quieter text at the end of the row: a role, an email, what a command does.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Shows the row and keeps it from being picked.'
				}
			]
		},
		{
			part: 'Mention.Empty',
			note: 'Shows when the search returns nothing.',
			props: [
				{
					name: 'children',
					type: 'Snippet<[string]>',
					default: 'labels.noResults',
					description: 'What it says. It gets the query.'
				}
			]
		},
		{
			part: 'Mention.Loading',
			note: 'Shows while a function of `items` has not answered.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					default: 'labels.loading',
					description: 'What it says beside the turning circle.'
				},
				{
					name: 'error',
					type: 'Snippet',
					description: 'What it says when the search fails.'
				}
			]
		},
		{
			part: 'serializeMentions / parseMentions',
			note: 'Exported from the same module. Both take `{ triggers }` to read only those characters.',
			props: [
				{
					name: 'serializeMentions',
					type: '(segments: MentionSegment[], options?) => string',
					description: 'Writes text and tokens as one string in the default markup.'
				},
				{
					name: 'parseMentions',
					type: '(value: string, options?) => MentionSegment[]',
					description:
						'Reads that string back into text and tokens. `parseMentions(serializeMentions(s))` gives `s` back.'
				}
			]
		}
	]
};
