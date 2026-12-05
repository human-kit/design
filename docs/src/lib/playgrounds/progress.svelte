<script lang="ts" module>
	import type { Control, Values } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const isBar = (values: Values) => values.shape === 'bar';
	const isCircle = (values: Values) => values.shape === 'circle';

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'shape',
			options: ['bar', 'circle'],
			default: 'bar',
			labels: { bar: 'Bar', circle: 'Circle' }
		},
		// The two shapes have scales of their own, thus a size row for each.
		{ type: 'choice', name: 'size', options: ['sm', 'default'], default: 'default', when: isBar },
		{
			type: 'choice',
			name: 'circleSize',
			title: 'Size',
			options: ['sm', 'default', 'lg', 'xl'],
			default: 'xl',
			when: isCircle
		},
		{
			type: 'choice',
			name: 'tone',
			options: ['primary', 'success', 'warning', 'danger'],
			default: 'primary'
		},
		// Indeterminate is not a prop of its own: it is the value `null`, an end not yet known.
		{
			type: 'choice',
			name: 'value',
			options: ['0', '30', '62', '100', 'null'],
			default: '62',
			labels: { null: 'Indeterminate' }
		},
		{
			type: 'choice',
			name: 'segments',
			options: ['none', '4', '5'],
			default: 'none',
			labels: { none: 'None' },
			when: isBar
		},
		{ type: 'text', name: 'label', default: 'Exporting records' },
		{ type: 'boolean', name: 'showValue', default: true }
	];
</script>

<script lang="ts">
	import * as Progress from '@registry/ui/progress';
	import {
		type ProgressCircleSize,
		type ProgressSize,
		type ProgressTone
	} from '@registry/ui/progress';
	import Playground from '$lib/playground/playground.svelte';

	function code(values: Values) {
		const circle = isCircle(values);
		const part = circle ? 'Progress.Circle' : 'Progress.Root';
		const name = values.label ? ` label="${values.label}"` : ' aria-label="Exporting records"';
		const sizeValue = circle ? values.circleSize : values.size;
		const size = sizeValue !== 'default' ? ` size="${sizeValue}"` : '';
		const tone = values.tone !== 'primary' ? ` tone="${values.tone}"` : '';
		const segments = !circle && values.segments !== 'none' ? ` segments={${values.segments}}` : '';
		const showValue = values.showValue ? '' : ' showValue={false}';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Progress from '$lib/components/ui/progress';
</${'script'}>

<${part}${name} value={${values.value}}${size}${tone}${segments}${showValue} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const value = values.value === 'null' ? null : Number(values.value)}
		{@const label = (values.label as string) || undefined}
		{@const ariaLabel = values.label ? undefined : 'Exporting records'}
		{#if isCircle(values)}
			<Progress.Circle
				{label}
				aria-label={ariaLabel}
				{value}
				size={values.circleSize as ProgressCircleSize}
				tone={values.tone as ProgressTone}
				showValue={values.showValue as boolean}
			/>
		{:else}
			<div class="w-72">
				<Progress.Root
					{label}
					aria-label={ariaLabel}
					{value}
					size={values.size as ProgressSize}
					tone={values.tone as ProgressTone}
					segments={values.segments === 'none' ? undefined : Number(values.segments)}
					showValue={values.showValue as boolean}
				/>
			</div>
		{/if}
	{/snippet}
</Playground>
