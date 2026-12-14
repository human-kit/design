import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Select from '$lib/components/ui/select';

	const currencies = [
		{ id: 'cop', label: 'Colombian peso' },
		{ id: 'usd', label: 'US dollar' }
	];

	let value = $state<string | number | null>('cop');
</${'script'}>

<Select.Root bind:value items={currencies}>
	<Select.Label>Currency</Select.Label>
	<Select.Trigger />
	<Select.Content>
		{#each currencies as currency (currency.id)}
			<Select.Item id={currency.id}>{currency.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		placeholder: {
			title: 'Placeholder and disabled options',
			description:
				'With no value, the trigger shows `placeholder` in a fainter ink. `disabledKeys` keeps an option in the list, but the user cannot choose it.'
		},
		field: {
			title: 'In a field',
			description:
				'Inside a `Field.Root`, spread the control it hands you on `Select.Root`: the label of the field names the select, and its error describes it and turns the ring red. Leave out `Select.Label` then.'
		},
		sheet: {
			title: 'A sheet on a phone',
			description:
				'`sheet="touch"` on `Select.Content` opens the options in a sheet from the bottom of the screen on a touch device, and in the popover under a mouse. The sheet has a bar with the name of the field and a Done button, and rows as tall as a field, the check at their end. A swipe down, a press outside and Escape close it as the popover closes. Opt in for a form on a phone, where the popover would cover the next field. Try it with the phone mode of your browser.'
		},
		native: {
			title: 'The native picker',
			description:
				"`native` on `Select.Trigger` opens the options in the picker of the device: the wheel of iOS, the sheet of Android. `touch` does so on a touch device only and keeps the kit's list under a mouse, `always` everywhere, where a mouse gets the browser's own list and `Select.Content` can be left out. The trigger looks the same, and the value, the `name`, the form and `disabled` stay the root's. It needs `items` on the root and the single mode. Menus have no native counterpart on the web: a menu cannot open the device's picker."
		},
		virtualized: {
			title: 'A long list',
			description:
				"For thousands of options, give the array as `items` to the root and to `Select.Content`, a snippet that draws one option, and `virtualizer`: the list draws only the rows near its viewport. Rows are one height, the `rowHeight` it is told: 24px, 36 on a touch device, thus read it once the page mounts with `densityHeight('--row-height', 24)` from the density lib. It opens centred on the chosen option, and Home, End, Page Up, Page Down and typing a code reach every option."
		}
	},
	guidelines: [
		'Use a select to pick one value from a short, fixed list. For a long list, or one the user searches, use a combobox.',
		'For two or three options the user should see at once, use a radio group or a toggle group.',
		'Pass `items` to the root: the trigger reads the text of the value from it while the list is closed and its options are not on the page.',
		'Give the trigger the `variant` and `size` of the inputs beside it, so the form reads as one.',
		'Use `look="button"` in a toolbar or a dock, where the trigger sits among buttons, not fields.',
		'Use `look="inline"` at the end of a row of a settings list: the value alone, with its chevron, named by the row.',
		"Use `native` when the options are plain words and the phone's own picker is what people expect, as in a long form. Keep the kit's list when an option needs more than its text, or the sheet when the select should look the same on every phone.",
		'Give `sheet="touch"` to a select in a form that people fill on a phone. Leave it off in a toolbar or a filter, where the popover keeps the list beside what it changes.'
	],
	accessibility: [
		'The trigger is a native `<button>` with `role="combobox"` and `aria-haspopup="listbox"`. Its name is the label and then the value: "Currency, Colombian peso".',
		'`Select.Label` is a `<label>` for the trigger: a click on it focuses the trigger, as the label of a native select does. Without one, give `aria-label` on the root.',
		'On the trigger, `ArrowDown`, `ArrowUp`, `Enter` and `Space` open the list on the chosen option. A typed letter opens it on the first option that starts with it.',
		'In the list, the arrows move, `Home` and `End` jump to the ends, typing searches, and `Enter` or `Space` chooses. `Escape` closes it with no change, and the focus goes back to the trigger.',
		'`required`, `readonly` and `invalid` reach the trigger as `aria-required`, `aria-readonly` and `aria-invalid`.'
	],
	api: [
		{
			part: 'Root',
			note: 'Plus every attribute of a `<div>`. The root holds the state and has no look of its own. `Select.Label` has no props of its own: it takes those of a `<label>` but `for`, which points at the trigger.',
			props: [
				{
					name: 'value',
					type: 'SelectKey | null | SelectKey[]',
					description: 'The chosen key, or the keys in the multiple mode. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'SelectKey | null | SelectKey[]',
					description: 'The choice at the start, when you give no `value`.'
				},
				{
					name: 'onChange',
					type: '(value: SelectKey | null | SelectKey[]) => void',
					description: 'Called when the choice changes.'
				},
				{
					name: 'items',
					type: 'T[]',
					description:
						'The options, each with a key in `id` or `value` and a text in `textValue`, `label` or `name`. The trigger reads its text from them.'
				},
				{
					name: 'placeholder',
					type: 'string',
					description: 'The text of the trigger while nothing is chosen.'
				},
				{
					name: 'selectionMode',
					type: "'single' | 'multiple'",
					default: "'single'",
					description: 'One option, or more than one.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description:
						'Closes the list after a choice. `true` in the single mode, `false` in the multiple one.'
				},
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the list is open. Bindable.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean, details: SelectOpenChangeDetails) => void',
					description:
						'Called when the list opens or closes, with the reason. `details.cancel()` refuses it.'
				},
				{
					name: 'disabledKeys',
					type: 'Iterable<SelectKey>',
					description: 'The options the user cannot choose.'
				},
				{
					name: 'loop',
					type: 'boolean',
					description: 'The arrows go on from the last option to the first, and back.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					description: 'Turns the select off.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					description: 'Keeps the trigger in the tab order, but the list does not open.'
				},
				{
					name: 'required',
					type: 'boolean',
					description: 'The form needs a value.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					description: 'Marks the value as wrong: the ring turns red.'
				},
				{
					name: 'name',
					type: 'string',
					description:
						'The name the form submits the value with. Without it, the form does not send it.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the select, when there is no `Select.Label`.'
				}
			]
		},
		{
			part: 'Trigger',
			note: 'Plus every attribute of a native `<button>`, but the ARIA ones the select sets.',
			props: [
				{
					name: 'variant',
					type: fieldVariantType,
					default: "'default'",
					description:
						'The look of the field, the same as an input. With `look="button"`, the button of the same weight: `default` is the outline button, `filled` the filled one, `ghost` and `underline` the ghost one.'
				},
				{
					name: 'size',
					type: fieldSizeType,
					default: "'default'",
					description:
						'The height, the same as an input. A large one takes the width of its column.'
				},
				{
					name: 'look',
					type: "'field' | 'button' | 'inline'",
					default: "'field'",
					description:
						'A field among fields, a button for a toolbar, or `inline`: the value alone in the muted ink with its chevron, for the end of a row of a settings list.'
				},
				{
					name: 'native',
					type: "'touch' | 'always'",
					description:
						"Opens the picker of the device instead of the kit's list: a real `<select>`, drawn as the trigger. `touch` on a touch device only, `always` everywhere. Needs `items` on the root. Off by default."
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The content of the trigger. The default is the chosen value.'
				}
			]
		},
		{
			part: 'Content',
			note: 'Plus the props of the popover, as `placement`.',
			props: [
				{
					name: 'offset',
					type: 'number',
					default: '4',
					description: 'The gap between the trigger and the list, in px.'
				},
				{
					name: 'sheet',
					type: "'touch' | 'always'",
					description:
						'Opens the options in a sheet from the bottom of the screen: `touch` on a touch device only (a coarse pointer, or `data-density="touch"`), `always` everywhere. Off by default.'
				},
				{
					name: 'sheetTitle',
					type: 'string',
					description:
						"The title of the sheet. The default is the text of `Select.Label`, or the root's `aria-label`."
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: "'Done'",
					description:
						'The words of the button that closes the sheet. The `done` label sets it for every select.'
				},
				{
					name: 'listClass',
					type: 'string',
					description: 'The class of the list inside the popover.'
				}
			]
		},
		{
			part: 'Item',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'id',
					type: 'string | number',
					description: 'The key of the option, the one `value` holds.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text that typing matches, when the content is not plain text.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					description: 'The user cannot choose it.'
				}
			]
		},
		{
			part: 'Value',
			note: 'Plus every attribute of a `<span>`. The trigger draws one when you give it no content.',
			props: [
				{
					name: 'placeholder',
					type: 'string',
					description: 'The text while nothing is chosen, in place of the one of the root.'
				},
				{
					name: 'children',
					type: 'Snippet<[SelectValueRenderState]>',
					description: 'Your own content, given `value`, `label` and `placeholder`.'
				}
			]
		}
	]
};
