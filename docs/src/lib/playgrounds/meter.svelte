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
		{ type: 'choice', name: 'size', options: ['sm', 'default'], default: 'default', when: isBar },
		{
			type: 'choice',
			name: 'circleSize',
			title: 'Size',
			options: ['sm', 'default', 'lg', 'xl'],
			default: 'xl',
			when: isCircle
		},
		{ type: 'choice', name: 'value', options: ['10', '42', '80', '94'], default: '80' },
		// Less is better, as with storage: the bounds the playground sets when it judges.
		{ type: 'boolean', name: 'thresholds', default: true },
		{
			type: 'choice',
			name: 'segments',
			options: ['none', '4', '10'],
			default: 'none',
			labels: { none: 'None' },
			when: isBar
		},
		{ type: 'text', name: 'label', default: 'Storage used' },
		{ type: 'boolean', name: 'showValue', default: true }
	];
</script>

<script lang="ts">
	import * as Meter from '@registry/ui/meter';
	import { type ProgressCircleSize, type ProgressSize } from '@registry/ui/progress';
	import Playground from '$lib/playground/playground.svelte';

	function code(values: Values) {
		const circle = isCircle(values);
		const part = circle ? 'Meter.Circle' : 'Meter.Root';
		const name = values.label ? ` label="${values.label}"` : ' aria-label="Storage used"';
		const sizeValue = circle ? values.circleSize : values.size;
		const size = sizeValue !== 'default' ? ` size="${sizeValue}"` : '';
		const bounds = values.thresholds ? ' low={60} high={90} optimum={0}' : '';
		const segments = !circle && values.segments !== 'none' ? ` segments={${values.segments}}` : '';
		const showValue = values.showValue ? '' : ' showValue={false}';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Meter from '$lib/components/ui/meter';
</${'script'}>

<${part}${name} value={${values.value}}${bounds}${size}${segments}${showValue} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const label = (values.label as string) || undefined}
		{@const ariaLabel = values.label ? undefined : 'Storage used'}
		{@const bounds = values.thresholds ? { low: 60, high: 90, optimum: 0 } : {}}
		{#if isCircle(values)}
			<Meter.Circle
				{label}
				aria-label={ariaLabel}
				value={Number(values.value)}
				{...bounds}
				size={values.circleSize as ProgressCircleSize}
				showValue={values.showValue as boolean}
			/>
		{:else}
			<div class="w-72">
				<Meter.Root
					{label}
					aria-label={ariaLabel}
					value={Number(values.value)}
					{...bounds}
					size={values.size as ProgressSize}
					segments={values.segments === 'none' ? undefined : Number(values.segments)}
					showValue={values.showValue as boolean}
				/>
			</div>
		{/if}
	{/snippet}
</Playground>
