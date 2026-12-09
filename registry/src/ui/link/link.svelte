<script lang="ts">
	import { linkVariants, type LinkVariant } from './link-variants';
	import { useLabels } from '@registry/lib/labels';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAnchorAttributes, 'class'> & {
		class?: string;
		href: string;
		variant?: LinkVariant;
		/** Off to another site: a new tab, an arrow, and words that say so. */
		external?: boolean;
		externalLabel?: string;
	};

	let {
		href,
		variant = 'default',
		external = false,
		externalLabel,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const labels = useLabels();
</script>

<a
	{href}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
	class={linkVariants({ variant, class: className })}
	{...restProps}
	>{@render children?.()}{#if external}<ArrowUpRight aria-hidden="true" /><span class="sr-only"
			>{externalLabel ?? labels.opensInNewTab}</span
		>{/if}</a
>
