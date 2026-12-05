<script lang="ts">
	import type { HTMLOlAttributes } from 'svelte/elements';
	import { setTimelineVariant, timelineVariants, type TimelineVariant } from './timeline-variants';

	type Props = Omit<HTMLOlAttributes, 'class'> & { class?: string; variant?: TimelineVariant };

	let { variant = 'ghost', class: className, children, ...restProps }: Props = $props();

	setTimelineVariant(() => variant);
	const styles = $derived(timelineVariants({ variant }));
</script>

<ol class={styles.root({ class: className })} {...restProps}>
	{@render children?.()}
</ol>
