<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import ZoomOutIcon from '@lucide/svelte/icons/zoom-out';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof GanttPrimitive.TriggerZoomOut>, 'class'> & {
		class?: string;
	};

	let { class: className, children, ...restProps }: Props = $props();
</script>

<GanttPrimitive.TriggerZoomOut
	class={buttonVariants({ variant: 'ghost', size: 'icon', class: className })}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ZoomOutIcon aria-hidden="true" />{/if}
</GanttPrimitive.TriggerZoomOut>
