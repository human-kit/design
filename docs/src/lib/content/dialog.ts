import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import { buttonVariants } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
</${'script'}>

<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Archive</Dialog.Trigger>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Archive the cycle?</Dialog.Title>
			<Dialog.Description>Its records stay in the history.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Dialog.Close class={buttonVariants({})}>Archive</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'Confirm a destructive action',
			description:
				"A title that asks, a line that says what is lost, and two buttons. The one that destroys says what it destroys and takes `intent: 'danger'`."
		},
		stacked: {
			title: 'Stacked buttons',
			description:
				'`orientation="vertical"` on the footer stacks its buttons at every width, each as wide as the dialog: for three choices, or labels too long for a row. Write them in the same order as in a row; the main one ends up on top.'
		},
		form: {
			title: 'A form',
			description:
				'Put the fields in `Dialog.Body`: it alone scrolls, so the title and the footer with its save button stay on screen. Bind `open` to close the dialog once the save is done.'
		}
	},
	guidelines: [
		'Use a dialog for a short task that must be done or dropped before going on: a confirmation, a small form. For a record to read beside the page, use a drawer.',
		'Keep it to one task. A dialog that needs tabs or a second dialog wants a page of its own.',
		'Use `sm` for a confirmation, `md` or `lg` for a form, and `xl` only for content that needs the width, such as a table.',
		'End with the action in the footer, the main one last, named with a verb: "Archive", not "OK". On a phone the footer stacks with the main action on top.',
		'Do not open a dialog the person did not ask for. It takes the whole screen and stops what they were doing.'
	],
	accessibility: [
		'The content is a `role="dialog"` with `aria-modal`, named by `Dialog.Title` and described by `Dialog.Description`. Always give it a title.',
		'While open the focus stays inside it, the page behind is hidden from a screen reader and does not scroll.',
		'The focus goes to the first control when it opens, and back to the trigger when it closes. The close button comes last in the code for that reason, though it sits in the corner.',
		'Escape and a press outside close the topmost dialog only. A popover open inside it closes first.',
		'The close button is named by `closeLabel`, "Close" unless you give another word.'
	],
	api: [
		{
			part: 'Dialog.Root',
			note: 'It draws nothing of its own.',
			props: [
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the dialog shows. Bindable.'
				},
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'Whether it starts open, when no `open` is bound.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					description: 'Runs when it opens or closes.'
				},
				{
					name: 'controlledOpen',
					type: 'boolean',
					default: 'false',
					description:
						'Stops it writing back to `open`: it only reports through `onOpenChange`, so your code can refuse a change.'
				},
				{
					name: 'triggerRef',
					type: 'HTMLElement | null',
					description:
						'The element the focus goes back to on close. `Dialog.Trigger` sets it; set it yourself for a dialog opened from code. Bindable.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ open, close, toggle, isOpen }]>',
					description: 'The parts, with the functions that open and close the dialog.'
				}
			]
		},
		{
			part: 'Dialog.Trigger',
			note: "Plus every attribute of a native `<button>` but `type`. It has no look: give it the classes of a button, `buttonVariants({ variant: 'outline' })`.",
			props: [
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button. Bindable.'
				}
			]
		},
		{
			part: 'Dialog.Content',
			note: 'Plus every attribute of a `<div>`. It brings its own portal and the curtain over the page.',
			props: [
				{
					name: 'size',
					type: "'sm' | 'md' | 'lg' | 'xl'",
					default: "'sm'",
					description:
						'How wide the panel gets. Under that width it fills the screen less 1rem a side.'
				},
				{
					name: 'showCloseButton',
					type: 'boolean',
					default: 'true',
					description: 'Shows a close button in the top corner.'
				},
				{
					name: 'closeLabel',
					type: 'string',
					default: 'labels.close',
					description: 'The name of the close button, read aloud.'
				},
				{
					name: 'shouldCloseOnInteractOutside',
					type: 'boolean',
					default: 'true',
					description:
						'Closes the dialog on a press outside it. Turn it off for a form that would lose its work.'
				},
				{
					name: 'shouldCloseOnEscape',
					type: 'boolean',
					default: 'true',
					description: 'Closes the dialog with Escape.'
				}
			]
		},
		{
			part: 'Dialog.Header',
			note: 'Plus every attribute of a `<div>`. It holds the title and the description, and keeps room for the close button.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the header.' }]
		},
		{
			part: 'Dialog.Body',
			note: 'Plus every attribute of a `<div>`. The only part that scrolls.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the body.' }]
		},
		{
			part: 'Dialog.Footer',
			note: 'Plus every attribute of a `<div>`. An empty footer is not drawn.',
			props: [
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description:
						'`horizontal` lines the buttons up at the end from `sm` up and stacks them below it. `vertical` stacks them at every width.'
				},
				{ name: 'class', type: 'string', description: 'Classes merged onto the footer.' }
			]
		},
		{
			part: 'Dialog.Title',
			note: 'Plus every attribute of the `<h2>` it renders. It names the dialog.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the title.' }]
		},
		{
			part: 'Dialog.Description',
			note: 'Plus every attribute of the `<p>` it renders. It describes the dialog.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the text.' }]
		},
		{
			part: 'Dialog.Close',
			note: 'Plus every attribute of a native `<button>` but `type`. It closes the dialog it is in. It has no look: give it the classes of a button.',
			props: [
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button. Bindable.'
				}
			]
		}
	]
};
