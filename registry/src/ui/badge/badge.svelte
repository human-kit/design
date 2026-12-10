<script lang="ts">
	import {
		type BadgeTone,
		badgeVariants,
		type BadgeVariant,
		type BadgeSize,
		badgeToneClass,
		badgeDotClass,
		DOT_SIZES
	} from './badge-variants';
	import { cn } from '@registry/lib/utils';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLSpanElement> & {
		variant?: BadgeVariant;
		tone?: BadgeTone;
		size?: BadgeSize;
		/** The tone's dot before the words. `text` always has it: without a chip, the dot is the badge. */
		dot?: boolean;
	};

	let {
		variant = 'default',
		// A colour, not grey: a badge is there to be noticed. Blue says no state of its own, as
		// green, amber or red would. Give `gray` for a label that should stay quiet.
		tone = 'blue',
		size = 'default',
		dot = true,
		class: className,
		children,
		...restProps
	}: Props = $props();

	// Outside a chip, the dot is all there is. An outline chip without it is a plain label.
	const withDot = $derived(dot || variant === 'text');
</script>

<span
	class={badgeVariants({
		variant,
		size,
		dot: withDot,
		class: cn(badgeToneClass(tone, variant), className)
	})}
	{...restProps}
>
	{#if withDot}
		<!-- Only drawn: the words say what the badge means. -->
		<span
			class={cn('shrink-0 self-center rounded-full', DOT_SIZES[size], badgeDotClass(tone, variant))}
			aria-hidden="true"
		></span>
	{/if}
	{@render children?.()}
</span>
