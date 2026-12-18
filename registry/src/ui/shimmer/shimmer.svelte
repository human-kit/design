<script lang="ts">
	import { Shimmer as ShimmerPrimitive } from '@human-kit/ui/shimmer';
	import { play, snapshot, type MorphSnapshot } from '@registry/ui/morph';
	import type { ComponentProps } from 'svelte';
	import { SHIMMER_DURATION, shimmerVariants, type ShimmerSize } from './shimmer-variants';
	import {
		SETTLE_DURATION,
		SETTLE_EASING,
		captureTexts,
		crossfadeTexts,
		finishPasses,
		type TextPlace
	} from './shimmer-settle';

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

	// The turn of `active` is composed, not cut: the line is measured before the change ("Thinking"
	// still drawn), then its width eases through the Morph, the words crossfade and the passes in
	// progress run out. A turn back halfway starts from wherever all of that stands.
	// svelte-ignore state_referenced_locally
	let was = active;
	let line: MorphSnapshot | null = null;
	let texts: TextPlace[] = [];

	$effect.pre(() => {
		const now = active;
		if (now === was || !element) return;
		line = snapshot(element);
		texts = captureTexts(element);
	});

	$effect(() => {
		const now = active;
		if (now === was) return;
		was = now;
		if (!element) return;
		if (line) play(element, line, { duration: SETTLE_DURATION, easing: SETTLE_EASING });
		crossfadeTexts(element, texts);
		finishPasses(element, now);
		line = null;
		texts = [];
	});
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
