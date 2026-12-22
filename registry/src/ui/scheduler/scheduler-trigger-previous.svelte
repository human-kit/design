<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.TriggerPrevious>, 'class'> & {
		class?: string;
	};

	let { class: className, children, ...restProps }: Props = $props();
</script>

<SchedulerPrimitive.TriggerPrevious
	class={buttonVariants({ variant: 'ghost', size: 'icon', class: ['rtl:-scale-x-100', className] })}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ChevronLeft aria-hidden="true" />{/if}
</SchedulerPrimitive.TriggerPrevious>
