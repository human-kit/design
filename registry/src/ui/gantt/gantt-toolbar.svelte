<script lang="ts">
	import { ganttVariants } from './gantt-variants';
	import { cn } from '@registry/lib/utils';
	import type { HTMLAttributes } from 'svelte/elements';

	// The row over the chart: a title, the zoom and whatever else the app puts there.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = ganttVariants();
</script>

<!-- A container, so what it holds can change by the width of this row. -->
<div class={styles.toolbar({ class: cn('@container/toolbar', className) })} {...restProps}>
	{@render children?.()}
</div>
