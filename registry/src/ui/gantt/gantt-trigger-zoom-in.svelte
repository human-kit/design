<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import ZoomInIcon from '@lucide/svelte/icons/zoom-in';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof GanttPrimitive.TriggerZoomIn>, 'class'> & {
		class?: string;
	};

	let { class: className, children, ...restProps }: Props = $props();
</script>

<GanttPrimitive.TriggerZoomIn
	class={buttonVariants({ variant: 'ghost', size: 'icon', class: className })}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ZoomInIcon aria-hidden="true" />{/if}
</GanttPrimitive.TriggerZoomIn>
