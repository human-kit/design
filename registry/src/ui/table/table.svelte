<script lang="ts">
	import { Table as TablePrimitive } from '@human-kit/ui/table';
	import type { TableRootProps, TableSortDescriptor } from '@human-kit/ui/table';
	import { foldRows } from './fold-rows';
	import { tableVariants } from './styles';

	type Props = TableRootProps & {
		variant?: 'outline' | 'filled' | 'ghost';
		/** The class of the box around the table, which scrolls. */
		frameClass?: string;
	};

	let {
		variant = 'outline',
		frameClass,
		defaultSortDescriptor,
		// The wrapper holds the sort itself, starting from `defaultSortDescriptor`: left to the
		// primitive, a starting sort is dropped once the columns register.
		sortDescriptor = $bindable(),
		onSortChange,
		class: className,
		...restProps
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	if (sortDescriptor === undefined) sortDescriptor = defaultSortDescriptor;

	const styles = $derived(tableVariants({ variant }));

	// The primitive keeps the sort in a deep `$state` and compares the next one with what it
	// holds: handed a plain object twice, it compares its own proxy of the object with the object,
	// and Svelte warns that the two differ. Handed a proxy, it keeps that same proxy, and the two
	// are one.
	class SortProxy {
		value = $state<TableSortDescriptor | undefined>();
		constructor(descriptor: TableSortDescriptor | undefined) {
			this.value = descriptor && { ...descriptor };
		}
	}
	const forwardedSort = $derived(new SortProxy(sortDescriptor).value);

	// Rows that fold under another (`Table.Row fold`) ease in and out of the table.
	let frame = $state<HTMLDivElement | null>(null);
	$effect(() => {
		if (frame) return foldRows(frame);
	});
</script>

<!-- The box scrolls, so a wide table keeps its columns and the page keeps its width. -->
<div bind:this={frame} class={styles.frame({ class: frameClass })}>
	<TablePrimitive.Root
		sortDescriptor={forwardedSort}
		onSortChange={(next) => {
			sortDescriptor = next;
			onSortChange?.(next);
		}}
		class={styles.table({ class: className })}
		{...restProps}
	/>
</div>
