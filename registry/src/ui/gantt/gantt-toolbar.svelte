<script lang="ts">
	import { ganttVariants } from './gantt-variants';
	import type { HTMLAttributes } from 'svelte/elements';

	// The row over the chart: a title, the zoom and whatever else the app puts there.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = ganttVariants();
</script>

<div class={styles.toolbar({ class: className })} {...restProps}>{@render children?.()}</div>
