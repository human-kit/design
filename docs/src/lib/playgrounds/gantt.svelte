<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'scale', options: ['day', 'week', 'month'], default: 'day' },
		{ type: 'choice', name: 'variant', options: ['outline', 'ghost'], default: 'outline' },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Gantt from '@registry/ui/gantt';
	import type { GanttVariant } from '@registry/ui/gantt';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';
	import { dependencies, tasks } from '../demos/gantt/data';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Gantt from '$lib/components/ui/gantt';
</${'script'}>

<Gantt.Root bind:tasks {dependencies}${props(values, controls)}>
	<Gantt.Chart />
</Gantt.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Gantt.Root
			{tasks}
			{dependencies}
			defaultDate="2026-03-02"
			scale={values.scale as 'day' | 'week' | 'month'}
			variant={values.variant as GanttVariant}
			readonly={values.readonly as boolean}
			class="w-full min-w-0"
		>
			<Gantt.Chart class="max-h-80" />
		</Gantt.Root>
	{/snippet}
</Playground>
