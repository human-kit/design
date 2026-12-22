<script lang="ts">
	import { schedulerVariants } from './scheduler-variants';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.TimeGrid>, 'class'> & {
		class?: string;
	};

	let { class: className, ...restProps }: Props = $props();

	const styles = schedulerVariants();
</script>

<SchedulerPrimitive.TimeGrid class={styles.timeGrid({ class: className })} {...restProps} />
