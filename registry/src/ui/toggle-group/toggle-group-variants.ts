import { getContext } from 'svelte';
import { segment } from '@registry/lib/segment';
import { controlSize, press, type ControlSize } from '@registry/lib/control';
import { tv } from '@registry/lib/utils';
import type { ToggleSize, ToggleVariant } from '@registry/ui/toggle';
import { density } from '@registry/lib/density';

type Orientation = 'horizontal' | 'vertical';
/** A toggle's own looks, and `segment`, which only a group has. */
export type ToggleGroupVariant = ToggleVariant | 'segment';
type Look = { variant: ToggleGroupVariant; size: ToggleSize; orientation: Orientation };

export const KEY = Symbol('toggle-group-look');

const LOOSE: Look = { variant: 'ghost', size: 'default', orientation: 'horizontal' };

/**
 * The look the group gives its toggles, as a getter: read it where it is used (in a `$derived`),
 * so a toggle follows a change of the group's variant, size or orientation.
 */
export function getToggleGroupLook(): () => Look {
	const look = getContext<(() => Look) | undefined>(KEY);
	return () => look?.() ?? LOOSE;
}

/**
 * The toggles of a group are the toggle's own, in its looks and its sizes: a change to the
 * toggle reaches the group.
 *
 * In `ghost` they stand 2px apart, each with its corners, as icons in a toolbar. In `outline`
 * they make one piece: no gap, the corners only at its two ends, each toggle laid 1px over the
 * one before, so one line parts them. The picked one sinks, the others stand. Being
 * one piece, they do not shrink when pressed; the ghost and segment toggles, apart, do.
 *
 * In `segment` it is the rail and chips of lib/segment, as the segmented tabs draw them: a
 * value picked, where tabs pick a view. For a choice of one on a grey panel, where the hover
 * grey of a picked toggle would melt into the panel. The toggles are 4px shorter, for the rail.
 */
export const toggleGroupVariants = tv({
	slots: {
		root: ['flex w-fit items-center', density.radius],
		item: 'data-focus-visible:z-10',
		indicator: 'hidden'
	},
	variants: {
		variant: {
			ghost: { root: 'gap-0.5' },
			// Joined, a toggle does not give under a press: it shares its edges with its
			// neighbours, and shrinking would pull it away from the seams.
			outline: { item: ['rounded-none', press.none] },
			segment: {
				// Once the chip is measured it slides under the picked toggle, which stops drawing
				// its own look. Until then (and with several picked) each picked one draws it.
				root: ['relative', segment.rail, segment.handedOver],
				item: [
					'z-10',
					segment.chip,
					segment.picked,
					// On the rail the hover grey would not show: the label's ink is the hover.
					'hovered:not-data-pressed:not-data-selected:bg-transparent data-pressed:bg-transparent'
				],
				indicator: [
					'pointer-events-none absolute z-0 block data-hidden:opacity-0',
					'top-(--chip-top) left-(--chip-left) h-(--chip-height) w-(--chip-width)',
					segment.chip,
					segment.lifted,
					segment.slide
				]
			}
		},
		// The sizes are the toggle's; only the chips on a rail (below) take a step of their own.
		size: Object.fromEntries(Object.keys(controlSize).map((key) => [key, {}])) as Record<
			ControlSize,
			object
		>,
		orientation: {
			horizontal: {},
			vertical: { root: 'flex-col items-stretch' }
		}
	},
	compoundVariants: [
		// Joined into one piece, the corners only at its two ends.
		{
			variant: 'outline',
			orientation: 'horizontal',
			class: {
				item: 'not-first:-ms-px first:rounded-s-[var(--control-radius,0.5rem)] last:rounded-e-[var(--control-radius,0.5rem)]'
			}
		},
		{
			variant: 'outline',
			orientation: 'vertical',
			class: {
				root: 'rounded-[var(--stack-radius,0.5rem)]',
				item: 'not-first:-mt-px first:rounded-t-[var(--stack-radius,0.5rem)] last:rounded-b-[var(--stack-radius,0.5rem)]'
			}
		},
		// A rail that stacks its chips is not a pill: its ends run parallel to the chips'.
		{
			variant: 'segment',
			orientation: 'vertical',
			class: { root: 'rounded-[var(--stack-radius,0.5rem)]' }
		},
		// A chip is 4px shorter than its toggle, for the rail around it.
		{ variant: 'segment', size: 'sm', class: { item: density.inset.sm } },
		{ variant: 'segment', size: 'default', class: { item: density.inset.default } },
		{ variant: 'segment', size: 'lg', class: { item: density.inset.lg } },
		{ variant: 'segment', size: 'icon-sm', class: { item: density.insetSquare.sm } },
		{ variant: 'segment', size: 'icon', class: { item: density.insetSquare.default } },
		{ variant: 'segment', size: 'icon-lg', class: { item: density.insetSquare.lg } }
	],
	defaultVariants: { variant: 'ghost', orientation: 'horizontal' }
});
