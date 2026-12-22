<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.TriggerToday>, 'class'> & {
		class?: string;
	};

	let { class: className, ...restProps }: Props = $props();
</script>

<SchedulerPrimitive.TriggerToday
	class={buttonVariants({ variant: 'outline', class: className })}
	{...restProps}
/>
