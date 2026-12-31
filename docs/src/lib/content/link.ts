import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Link from '$lib/components/ui/link';
</${'script'}>

<p>Read the <Link.Root href="/consent">consent guide</Link.Root> before the visit.</p>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		variants: {
			title: 'Default, muted and external',
			description:
				'`muted` suits a line of secondary text. `external` adds the arrow, opens a new tab and says so.'
		},
		states: {
			title: 'Where you are, and not available',
			description:
				'`current` marks the link to the page or step being shown: full ink, a full line and `aria-current`. `disabled` takes the address away and leaves the words in the quiet ink.'
		}
	},
	guidelines: [
		'It dims the moment it is pressed, and reaches a little past its words, more on touch, without moving the line.',
		'Use a link to go somewhere, a page or a place on it. For an action that changes something, use a `Button.Root`, with `variant="link"` if it has to sit in a sentence.',
		'Use `default` inside a paragraph. Use `muted` in captions, footers and metadata, where the words around it are muted too.',
		'Make the linked words say where they go: "the consent guide", not "here" or "click this".',
		'Set `external` for a link to another site: it opens in a new tab and says so.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Focus the link.' },
		{ keys: '`Enter`', description: 'Follow it.' }
	],
	accessibility: [
		"It renders a native `<a href>`, so it is reached with Tab, opened with Enter, and keeps the browser's own menu.",
		'It is underlined, not only coloured, so it is found by people who do not tell the colours apart.',
		'With `external`, the arrow is hidden from assistive technology and the words in `externalLabel` are read in its place. Translate them with the rest of the page.',
		'An external link gets `rel="noopener noreferrer"`, so the new tab cannot reach back to the page.',
		'Mark the link to the page being shown with `current`, or pass `aria-current` yourself.',
		'A `disabled` link has no `href`. It is still read as a link, marked as not available, and is no stop for `Tab`.'
	],
	api: [
		{
			part: 'Link.Root',
			note: 'Plus every attribute of a native `<a>`.',
			props: [
				{ name: 'href', type: 'string', description: 'Where it goes.' },
				{
					name: 'current',
					type: "boolean | 'page' | 'step' | 'location' | 'date' | 'time'",
					default: 'false',
					description: 'The link to where the user is. `true` is the page.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Takes the address away. The words stay, quiet.'
				},
				{
					name: 'element',
					type: 'HTMLAnchorElement | null',
					description: 'The rendered anchor. Bindable.'
				},
				{
					name: 'variant',
					type: "'default' | 'muted'",
					default: "'default'",
					description: 'The ink of the text around it, or the muted grey.'
				},
				{
					name: 'external',
					type: 'boolean',
					default: 'false',
					description: 'Off to another site: a new tab, an arrow, and words that say so.'
				},
				{
					name: 'externalLabel',
					type: 'string',
					default: 'labels.opensInNewTab',
					description: 'The words a screen reader hears in place of the arrow.'
				}
			]
		}
	]
};
