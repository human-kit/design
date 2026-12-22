<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof GanttPrimitive.TriggerToday>, 'class'> & {
		class?: string;
	};

	let { class: className, ...restProps }: Props = $props();
</script>

<GanttPrimitive.TriggerToday
	class={buttonVariants({ variant: 'outline', class: className })}
	{...restProps}
/>
