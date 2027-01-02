<script lang="ts">
	import { Table as TablePrimitive } from '@human-kit/ui/table';
	import type { TableRootProps, TableSortDescriptor } from '@human-kit/ui/table';
	import { foldRows } from './fold-rows';
	import { scrollCue } from './scroll-cue';
	import { stackLabels } from './stack-labels';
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
	};

	let {
		variant = 'outline',
		frameClass,
		stack = false,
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

	// Where the table goes on, and the column that stays: see scroll-cue.ts.
	$effect(() => {
		if (frame) return scrollCue(frame);
	});
	$effect(() => {
		if (frame && stack) return stackLabels(frame);
	});
</script>

<!-- The box scrolls, so a wide table keeps its columns and the page keeps its width. The track is
	as wide as the table, so the fade at the end can stand at the edge of what shows. -->
<div bind:this={frame} data-table-frame class={styles.frame({ class: frameClass })}>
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
		<span data-table-more class={styles.more()} aria-hidden="true"></span>
	</div>
</div>
