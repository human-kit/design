<script lang="ts">
	import { Table as TablePrimitive } from '@human-kit/ui/table';
	import type { TableRootProps, TableSortDescriptor } from '@human-kit/ui/table';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { setColumnNames } from './column-names';
	import { foldRows } from './fold-rows';
	import { scrollCue } from './scroll-cue';
	import { tableVariants } from './styles';

	type Props = TableRootProps & {
		variant?: 'outline' | 'filled' | 'ghost';
		/** The class of the box around the table, which scrolls. */
		frameClass?: string;
		/**
		 * Draws each row as a card of names and values instead of a line of columns: `true` always,
		 * `'narrow'` while the frame is under 30rem, as on a phone. Not for a virtualized body.
		 */
		stack?: boolean | 'narrow';
		/** Said before the names that sort, on a stacked table. */
		sortLabel?: string;
	};

	let {
		variant = 'outline',
		frameClass,
		stack = false,
		sortLabel = 'Sort by',
		sortDescriptor = $bindable(),
		onSortChange,
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(
		tableVariants({ variant, stack: stack === true ? 'always' : stack || 'never' })
	);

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

	setColumnNames(() => !!stack);

	// Where the table goes on, and the column that stays: see scroll-cue.ts.
	let overflows = $state(false);
	$effect(() => {
		if (frame) return scrollCue(frame, (next) => (overflows = next));
	});
</script>

<!-- The box scrolls, so a wide table keeps its columns and the page keeps its width. It is a row:
	a Scroll Edge stands at each side of the table, sticky, and softens what goes on past it. -->
<div
	bind:this={frame}
	data-table-frame
	class={styles.frame({ class: frameClass })}
	style:--table-sort-label={stack ? JSON.stringify(sortLabel) : undefined}
>
	{#if overflows}
		<ScrollEdge.Root side="left" wash="surface" class={styles.edgeLeft()} />
	{/if}
	<div class={styles.track()}>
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
	{#if overflows}
		<ScrollEdge.Root side="right" wash="surface" class={styles.edgeRight()} />
	{/if}
</div>
