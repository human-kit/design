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
		sortDescriptor = $bindable(),
		onSortChange,
		class: className,
		...restProps
	}: Props = $props();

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

	// A ghost paints no ground of its own: it marks when rows have scrolled under its header, and
	// when its columns overflow, so the two paint one only then.
	$effect(() => {
		const box = frame;
		if (!box || variant !== 'ghost') return;
		const mark = () => {
			box.toggleAttribute('data-stuck', box.scrollTop > 0);
			box.toggleAttribute('data-overflow-x', box.scrollWidth > box.clientWidth);
		};
		const sizes = new ResizeObserver(mark);
		sizes.observe(box);
		if (box.firstElementChild) sizes.observe(box.firstElementChild);
		box.addEventListener('scroll', mark, { passive: true });
		return () => {
			sizes.disconnect();
			box.removeEventListener('scroll', mark);
			box.removeAttribute('data-stuck');
			box.removeAttribute('data-overflow-x');
		};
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
