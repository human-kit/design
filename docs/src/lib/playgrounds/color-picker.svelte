<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{ type: 'choice', name: 'fieldVariant', options: fieldVariants, default: 'filled' },
		{
			type: 'choice',
			name: 'format',
			options: ['hex', 'rgb', 'hsl', 'hsb'],
			default: 'hex'
		},
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'popover', 'sheet', 'dialog'],
			default: 'auto'
		},
		{ type: 'text', name: 'label', default: 'Calendar colour' },
		{ type: 'boolean', name: 'swatches', default: true },
		{ type: 'boolean', name: 'alpha', default: false },
		{ type: 'boolean', name: 'eyeDropper', default: true },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as ColorPicker from '@registry/ui/color-picker';
	import { type ColorPickerFieldVariant, type ColorPickerVariant } from '@registry/ui/color-picker';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const SWATCHES = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#64748b'];

	let colour = $state('#4f46e5');

	function code(values: Values) {
		const rest = props(values, controls, ['label', 'swatches']);
		const swatches = SWATCHES.map((swatch) => `'${swatch}'`).join(', ');
		// With the swatches the tag is too long for a line: one prop per line.
		const tag = `<ColorPicker.Root
	label="${values.label}"
	bind:value={colour}${rest.replaceAll(' ', '\n\t')}${
		values.swatches
			? `
	swatches={[${swatches}]}`
			: ''
	}
/>`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as ColorPicker from '$lib/components/ui/color-picker';

	let colour = $state('#4f46e5');
</${'script'}>

${tag}`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- No key: a new format or alpha makes the picker write the same colour in it again. -->
		<ColorPicker.Root
			bind:value={colour}
			presentation={values.presentation as 'auto' | 'popover' | 'sheet' | 'dialog'}
			label={values.label as string}
			format={values.format as 'hex' | 'rgb' | 'hsl' | 'hsb'}
			variant={values.variant as ColorPickerVariant}
			fieldVariant={values.fieldVariant as ColorPickerFieldVariant}
			swatches={values.swatches ? SWATCHES : undefined}
			alpha={values.alpha as boolean}
			eyeDropper={values.eyeDropper as boolean}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
