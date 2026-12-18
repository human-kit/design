import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Kbd from '$lib/components/ui/kbd';
</${'script'}>

<p>Press <Kbd.Root keys={['Ctrl', 'K']} /> to search, or <Kbd.Root>Esc</Kbd.Root> to close.</p>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		shortcut: {
			title: 'Beside an action',
			description:
				'The `filled` keys sit quietly at the end of a button that has the same shortcut. Put the shortcut in `aria-keyshortcuts` too: the chips are only drawn.'
		}
	},
	guidelines: [
		'Use `outline` in a line of text, where the edge makes the key read as something on the keyboard.',
		'Use `filled` beside other words or on a surface that has edges of its own: a button, a menu row, a tooltip.',
		'Write a combination with `keys`, one chip per key. Give a single key as children.',
		'Write the keys as the keyboard prints them: "Ctrl", "Shift", "Esc", "⌘". On a site used on Mac and Windows, show the one of the platform.',
		'Show a shortcut where it is learned, beside the action or in its tooltip, not in a list nobody reads.'
	],
	accessibility: [
		'It renders `<kbd>`, the element for keyboard input. A combination is one `<kbd>` holding a `<kbd>` per key, as the HTML spec writes it.',
		'A screen reader reads the text of the keys. Spell them as words where a symbol would be read poorly or not at all.',
		'It is only a picture of the keys. The element that has the shortcut says so with `aria-keyshortcuts`.'
	],
	api: [
		{
			part: 'Kbd.Root',
			note: 'Plus every attribute of a `<kbd>`, on the outer element.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled'",
					default: "'outline'",
					description: 'A chip with an edge, or the quieter hover grey with no edge.'
				},
				{
					name: 'keys',
					type: 'string[]',
					description: "The keys of a combination, each in its own chip: `['Ctrl', 'K']`."
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'One key, in place of `keys`.'
				}
			]
		}
	]
};
