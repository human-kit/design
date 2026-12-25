import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import * as Toast from '$lib/components/ui/toast';

	let { children } = $props();
</${'script'}>

<Toast.Provider>
	{@render children()}
</Toast.Provider>

<!-- Any page under it -->
<script lang="ts">
	import * as Button from '$lib/components/ui/button';
	import { useToastManager } from '$lib/components/ui/toast';

	const toasts = useToastManager();
</${'script'}>

<Button.Root onclick={() => toasts.add({ type: 'success', title: 'Changes saved' })}>Save</Button.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		promise: {
			title: 'A task that takes a while',
			description:
				'`manager.promise()` shows a `loading` toast while the promise runs, and turns it into `success` or `error` when it settles. The success can read the value the promise gave.'
		}
	},
	guidelines: [
		'Use a toast to confirm that something happened away from where the reader looks: saved, sent, archived. It goes by itself, so never put in it what the reader must read.',
		'For an error the reader has to fix, show it next to what failed, in a `Field.Root` or an `Alert.Root`. A toast is for an error of the background, such as a request that will be tried again.',
		'Give `type` for the mark: `success`, `error`, `warning`, `info` or `loading`. Without one the toast has no mark, for a plain notice.',
		'Offer one action at most, through `data.action`, and only one that can wait: "Undo", "View". The toast closes after the press.',
		'Keep the title to the fact, "Note archived", and the description to one line of detail.',
		'Put one `Toast.Provider` around the app, in the root layout. Any page under it reaches the manager with `useToastManager()`.'
	],
	accessibility: [
		'Each toast is announced in a live region: a polite `role="status"` by default, an assertive `role="alert"` with `priority: "high"`. Use `high` only for what cannot wait.',
		'The stack is a `role="region"` landmark. `F6` moves the focus into it from anywhere on the page, and back.',
		'Each toast is a non-modal `role="dialog"`, named by its title and described by its text. `Escape` closes the focused one.',
		'The timers stop while the pointer rests on the stack, while the focus is in it, and while the tab is hidden, so a toast does not go while it is read.',
		'The close button is named by `closeLabel`. Translate it with the rest of the app.'
	],
	api: [
		{
			part: 'Toast.Provider',
			note: 'It draws the stack in the end corner of the screen, over the page.',
			props: [
				{
					name: 'timeout',
					type: 'number',
					default: '5000',
					description:
						'How long a toast stays, in milliseconds. `0` keeps each toast until it is closed.'
				},
				{
					name: 'limit',
					type: 'number',
					default: '3',
					description:
						'How many toasts show at once. The older ones wait behind, with their timers stopped.'
				},
				{
					name: 'manager',
					type: 'ToastManager',
					description:
						'The manager of the list. Bind it to use it in the same component, or give one to share a list between two toasters.'
				},
				{
					name: 'position',
					type: "'bottom' | 'top'",
					default: "'top' on a phone, 'bottom' elsewhere",
					description:
						'The edge of the screen the stack stands at. A phone (a coarse pointer on a small screen) takes the top, so toasts leave the buttons at the foot of a sheet free; a toast there enters, leaves and is swiped away upward. A value forces one edge everywhere.'
				},
				{
					name: 'closeLabel',
					type: 'string',
					default: 'labels.close',
					description: 'The name of the close button, read aloud.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The app. Anything under it reaches the manager with `useToastManager()`.'
				}
			]
		},
		{
			part: 'ToastManager',
			note: 'What `useToastManager()` returns, or `bind:manager` gives. It also has `toasts`, the list, newest first.',
			props: [
				{
					name: 'add',
					type: '(options: ToastOptions) => string',
					description:
						'Shows a toast and returns its id. With the id of a toast on the screen, it updates that one.'
				},
				{
					name: 'update',
					type: '(id: string, changes) => void',
					description: 'Changes the fields of a toast that it names.'
				},
				{
					name: 'close',
					type: '(id?: string) => void',
					description: 'Closes one toast, or all of them with no id.'
				},
				{
					name: 'promise',
					type: '(promise, { loading, success, error }) => Promise',
					description:
						'Shows a `loading` toast that turns into `success` or `error` with the promise. Each is a title, the options, or a function of the result.'
				}
			]
		},
		{
			part: 'ToastOptions',
			note: 'What `add()` takes.',
			props: [
				{ name: 'title', type: 'string', description: 'What happened. It is read first.' },
				{
					name: 'description',
					type: 'string',
					description: 'One line of detail, under the title.'
				},
				{
					name: 'type',
					type: "'success' | 'error' | 'warning' | 'info' | 'loading'",
					description:
						'The mark beside the words. A `loading` toast stays until an update, since its timer cannot know when the task ends.'
				},
				{
					name: 'priority',
					type: "'low' | 'high'",
					default: "'low'",
					description: '`high` interrupts the screen reader, and makes the toast an `alertdialog`.'
				},
				{
					name: 'timeout',
					type: 'number',
					description: 'How long this toast stays, over the toaster timeout. `0` keeps it.'
				},
				{
					name: 'data',
					type: '{ action?: { label: string; onClick: () => void } }',
					description: 'One button that acts on the message, under the text.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'An id of your own, to update the toast later.'
				},
				{
					name: 'onClose',
					type: '() => void',
					description: 'Called when the toast starts to close.'
				}
			]
		}
	]
};
