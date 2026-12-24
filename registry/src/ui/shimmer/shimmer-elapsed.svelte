<script lang="ts">
	import { Shimmer as ShimmerPrimitive } from '@human-kit/ui/shimmer';
	import type { ComponentProps } from 'svelte';
	import { shimmerVariants } from './shimmer-variants';

	let {
		class: className,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ShimmerPrimitive.Elapsed> = $props();

	const styles = shimmerVariants();
</script>

<!-- Hidden from a screen reader while it counts: only the last value is read, once. -->
<ShimmerPrimitive.Elapsed
	bind:element
	class={styles.elapsed({ class: className })}
	{...restProps}
/>
