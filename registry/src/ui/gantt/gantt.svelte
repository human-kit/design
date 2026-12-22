<script lang="ts" generics="T extends GanttTask = GanttTask, R extends GanttRow = GanttRow">
	import { setGanttClasses } from './context';
	import { ganttClasses, ganttVariants, type GanttVariant } from './gantt-variants';
	import type { GanttTask } from './types';
	import { cn } from '@registry/lib/utils';
	import { Gantt as GanttPrimitive } from '@human-kit/ui/gantt';
	import type { GanttClasses, GanttRootProps, GanttRow } from '@human-kit/ui/gantt';

	type Props = Omit<GanttRootProps<T, R>, 'class' | 'classes'> & {
		class?: string;
		classes?: GanttClasses;
		variant?: GanttVariant;
	};

	let {
		variant = 'outline',
		class: className,
		classes,
		tasks = $bindable([]),
		scale = $bindable('day'),
		expandedKeys = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();

	setGanttClasses(() => classes);

	// The primitive joins classes without merging them, so a consumer's are merged here. A bar and
	// a toggle merge on their own part, where a class of that part has to win too.
	const merged = $derived.by(() => {
		const result: GanttClasses = {};
		for (const [key, value] of Object.entries(ganttClasses)) {
			const name = key as keyof GanttClasses;
			if (name !== 'bar' && name !== 'toggle') result[name] = cn(value, classes?.[name]);
		}
		return result;
	});
	const styles = $derived(ganttVariants({ variant }));
</script>

<GanttPrimitive.Root
	bind:tasks
	bind:scale
	bind:expandedKeys
	bind:element
	class={styles.root({ class: className })}
	classes={merged}
	{...restProps}
/>
