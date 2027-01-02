import type { ComponentDoc } from './types';
import { fieldSizeType, fieldVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Select from '$lib/components/ui/select';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' }
	];

	let value = $state<string | number | null>('ars');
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
		ways: {
			title: 'Ways to open',
			description:
				'`presentation` on `Select.Content` says where the options show. `popover`, under the field, is for a mouse and a short choice; `sheet`, from the bottom of the screen, for a thumb on a phone; `dialog`, in the middle of the screen over a dimmed page, for a phone or a dense screen when the choice deserves the whole attention. Left alone it is `auto`: the sheet on a phone, the popover elsewhere. Focus goes to the chosen row, which the list shows, and back to the trigger. With one value a choice closes it; with several it stays open until Done.'
		},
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
				'On a phone the options open in a sheet from the bottom of the screen, by default: `presentation` on `Select.Content` is `auto`, a sheet on a phone and the popover under the field elsewhere. The sheet has a bar with the name of the field and a Done button, and rows as tall as a field, the check at their end. A swipe down, a press outside and Escape close it as the popover closes. `presentation="popover"` keeps the popover on a phone too, as the second select here does; `presentation="sheet"` opens the sheet everywhere. Try it with the phone mode of your browser.'
		},
		'sheet-bar': {
			title: 'Your own sheet bar',
			description:
				'Among the options, `Select.SheetBar` replaces the bar of the sheet: `start` and `end` take a `Select.SheetAction` each, and the children the title, the name of the field when left out. Both actions close the sheet: `confirm` keeps the choice, `cancel` puts back the value the select had when the sheet opened. Give the root `closeOnSelect={false}`, so a choice waits for one of the two. `Select.SheetFooter` adds a footer under the list. They are drawn in the sheet only: in a popover, under a mouse, they draw nothing. Here `presentation="sheet"`, so the sheet opens under a mouse too.'
		},
		inline: {
			title: 'Inline',
			description:
				'`look="inline"` is a value in a line: at the end of a row of a settings list, or inside a sentence. It is as tall as its text, and the words before it name it: give the root `aria-labelledby` with their id, and inside a sentence `class="inline-block"`. With no `variant` it is the value and its chevron alone; `filled`, `outline`, `ghost` and `underline` mark it lightly. `look="button"` is the kit’s button instead, with its height and its box, for a toolbar or a dock.'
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
		'Give `presentation="dialog"` to a choice that should stop everything else, as the site a whole screen is about.',
		'Keep the default sheet on a phone for a select in a form. Give `presentation="popover"` to one in a toolbar or a filter, where the popover keeps the list beside what it changes.',
		'Keep the default bar of the sheet unless the choice must be confirmed: `Select.SheetBar` with Cancel and Done is for a value that changes something at once, as a price, where a wrong tap should be undone with one press.'
	],
	accessibility: [
		'The trigger is a native `<button>` with `role="combobox"` and `aria-haspopup="listbox"`. Its name is the label and then the value: "Currency, Argentine peso".',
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
					default: "'filled'",
					description:
						'The look of the field, the same as an input. With `look="button"` it names the button, `underline` the ghost one. With `look="inline"` it is the mark around the value: a soft grey, a hairline, a hover fill, or a line under the words; with none, no mark.'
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
						'A field among fields, a button for a toolbar, or `inline`: a value in a row or a sentence, as tall as the line.'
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
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet' | 'dialog'",
					default: "'auto'",
					description:
						'How the options show: `auto` is a sheet from the bottom of the screen on a phone (a coarse pointer on a screen 40rem wide or 30rem tall at most) and the popover elsewhere. `popover`, `sheet` and `dialog`, a panel in the middle of the screen, force one. Decided as the list opens.'
				},
				{
					name: 'sheet',
					type: "'touch' | 'always'",
					description:
						'Deprecated: use `presentation`. `always` is `presentation="sheet"`, and `touch` is the default `auto`.'
				},
				{
					name: 'sheetTitle',
					type: 'string',
					description:
						"The title of the sheet and of the dialog, and their name. The default is the text of `Select.Label`, or the root's `aria-label`."
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: "'Done'",
					description:
						'The words of the button that closes a sheet, or a dialog with several values. The `done` label sets it for every select.'
				},
				{
					name: 'sheetClass',
					type: 'string',
					description:
						"The class of the sheet. `class` is the popover's: a width set for the popover would squeeze the sheet."
				},
				{
					name: 'dialogClass',
					type: 'string',
					description: 'The class of the dialog, as a width of its own.'
				},
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind the sheet and the dialog: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				},
				{
					name: 'listClass',
					type: 'string',
					description: 'The class of the list inside the popover.'
				},
				{
					name: 'children',
					type: 'Snippet | Snippet<[T]>',
					description:
						'The options, or with `items`, a snippet that draws one. Among the options written out, a `Select.SheetBar` and a `Select.SheetFooter`.'
				}
			]
		},
		{
			part: 'SheetBar',
			note: "Plus every attribute of a `<div>`. Write it among the options of `Select.Content`: it replaces the sheet's bar, and draws nothing in a popover. It is `Drawer.Bar`, with the same API: a fix to one reaches the other.",
			props: [
				{
					name: 'start',
					type: 'Snippet',
					description: 'The action at the start: the way out, as a `Select.SheetAction`.'
				},
				{
					name: 'end',
					type: 'Snippet',
					description:
						'The action at the end: the one that keeps, as a `Select.SheetAction` with `tone="confirm"`.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description:
						"The title, centred on the sheet, and the sheet's name. The default is the name of the field."
				}
			]
		},
		{
			part: 'SheetAction',
			note: 'Plus every attribute of a native `<button>`. In a `Select.SheetBar` or a `Select.SheetFooter`; it draws nothing in a popover. It is `Drawer.Action`, with `close` always on.',
			props: [
				{
					name: 'tone',
					type: "'cancel' | 'confirm'",
					default: "'cancel'",
					description:
						"Both close the sheet. `cancel`, in the muted ink, puts back the value the select had when the sheet opened; `confirm`, in the primary's ink and semibold, keeps the choice."
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The words of the action.'
				}
			]
		},
		{
			part: 'SheetFooter',
			note: 'Plus every attribute of a `<div>`. Optional: write it among the options, and the sheet draws it under the list, as `Drawer.Footer`. It draws nothing in a popover.',
			props: [
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'Its buttons in a row from `sm` up, or stacked at every width.'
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
