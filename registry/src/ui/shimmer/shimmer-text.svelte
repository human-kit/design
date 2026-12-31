<script lang="ts">
	import { Shimmer as ShimmerPrimitive } from '@human-kit/ui/shimmer';
	import type { ComponentProps } from 'svelte';
	import { shimmerVariants } from './shimmer-variants';

	let {
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: ComponentProps<typeof ShimmerPrimitive.Text> = $props();

	const styles = shimmerVariants();
</script>

<!-- The primitive copies the words into `data-text`, which the sweep's `::after` draws again.
	Their own direction: words too long for the line are cut at their end on every page. -->
<ShimmerPrimitive.Text
	bind:element
	class={styles.text({ class: className })}
	dir="auto"
	{...restProps}
>
	{@render children?.()}
</ShimmerPrimitive.Text>
