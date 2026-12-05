<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';

	/**
	 * The colours a badge comes in. A badge says what it means through its colour, but the
	 * meaning is the app's: one app's "Pending" is orange, another's amber. Map each state to a
	 * tone once, in the app, and every badge of that state follows.
	 *
	 * Written out whole so Tailwind finds each class.
	 */
	const TONES = {
		gray: {
			tint: 'bg-tone-gray-tint text-tone-gray-tint-ink',
			tintDot: 'bg-tone-gray-tint-dot',
			dot: 'bg-tone-gray-solid'
		},
		blue: {
			tint: 'bg-tone-blue-tint text-tone-blue-tint-ink',
			tintDot: 'bg-tone-blue-tint-dot',
			dot: 'bg-tone-blue-solid'
		},
		cyan: {
			tint: 'bg-tone-cyan-tint text-tone-cyan-tint-ink',
			tintDot: 'bg-tone-cyan-tint-dot',
			dot: 'bg-tone-cyan-solid'
		},
		teal: {
			tint: 'bg-tone-teal-tint text-tone-teal-tint-ink',
			tintDot: 'bg-tone-teal-tint-dot',
			dot: 'bg-tone-teal-solid'
		},
		green: {
			tint: 'bg-tone-green-tint text-tone-green-tint-ink',
			tintDot: 'bg-tone-green-tint-dot',
			dot: 'bg-tone-green-solid'
		},
		amber: {
			tint: 'bg-tone-amber-tint text-tone-amber-tint-ink',
			tintDot: 'bg-tone-amber-tint-dot',
			dot: 'bg-tone-amber-solid'
		},
		orange: {
			tint: 'bg-tone-orange-tint text-tone-orange-tint-ink',
			tintDot: 'bg-tone-orange-tint-dot',
			dot: 'bg-tone-orange-solid'
		},
		red: {
			tint: 'bg-tone-red-tint text-tone-red-tint-ink',
			tintDot: 'bg-tone-red-tint-dot',
			dot: 'bg-tone-red-solid'
		},
		pink: {
			tint: 'bg-tone-pink-tint text-tone-pink-tint-ink',
			tintDot: 'bg-tone-pink-tint-dot',
			dot: 'bg-tone-pink-solid'
		},
		violet: {
			tint: 'bg-tone-violet-tint text-tone-violet-tint-ink',
			tintDot: 'bg-tone-violet-tint-dot',
			dot: 'bg-tone-violet-solid'
		}
	} as const;

	export type BadgeTone = keyof typeof TONES;
	export const badgeTones = Object.keys(TONES) as BadgeTone[];

	export const badgeVariants = tv({
		// Aligned on the baseline, so the badge sits on the line of the sentence around it; the
		// dot centres itself.
		base: 'inline-flex w-fit shrink-0 items-baseline rounded-lg font-medium whitespace-nowrap',
		variants: {
			variant: {
				// The tone as a muted tint, Avatar's hue at a light step, with no edge and no shadow. The
				// border stays, transparent, so the chip keeps its 16, 19 and 22px.
				default: 'border border-transparent',
				// A chip like a button, the words in ink and the tone in a dot. For a list where
				// many badges sit together: a column of tinted chips is loud.
				outline: 'bg-surface text-ink shadow-control',
				// No chip at all: the dot and the words. For a place that already is a box.
				text: 'text-ink'
			},
			// Three steps of 3px, under the 24px row: 16, 19 and 22 with the edge. The default's 15px
			// line, not the caption's 16, keeps it inside a table row and a line of text without
			// growing either. The type steps with the box, so the sizes read apart.
			size: {
				sm: 'gap-1 text-[0.625rem] leading-3.5',
				default: 'gap-1.5 text-caption leading-3.75',
				lg: 'gap-1.5 text-small leading-4.5'
			},
			// The dot is drawn by the instance; here it only makes room for it.
			dot: {
				true: '',
				false: ''
			}
		},
		compoundVariants: [
			// A chip's padding, the same for the tinted and the outline one: the outline's edge is a
			// ring outside the box, so the same padding stands it as tall as the bordered chip.
			{ variant: ['default', 'outline'], size: 'sm', class: 'px-1.5' },
			{ variant: ['default', 'outline'], size: 'default', class: 'px-2 py-px' },
			{ variant: ['default', 'outline'], size: 'lg', class: 'px-2.5 py-px' },
			// Tighter where the dot is: even padding around it left the words against the far edge.
			{ variant: ['default', 'outline'], size: 'sm', dot: true, class: 'pl-1' },
			{ variant: ['default', 'outline'], size: 'default', dot: true, class: 'pl-1.5' },
			{ variant: ['default', 'outline'], size: 'lg', dot: true, class: 'pl-2' }
		],
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;
	export type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>['size']>;

	/** The tone's classes for a chip of the given look: only `default` paints the chip. */
	export function badgeToneClass(tone: BadgeTone, variant: BadgeVariant) {
		return variant === 'default' ? TONES[tone].tint : '';
	}

	/**
	 * The dot of a tone. On the tint it is the tone's muted fill, of a piece with the chip; on a
	 * white chip or on the page it is the saturated mark, which has to carry the tone alone.
	 */
	export function badgeDotClass(tone: BadgeTone, variant: BadgeVariant = 'text') {
		return variant === 'default' ? TONES[tone].tintDot : TONES[tone].dot;
	}

	/** The dot grows with the large chip's type; the small ones keep the 4px dot. */
	const DOT_SIZES: Record<BadgeSize, string> = { sm: 'size-1', default: 'size-1', lg: 'size-1.5' };
</script>

<script lang="ts">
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
