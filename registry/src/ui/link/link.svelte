<script lang="ts">
	import { linkVariants, type LinkVariant } from './link-variants';
	import { useLabels } from '@registry/lib/labels';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { Link as LinkPrimitive } from '@human-kit/ui/link';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof LinkPrimitive.Root>, 'class'> & {
		class?: string;
		variant?: LinkVariant;
		/** Off to another site: a new tab, an arrow, and words that say so. */
		external?: boolean;
		externalLabel?: string;
		'aria-current'?: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false' | boolean;
	};

	let {
		variant = 'default',
		external = false,
		externalLabel,
		current,
		'aria-current': ariaCurrent,
		rel,
		class: className,
		element = $bindable(null),
		children: content,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	// The primitive writes `aria-current` from `current` alone, and would drop the attribute.
	const place = $derived(
		current ??
			(ariaCurrent === 'true' ? true : ariaCurrent === 'false' ? false : (ariaCurrent ?? false))
	);
</script>

<LinkPrimitive.Root
	bind:element
	{external}
	current={place}
	rel={rel ?? (external ? 'noopener noreferrer' : undefined)}
	class={linkVariants({ variant, class: className })}
	{...restProps}
>
	{#snippet children(state)}{@render content?.(
			state
		)}{#if external}<!-- Holds the arrow to the last word, out of the name. --><span
				aria-hidden="true">&NoBreak;</span
			><ArrowUpRight aria-hidden="true" /><span class="sr-only"
				>{externalLabel ?? labels.opensInNewTab}</span
			>{/if}{/snippet}
</LinkPrimitive.Root>
