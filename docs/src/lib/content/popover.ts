import type { ComponentDoc } from './types';
import { buttonVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Popover from '$lib/components/ui/popover';
</${'script'}>

<Popover.Root>
	<Popover.Trigger>Adjust dose</Popover.Trigger>
	<Popover.Content>
		<Popover.Header>
			<Popover.Title>Daily dose</Popover.Title>
		</Popover.Header>
	</Popover.Content>
</Popover.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A small form',
			description:
				'Edit one or two values in place, without leaving the page. Bind `open` to close the panel from its own buttons once the change is saved.'
		},
		adaptive: {
			title: 'A sheet on a phone',
			description:
				'On a phone the panel opens as a sheet from the bottom of the screen that holds the same content, and a swipe down closes it: `presentation` is `auto`. The second trigger keeps the popover on a phone too, with `presentation="popover"`. Try it with the phone mode of your browser.'
		},
		icon: {
			title: 'From an icon',
			description:
				'A trigger takes the sizes of a button: `size="icon-sm"` and `variant="ghost"` make a quiet one beside a value. Give it an `aria-label`, since it has no text.'
		}
	},
	guidelines: [
		'Use it for a few controls or a short explanation tied to one element: a filter, a quick edit, the meaning of a value.',
		'For a list of actions, use a `Menu.Root`. For a hint of a few words on hover, a `Tooltip.Root`. For a task with several steps, or one that must be finished, a `Dialog.Root`.',
		'Give the panel a `Popover.Title`, even a short one: it names the panel for a screen reader.',
		'Keep it modal, the default, when the panel holds a form. Use `nonModal` for one that is read beside the page, so the page still scrolls and takes clicks.',
		'Leave `placement` at `bottom-start` unless the trigger sits at an edge: the panel flips on its own when there is no room.'
	],
	accessibility: [
		'The trigger is a `<button>` with `aria-haspopup="dialog"` and `aria-expanded`; its fill stays pressed while the panel is open, at its full size.',
		'The panel is a `role="dialog"`, named by its `Popover.Title` and described by its `Popover.Description`, unless you give `aria-label` or `aria-labelledby`.',
		'Modal, the focus moves into the panel and stays there until it closes; then it goes back to the trigger.',
		'`Escape` and a press outside close it. Each can be turned off, with `shouldCloseOnEscape` and `shouldCloseOnInteractOutside`.',
		'A trigger with an icon and no text needs an `aria-label`.'
	],
	api: [
		{
			part: 'Popover.Root',
			note: 'The root holds the state and draws nothing of its own.',
			props: [
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the panel is open. Bindable.'
				},
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'The open state at the start, when you give no `open`.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean, details: PopoverOpenChangeDetails) => void',
					description:
						'Called when it opens or closes, with the reason. `details.cancel()` refuses the change.'
				},
				{
					name: 'controlledOpen',
					type: 'boolean',
					default: 'false',
					description:
						'Stops writing back to `open`: it reports through `onOpenChange` only, so the parent decides.'
				},
				{
					name: 'triggerRef',
					type: 'HTMLElement | null',
					description:
						'The element the panel opens from, when it is not a `Popover.Trigger`. Bindable.'
				}
			]
		},
		{
			part: 'Popover.Trigger',
			note: 'Plus every attribute of a native `<button>`.',
			props: [
				{
					name: 'variant',
					type: buttonVariantType,
					default: "'outline'",
					description: 'The look of the button.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg' | 'icon' | 'icon-lg' | 'icon-sm' | 'icon-xs' | 'icon-2xs'",
					default: "'default'",
					description: 'The size of the button. The `icon` sizes make a square for an icon alone.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Popover.Content',
			note: 'Plus every attribute of a `<div>`, on the panel.',
			props: [
				{
					name: 'placement',
					type: 'ExtendedPlacement',
					default: "'bottom-start'",
					description:
						'Where the panel sits against the trigger: `bottom`, `top-end`, `right`, and the rest.'
				},
				{
					name: 'offset',
					type: 'number',
					default: '4',
					description: 'The distance from the trigger, in pixels.'
				},
				{
					name: 'shouldFlip',
					type: 'boolean',
					default: 'true',
					description: 'Moves the panel to the other side when there is no room.'
				},
				{
					name: 'boundaryElement',
					type: 'Element | null',
					description: 'The element whose edges the panel keeps within.'
				},
				{
					name: 'flush',
					type: 'boolean',
					default: 'false',
					description:
						'No padding and no gap, for content that brings its own inset, such as an `Autocomplete.Root` or a list.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet'",
					default: "'auto'",
					description:
						'How the panel shows: `auto` is a sheet from the bottom of the screen on a phone, which a swipe down closes, and a popover elsewhere. `popover` and `sheet` force one. Decided as it opens.'
				},
				{
					name: 'sheetClass',
					type: 'string',
					description: "Classes for the sheet. `class` is the popover's."
				},
				{
					name: 'sheetFocus',
					type: 'HTMLElement | string | (() => HTMLElement | null | undefined)',
					description:
						'What takes the focus when it shows as a sheet, instead of the first control: a field focused there brings up the phone\'s keyboard over a panel opened to be read. An element that is not a control needs `tabindex="-1"`. `initialFocus` is for the popover.'
				},
				{
					name: 'nonModal',
					type: 'boolean',
					default: 'false',
					description:
						'Lets the page be used while the panel is open: the focus is not held, and the page scrolls.'
				},
				{
					name: 'shouldCloseOnEscape',
					type: 'boolean',
					default: 'true',
					description: 'Closes the panel on `Escape`.'
				},
				{
					name: 'shouldCloseOnInteractOutside',
					type: 'boolean',
					default: 'true',
					description: 'Closes the panel on a press outside it.'
				},
				{
					name: 'shouldCloseOnBlur',
					type: 'boolean',
					description: 'Closes the panel when the focus leaves it. On by default when `nonModal`.'
				},
				{
					name: 'initialFocus',
					type: 'HTMLElement | string | (() => HTMLElement | null | undefined)',
					description: 'The element, or its selector, that takes the focus first when modal.'
				}
			]
		},
		{
			part: 'Popover.Header',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description:
						'The title and the description, kept close together over what the panel holds.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the element.'
				}
			]
		},
		{
			part: 'Popover.Title',
			note: 'Plus every attribute of an `<h2>`.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description: 'The name of the panel. The content is labelled by it.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the element.'
				}
			]
		},
		{
			part: 'Popover.Description',
			note: 'Plus every attribute of a `<p>`.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description: 'A line read after the name. The content is described by it.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the element.'
				}
			]
		}
	]
};
