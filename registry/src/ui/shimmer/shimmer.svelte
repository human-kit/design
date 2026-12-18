<script lang="ts">
	import { Shimmer as ShimmerPrimitive } from '@human-kit/ui/shimmer';
	import type { ComponentProps } from 'svelte';
	import { SHIMMER_DURATION, shimmerVariants, type ShimmerSize } from './shimmer-variants';

	type Props = ComponentProps<typeof ShimmerPrimitive.Root> & {
		/** The type of the line: `sm` beside small text, `lg` alone over an empty area. */
		size?: ShimmerSize;
	};

	let {
		size = 'default',
		duration = SHIMMER_DURATION,
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: Props = $props();

	const styles = $derived(shimmerVariants({ size }));
</script>

<!--
	A live region of its own: a change of its words is read once. It is not `aria-busy`, which
	would hold those changes back: that goes on the region the work fills.
-->
<ShimmerPrimitive.Root
	bind:element
	{duration}
	class={styles.root({ class: className })}
	{...restProps}
>
	{@render children?.()}
</ShimmerPrimitive.Root>
