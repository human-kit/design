<script lang="ts" generics="T extends GanttTask = GanttTask, R extends GanttRow = GanttRow">
	import { setGanttKit } from './context';
	import {
		ganttClasses,
		ganttVariants,
		groupedLabelHeader,
		narrowTitle,
		type GanttVariant
	} from './gantt-variants';
	import type { GanttTask } from './types';
	import { lift } from '@registry/lib/lift';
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
		rows,
		...restProps
	}: Props = $props();

	// From the data, not from the page: only the rows on the screen are there.
	const grouped = $derived((rows ?? tasks).some(({ parentId }) => parentId != null));

	setGanttKit({
		get classes() {
			return classes;
		},
		get grouped() {
			return grouped;
		},
		zoom(direction) {
			const all = (['hour', 'day', 'week', 'month', 'quarter', 'year'] as const).filter(
				(found) => !restProps.scales || restProps.scales.includes(found)
			);
			// The list goes from close to far: in is back along it.
			const next = all[all.indexOf(scale) - direction];
			if (!next) return;
			scale = next;
			restProps.onScaleChange?.(next);
		}
	});

	// The primitive joins classes without merging them, so a consumer's are merged here. A bar and
	// a toggle merge on their own part, where a class of that part has to win too.
	const merged = $derived.by(() => {
		const result: GanttClasses = {};
		for (const [key, value] of Object.entries(ganttClasses)) {
			const name = key as keyof GanttClasses;
			if (name !== 'bar' && name !== 'toggle') result[name] = cn(value, classes?.[name]);
		}
		result.labelHeader = cn(
			ganttClasses.labelHeader,
			grouped && groupedLabelHeader,
			classes?.labelHeader
		);
		result.barTitle = cn(
			ganttClasses.barTitle,
			narrowTitle[rows ? 'onDemand' : 'beside'],
			classes?.barTitle
		);
		return result;
	});
	const styles = $derived(ganttVariants({ variant }));
</script>

<GanttPrimitive.Root
	bind:tasks
	bind:scale
	bind:expandedKeys
	bind:element
	{rows}
	class={styles.root({ class: className })}
	classes={merged}
	{...restProps}
	{@attach lift({ item: '[data-gantt-bar]', key: 'data-task-id', resize: '[data-gantt-resize]' })}
/>
