<script lang="ts">
	import { getSchedulerShell } from './context';
	import Pager from './scheduler-pager.svelte';
	import { schedulerVariants } from './scheduler-variants';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.MonthGrid>, 'class'> & {
		class?: string;
	};

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const shell = getSchedulerShell();
	const styles = schedulerVariants();
	const grid = $derived(
		styles.monthGrid({ class: ['[touch-action:pan-y_pinch-zoom]!', className] })
	);
</script>

<Pager shown={shell().view === 'month'}>
	<SchedulerPrimitive.MonthGrid bind:element class={grid} {...restProps} />
	{#snippet neighbour()}
		<SchedulerPrimitive.MonthGrid
			class="{grid} [&_[data-scheduler-weekdays]]:invisible"
			{...restProps}
			id={undefined}
		/>
	{/snippet}
</Pager>
