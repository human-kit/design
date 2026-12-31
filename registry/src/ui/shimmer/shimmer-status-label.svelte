<script lang="ts">
	import { useShimmerContext } from '@human-kit/ui/shimmer';
	import { play, snapshot, type MorphSnapshot } from '@registry/ui/morph';
	import { shimmerVariants } from './shimmer-variants';
	import { joinCrossfade } from './shimmer-settle';

	type Props = { label: string };

	let { label }: Props = $props();

	const shimmer = useShimmerContext('Shimmer.Status');
	const styles = shimmerVariants();

	let element = $state<HTMLSpanElement | null>(null);
	/** The Shimmer's root: the line whose parts ease when a label changes. */
	let line: HTMLElement | null = null;
	let before: MorphSnapshot | null = null;

	$effect.pre(() => {
		void label;
		before = line ? snapshot(line) : null;
	});

	$effect(() => {
		void label;
		if (!line) {
			line = element?.closest<HTMLElement>('[data-shimmer-root]') ?? null;
			return;
		}
		// On again, the first label arrives as the last one fades out: it joins that crossfade, so
		// the two never show at once. Otherwise it comes in through the Morph.
		if (before && !(element && joinCrossfade(line, element))) play(line, before);
		before = null;
	});
</script>

{#key label}
	<span
		bind:this={element}
		class={styles.label()}
		data-text={label}
		dir="auto"
		data-shimmer-label
		data-active={shimmer.active || undefined}
		data-settled={shimmer.settled || undefined}
		data-reduced-motion={shimmer.reducedMotion || undefined}>{label}</span
	>
{/key}
