<script lang="ts">
	import { getGanttClasses } from './context';
	import { ganttClasses } from './gantt-variants';
	import type { GanttTask } from './types';
	import { cn } from '@registry/lib/utils';
	import { badgeToneClass } from '@registry/ui/badge/badge-variants';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof GanttPrimitive.Bar>, 'class'> & { class?: string };

	let { item, class: className, ...restProps }: Props = $props();

	const read = getGanttClasses();
	const tone = $derived((item.task as GanttTask).tone ?? 'blue');
</script>

<GanttPrimitive.Bar
	{item}
	class={cn(ganttClasses.bar, badgeToneClass(tone, 'default'), read()?.bar, className)}
	{...restProps}
/>
