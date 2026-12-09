<script lang="ts" module>
	import { cn, tv } from '@registry/lib/utils';
	import { badgeVariants } from '@registry/ui/badge';

	/**
	 * Items on one line, as many as fit; the rest counted in a chip at the end. With `getLabel`,
	 * the chip is a button whose tooltip names what it hides, so the hidden items stay one press
	 * or one hover away.
	 */
	export const overflowRowVariants = tv({
		slots: {
			// The primitive clips the row sideways, which would cut the chips' edges and the focus halo
			// at its ends: 4px of padding holds them, and as much negative margin keeps the row in line.
			root: '-mx-1 flex min-w-0 items-center gap-1 px-1',
			// The plain badge, the count in muted ink: it reads as one more item of the row.
			more: cn(
				badgeVariants({ variant: 'outline', dot: false }),
				'text-ink-muted tabular-nums outline-hidden transition-[color,box-shadow] duration-150 ease-out'
			),
			moreButton: 'cursor-default hover:text-ink focus-visible:shadow-focus',
			// The primitive lays the row out before the first paint and then sets `data-measured`.
			// Without JavaScript nothing measures: the edge cuts the last item, and the fade makes
			// the cut read as "more to the right". A mask clips to the box, and the outline badges'
			// ring stands outside it: 2px of padding above and below, given back by the margin.
			unmeasured:
				'not-data-measured:-my-0.5 not-data-measured:py-0.5 not-data-measured:mask-[linear-gradient(to_right,black_calc(100%-1.5rem),transparent)]'
		}
	});
</script>

<script lang="ts" generics="T">
	import { useLabels } from '@registry/lib/labels';
	import { OverflowRow as OverflowRowPrimitive } from '@human-kit/ui/overflow-row';
	import type { OverflowRowProps } from '@human-kit/ui/overflow-row';
	import More from './overflow-row-more.svelte';

	type Props = Omit<OverflowRowProps<T>, 'overflow' | 'class'> & {
		/** The name of an item, for the chip's tooltip and for screen readers. */
		getLabel?: (item: T) => string;
		/** The words read after the count: "3 more". */
		moreLabel?: string;
		class?: string;
	};

	let { items, getLabel, moreLabel, class: className, ...restProps }: Props = $props();

	const labels = useLabels();
	const moreText = $derived(moreLabel ?? labels.more);

	const styles = overflowRowVariants();
</script>

<OverflowRowPrimitive
	{items}
	class={styles.root({ class: [styles.unmeasured(), className] })}
	{...restProps}
>
	{#snippet overflow({ count, visible, total })}
		<!-- The primitive measures a copy of this chip with every item shown: that one is the plain
			count, as wide as the button, and carries no tooltip. -->
		{#if getLabel && visible < total}
			<More
				{count}
				moreLabel={moreText}
				hidden={items.slice(visible).map(getLabel).join(', ')}
				class={styles.more({ class: styles.moreButton() })}
			/>
		{:else}
			<span class={styles.more()}>
				<span aria-hidden="true">+{count}</span>
				<span class="sr-only">{count} {moreText}</span>
			</span>
		{/if}
	{/snippet}
</OverflowRowPrimitive>
