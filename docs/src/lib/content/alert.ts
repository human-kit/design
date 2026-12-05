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
		status: {
			title: 'In answer to the user',
			description:
				'A message that appears after an action goes inside an element with `role="status"` that is already in the page, so a screen reader hears it arrive. Use `role="alert"` instead only for what cannot wait.'
		}
	},
	guidelines: [
		'Use an alert for what the page says about itself and stays true while the page is open: a missing form, an account on hold. For what just happened, use a toast.',
		'Use `outline`, a white card with a coloured mark, for most messages. Use `soft`, the tone’s fill and line, for the one that must be seen before the rest of the page.',
		'Pick the tone from what the message means: `danger` for an error that blocks, `warning` for one that will, `success` for a task done, `info` and `neutral` for the rest.',
		'Give a `title` that says the matter in a few words, and the words under it that say what to do. Keep `actions` to one or two small buttons.',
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
					type: "'outline' | 'soft'",
					default: "'outline'",
					description: 'A white card, or the tone’s fill and line.'
				},
				{
					name: 'tone',
					type: "'neutral' | 'info' | 'success' | 'warning' | 'danger'",
					default: "'neutral'",
					description: 'What kind of message it is. It sets the mark, and the fill of `soft`.'
				},
				{
					name: 'title',
					type: 'string',
					description: 'The first line, in full ink.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The words under the title.'
				},
				{
					name: 'actions',
					type: 'Snippet',
					description: 'Buttons under the words. Use small ones: `<Button.Root size="sm">`.'
				},
				{
					name: 'icon',
					type: 'Snippet',
					description: 'Your own mark in place of the tone’s.'
				},
				{
					name: 'onDismiss',
					type: '() => void',
					description: 'Called by the close button. Without it, there is no close button.'
				},
				{
					name: 'dismissLabel',
					type: 'string',
					default: "'Dismiss'",
					description: 'The name of the close button, read aloud.'
				}
			]
		}
	]
};
