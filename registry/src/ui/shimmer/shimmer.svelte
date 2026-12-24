<script lang="ts">
	import { Shimmer as ShimmerPrimitive } from '@human-kit/ui/shimmer';
	import type { ComponentProps } from 'svelte';
	import { SHIMMER_DURATION, shimmerVariants, type ShimmerSize } from './shimmer-variants';
	import { captureParts, crossfadeParts, runOutPasses, type Part } from './shimmer-settle';

	type Props = ComponentProps<typeof ShimmerPrimitive.Root> & {
		/** The type of the line: `sm` beside small text, `lg` alone over an empty area. */
		size?: ShimmerSize;
	};

	let {
		size = 'default',
		active = true,
		duration = SHIMMER_DURATION,
		class: className,
		element = $bindable(null),
		children,
		...restProps
	}: Props = $props();

	const styles = $derived(shimmerVariants({ size }));

	// The turn of `active` is a calm crossfade, not a cut: the line is read before the change
	// ("Thinking" still drawn), fades out as it was and fades in finished (see shimmer-settle.ts).
	// svelte-ignore state_referenced_locally
	let was = active;
	let parts: Part[] = [];
	let runOut: Animation | undefined;

	$effect.pre(() => {
		const now = active;
		if (now === was || !element) return;
		parts = captureParts(element);
	});

	$effect(() => {
		const now = active;
		if (now === was) return;
		was = now;
		runOut?.cancel();
		if (!element) return;
		crossfadeParts(element, parts);
		runOut = runOutPasses(element, now);
		parts = [];
	});

	$effect(() => () => runOut?.cancel());
</script>

<!--
	A live region of its own: a change of its words is read once. It is not `aria-busy`, which
	would hold those changes back: that goes on the region the work fills.
-->
<ShimmerPrimitive.Root
	bind:element
	{active}
	{duration}
	class={styles.root({ class: className })}
	{...restProps}
>
	{@render children?.()}
</ShimmerPrimitive.Root>
