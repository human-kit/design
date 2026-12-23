<script lang="ts">
	import { getGanttKit } from './context';
	import * as Menu from '@registry/ui/menu';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';

	// Today and the zoom in one button, for a toolbar with no room for three. A pinch zooms too,
	// but not everyone can pinch.
	let { class: className, label = 'View options' }: { class?: string; label?: string } = $props();

	const kit = getGanttKit();
	let today = $state<HTMLSpanElement | null>(null);
</script>

<!-- The primitive keeps the way to today to its own button, so the menu presses it. -->
<span bind:this={today} class="hidden"><GanttPrimitive.TriggerToday /></span>
<Menu.Root>
	<Menu.Trigger variant="ghost" size="icon-sm" class={className} aria-label={label}>
		<Ellipsis aria-hidden="true" />
	</Menu.Trigger>
	<Menu.Content>
		<Menu.Item onAction={() => today?.querySelector('button')?.click()}>Today</Menu.Item>
		<Menu.Item onAction={() => kit?.zoom(1)}>Zoom in</Menu.Item>
		<Menu.Item onAction={() => kit?.zoom(-1)}>Zoom out</Menu.Item>
	</Menu.Content>
</Menu.Root>
