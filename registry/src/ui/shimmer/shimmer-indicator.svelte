<script lang="ts">
	import { useShimmerContext } from '@human-kit/ui/shimmer';
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import type { HTMLAttributes } from 'svelte/elements';
	import { shimmerVariants, type ShimmerIndicatorVariant } from './shimmer-variants';

	type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children'> & {
		class?: string;
		/**
		 * The mark: a dot that breathes at the pace of the sweep, or the kit's turning circle for a
		 * wait on a tool rather than a thought. Both rest as the still dot once the work settles.
		 */
		variant?: ShimmerIndicatorVariant;
	};

	let { variant = 'dot', class: className, ...restProps }: Props = $props();

	const shimmer = useShimmerContext('Shimmer.Indicator');
	const styles = shimmerVariants();
	const settled = $derived(shimmer.settled || undefined);
	const reduced = $derived(shimmer.reducedMotion || undefined);
</script>

<!-- Decoration: the words say what is going on. -->
<span
	aria-hidden="true"
	class={styles.indicator({ class: className })}
	data-shimmer-indicator={variant}
	data-settled={settled}
	{...restProps}
>
	{#if variant === 'spinner' && !settled}
		<LoaderCircle class={styles.spinner()} data-reduced-motion={reduced} />
	{:else}
		<span class={styles.dot()} data-settled={settled} data-reduced-motion={reduced}></span>
	{/if}
</span>
