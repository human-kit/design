<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['single', 'range'],
			default: 'single'
		},
		{
			type: 'choice',
			name: 'visibleMonths',
			options: ['1', '2'],
			default: '1',
			labels: { '1': 'One month', '2': 'Two months' }
		},
		{
			type: 'choice',
			name: 'weekdayStyle',
			options: ['narrow', 'short', 'long'],
			default: 'short'
		},
		{ type: 'boolean', name: 'showOutsideDays', default: false },
		{ type: 'boolean', name: 'disabled', default: false },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Calendar from '@registry/ui/calendar';
	import { type CalendarVariant } from '@registry/ui/calendar';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const DAY = '2026-11-20';
	const RANGE = { start: '2026-11-10', end: '2026-11-19' };

	function code(values: Values) {
		const range = values.selectionMode === 'range';
		const state = range
			? `let value = $state({ start: '${RANGE.start}', end: '${RANGE.end}' });`
			: `let value = $state<string | null>('${DAY}');`;
		// The prop takes a number, which the panel holds as text.
		const months = values.visibleMonths === '1' ? '' : ` visibleMonths={${values.visibleMonths}}`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Calendar from '$lib/components/ui/calendar';

	${state}
</${'script'}>

<Calendar.Root aria-label="${range ? 'Treatment dates' : 'Appointment day'}"${props(values, controls, ['visibleMonths'])}${months} bind:value />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const shared = {
			variant: values.variant as CalendarVariant,
			visibleMonths: Number(values.visibleMonths),
			weekdayStyle: values.weekdayStyle as 'narrow' | 'short' | 'long',
			showOutsideDays: values.showOutsideDays as boolean,
			disabled: values.disabled as boolean,
			readonly: values.readonly as boolean
		}}
		<!-- One branch per mode: a day and a range are values of different shapes. -->
		{#if values.selectionMode === 'range'}
			<Calendar.Root
				aria-label="Treatment dates"
				selectionMode="range"
				defaultValue={RANGE}
				{...shared}
			/>
		{:else}
			<Calendar.Root aria-label="Appointment day" defaultValue={DAY} {...shared} />
		{/if}
	{/snippet}
</Playground>
