import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Alert from '$lib/components/ui/alert';
</${'script'}>

<Alert.Root tone="warning" title="Consent form missing">
	It is needed before the procedure.
</Alert.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		variants: {
			title: 'Variants',
			description:
				'`outline`, a white card with a coloured mark, for a message in a page. `tint`, the tone’s muted fill, for a stack or a form. `bar`, a white card with a rule of the tone at its edge, for a list where the colour must read at a glance.'
		},
		sizes: {
			title: 'Sizes',
			description:
				'`sm` is one 32px row, the title running into the words, for a table, a panel or a form. `default` is the card. `lg`, with a larger title and mark, heads a page. Give `sm` and `default` small buttons, `lg` default ones.'
		},
		status: {
			title: 'In answer to the user',
			description:
				'A message that appears after an action goes inside an element with `role="status"` that is already in the page, so a screen reader hears it arrive. Use `role="alert"` instead only for what cannot wait.'
		}
	},
	guidelines: [
		'Use an alert for what the page says about itself and stays true while the page is open: a missing form, an account on hold. For what just happened, use a toast.',
		'Use `outline` for a message in a page: the card stands on the page as the others do, and only its mark is coloured.',
		'Use `tint` inside a stack or a form, where a white card would be one box too many: the colour fills it without an edge.',
		'Use `bar` in a list or a stack of alerts where the kind must read at a glance down the column. It has no mark: the title says the kind.',
		'Pick the tone from what the message means: `danger` for an error that blocks, `warning` for one that will, `success` for a task done, `info` and `neutral` for the rest.',
		'Give a `title` that says the matter in a few words, and the words under it that say what to do. Keep `actions` to one or two buttons: they stand at the end of the title’s line, and drop under the words when the alert is narrow.',
		'Pass `onDismiss` only when the message can go away without being dealt with.'
	],
	accessibility: [
		'The alert has no live role of its own: a message in the page from the start is read with the page, not announced once more on each change.',
		'For a message shown in answer to the user, give it a live region: `role="status"`, or `role="alert"` when it is urgent.',
		'The mark is hidden from screen readers; the title and the words say the tone. Do not rely on the colour alone.',
		'The close button is a `<button>` named by `dismissLabel`, "Dismiss" by default. After it closes the alert, move the focus somewhere that makes sense.'
	],
	api: [
		{
			part: 'Alert.Root',
			note: 'Plus every attribute of a `<div>`, but `title`, which is the heading of the alert here.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'tint' | 'bar'",
					default: "'outline'",
					description:
						'A white card with a coloured mark, the tone’s muted fill, or a white card with a rule of the tone. `soft`, the old name of `tint`, still works.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'One 32px row, the card, or a larger card with a larger title and mark.'
				},
				{
					name: 'tone',
					type: "'neutral' | 'info' | 'success' | 'warning' | 'danger'",
					default: "'neutral'",
					description:
						'What kind of message it is. It sets the mark, the fill of `tint` and the rule of `bar`.'
				},
				{
					name: 'title',
					type: 'string',
					description: 'The first line, in full ink (in the tint’s ink in `tint`).'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The words under the title.'
				},
				{
					name: 'actions',
					type: 'Snippet',
					description:
						'Buttons at the end of the title’s line, under the words when narrow. Small ones, `<Button.Root size="sm">`; default ones in `lg`.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'Your own mark in place of the tone’s. `bar` draws no mark.'
				},
				{
					name: 'onDismiss',
					type: '() => void',
					description: 'Called by the close button. Without it, there is no close button.'
				},
				{
					name: 'dismissLabel',
					type: 'string',
					default: 'labels.dismiss',
					description: 'The name of the close button, read aloud.'
				}
			]
		}
	]
};
