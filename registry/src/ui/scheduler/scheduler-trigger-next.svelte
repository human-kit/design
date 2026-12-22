<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.TriggerNext>, 'class'> & {
		class?: string;
	};

	let { class: className, children, ...restProps }: Props = $props();
</script>

<SchedulerPrimitive.TriggerNext
	class={buttonVariants({ variant: 'ghost', size: 'icon', class: ['rtl:-scale-x-100', className] })}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ChevronRight aria-hidden="true" />{/if}
</SchedulerPrimitive.TriggerNext>
