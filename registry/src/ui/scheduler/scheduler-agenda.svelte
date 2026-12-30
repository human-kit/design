<script lang="ts">
	import { getSchedulerShell } from './context';
	import { schedulerVariants } from './scheduler-variants';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.Agenda>, 'class'> & { class?: string };

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const shell = getSchedulerShell();
	const styles = schedulerVariants();
	const shown = $derived(shell().view === 'agenda');
</script>

<div
	class={shown ? 'relative flex min-h-0 min-w-0 flex-col' : 'contents'}
	data-scheduler-host={shown ? '' : undefined}
>
	<SchedulerPrimitive.Agenda
		bind:element
		class={styles.agenda({ class: className })}
		{...restProps}
	/>
</div>
