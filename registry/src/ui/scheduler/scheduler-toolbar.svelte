<script lang="ts">
	import { schedulerVariants } from './scheduler-variants';
	import { cn } from '@registry/lib/utils';
	import type { HTMLAttributes } from 'svelte/elements';

	// The row over the views: the dates, the arrows and whatever else the app puts there.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = schedulerVariants();
</script>

<!-- A container, so the heading can shorten by the width of this row. -->
<div class={styles.toolbar({ class: cn('@container/toolbar', className) })} {...restProps}>
	{@render children?.()}
</div>
