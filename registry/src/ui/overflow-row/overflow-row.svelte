<script lang="ts" generics="T">
	import { overflowRowVariants } from './overflow-row-variants';
	import { useLabels } from '@registry/lib/labels';
	import { OverflowRow as OverflowRowPrimitive } from '@human-kit/ui/overflow-row';
	import type { OverflowRowProps } from '@human-kit/ui/overflow-row';
	import More from './overflow-row-more.svelte';

	type Props = Omit<OverflowRowProps<T>, 'overflow' | 'class'> & {
		/** The name of an item. With it the chip opens what it hides. */
		getLabel?: (item: T) => string;
		/** The words read after the count: "3 more". */
		moreLabel?: string;
		class?: string;
	};

	let {
		items,
		getKey,
		children,
		getLabel,
		moreLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const moreText = $derived(moreLabel ?? labels.more);

	const styles = overflowRowVariants();
</script>

<OverflowRowPrimitive
	{items}
	{getKey}
	{children}
	class={styles.root({ class: [styles.unmeasured(), className] })}
	{...restProps}
>
	{#snippet overflow({ count, visible, total })}
		<!-- The primitive measures a copy of this chip with every item shown: that one is the plain
			count, as wide as the button, and opens nothing. -->
		{#if getLabel && visible < total}
			{@const hidden = items.slice(visible)}
			<More
				items={hidden}
				start={visible}
				{getKey}
				item={children}
				moreLabel={moreText}
				names={hidden.map(getLabel).join(', ')}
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
