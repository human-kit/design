<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'view', options: ['week', 'day', 'month', 'agenda'], default: 'week' },
		{ type: 'choice', name: 'variant', options: ['outline', 'ghost'], default: 'outline' },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Scheduler from '@registry/ui/scheduler';
	import type { SchedulerVariant } from '@registry/ui/scheduler';
	import type { SchedulerView } from '@human-kit/ui/scheduler';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';
	import { events } from '../demos/scheduler/data';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Scheduler from '$lib/components/ui/scheduler';
</${'script'}>

<Scheduler.Root bind:events timeZone="America/Argentina/Buenos_Aires"${props(values, controls)}>
	<Scheduler.TimeGrid />
	<Scheduler.MonthGrid />
	<Scheduler.Agenda />
</Scheduler.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Scheduler.Root
			{events}
			view={values.view as SchedulerView}
			variant={values.variant as SchedulerVariant}
			readonly={values.readonly as boolean}
			date="2026-03-09"
			timeZone="America/Argentina/Buenos_Aires"
			firstDayOfWeek="mon"
			class="w-full min-w-0"
		>
			<Scheduler.TimeGrid class="h-80" />
			<Scheduler.MonthGrid maxEvents={2} />
			<Scheduler.Agenda class="max-h-80" />
		</Scheduler.Root>
	{/snippet}
</Playground>
