import { fieldVariantType } from '$lib/field-docs';
import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as ColorPicker from '$lib/components/ui/color-picker';

	let colour = $state('#4f46e5');
</${'script'}>

<ColorPicker.Root label="Calendar colour" bind:value={colour} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		ways: {
			title: 'Ways to open',
			description:
				'`presentation` puts the picker behind a field with the colour. `popover`, under the field, is for a mouse; `sheet`, from the bottom of the screen, gives a thumb a taller square; `dialog`, in the middle of a dimmed page, is for a phone or a dense screen. Left alone it is `auto`: the picker drawn on the page, with no field. A colour is tried and not chosen once, so the sheet and the dialog stay until `Done`.'
		}
	},
	guidelines: [
		'Use the colour picker when any colour is a fair answer: a calendar, a tag, a brand. When only a few colours are allowed, give them as `swatches`, or offer them alone in a radio group.',
		'Give `swatches` with the colours the product already uses, so most people take one with a press and the screen stays in tune.',
		'Turn `alpha` on only when a see-through colour means something where it is used. The value then carries a fourth number, which not every consumer reads.',
		'Leave `eyeDropper` on: a browser without one gets no button, and one with it lets people match a colour on the screen.',
		'Pick the `format` that the code storing the colour expects. Hex is the default and the shortest to store.'
	],
	accessibility: [
		'The root is a `role="group"` named by `label`. Without a label, give it an `aria-label`.',
		'The square holds two native sliders, one for saturation and one for brightness, each named and with a value a screen reader reads aloud. The hue and alpha strips are a native slider each.',
		'The arrows step, Shift with an arrow or Page Up and Page Down take a large step, and Home and End go to the ends. The horizontal arrows follow the text direction.',
		'The hex field reads what was typed at Enter or when the focus leaves. Text that names no colour goes back to the current one.',
		'The swatches are a `role="listbox"`: one swatch is in the tab order, the arrows move between them, and Enter or Space takes the colour.',
		'The eye dropper button is named "Pick a colour from the screen", and it is not drawn where the browser cannot pick.'
	],
	api: [
		{
			part: 'ColorPicker.Root',
			note: 'Plus every attribute of a `<div>` but `role`.',
			props: [
				{
					name: 'value',
					type: 'string',
					default: "'#4f46e5'",
					description: 'The colour, as text in the `format`. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string',
					description: 'The colour at the start, when no `value` is bound.'
				},
				{
					name: 'onChange',
					type: '(value: string, details: ColorPickerChangeDetails) => void',
					description: 'Runs on each change, every move of a drag included.'
				},
				{
					name: 'onChangeEnd',
					type: '(value: string, details: ColorPickerChangeDetails) => void',
					description:
						'Runs when a run of changes ends: a key released, a drag let go. For work too heavy to run on each move.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The name over the picker.'
				},
				{
					name: 'swatches',
					type: 'string[]',
					description: 'Colours to take with one press, under the field.'
				},
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'ghost'",
					default: "'outline'",
					description:
						'On a card of its own, on a soft grey, or with no card, inside a popover or a panel.'
				},
				{
					name: 'fieldVariant',
					type: fieldVariantType,
					default: "'filled'",
					description: 'The look of the field the colour is typed in, as any field of the kit.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet' | 'dialog'",
					default: "'auto'",
					description:
						'Where the picker shows: `auto` draws it on the page; the others draw a field with the colour, which opens it as a popover under the field, a sheet from the bottom of the screen or a dialog in the middle of it.'
				},
				{
					name: 'sheetTitle',
					type: 'string',
					description: 'The title of the sheet and of the dialog. The default is the label.'
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: 'labels.done',
					description: 'The words of the button that closes the sheet and the dialog.'
				},
				{
					name: 'sheetClass',
					type: 'string',
					description: 'The class of the sheet.'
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
					name: 'eyeDropper',
					type: 'boolean',
					default: 'true',
					description: 'The button that takes a colour from the screen, where the browser has one.'
				},
				{
					name: 'alpha',
					type: 'boolean',
					default: 'false',
					description: 'Adds an alpha strip and keeps the alpha in the value.'
				},
				{
					name: 'format',
					type: "'hex' | 'rgb' | 'hsl' | 'hsb'",
					default: "'hex'",
					description: 'The text format of the value.'
				},
				{
					name: 'invalid',
					type: 'boolean',
					default: 'false',
					description:
						'Marks the colour as refused: the label turns red and each control gets `aria-invalid`.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns every control off and takes it out of the tab order.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the controls in the tab order, but the colour does not change.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'The name of the hidden input that carries the colour in a form.'
				},
				{
					name: 'form',
					type: 'string',
					description:
						'The id of the form that the hidden input belongs to, when the picker is outside it.'
				}
			]
		}
	]
};
