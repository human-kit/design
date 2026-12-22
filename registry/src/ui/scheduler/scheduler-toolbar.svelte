<script lang="ts">
	import { schedulerVariants } from './scheduler-variants';
	import type { HTMLAttributes } from 'svelte/elements';

	// The row over the views: the dates, the arrows and whatever else the app puts there.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = schedulerVariants();
</script>

<div class={styles.toolbar({ class: className })} {...restProps}>{@render children?.()}</div>
