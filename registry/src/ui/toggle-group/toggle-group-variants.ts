import { getContext } from 'svelte';
import { segment } from '@registry/lib/segment';
import { controlSize, type ControlSize } from '@registry/lib/control';
import { tv } from '@registry/lib/utils';
import { toggleHeld, type ToggleSize, type ToggleVariant } from '@registry/ui/toggle';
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
 * one raised box holds them all, with no line between two: each is a chip 2px inside it, and the
 * ones that are on lie grey, as an outline toggle does.
 *
 * In `segment` it is the rail and chips of lib/segment, as the segmented tabs draw them: a
 * value picked, where tabs pick a view. For a choice of one on a grey panel, where the hover
 * grey of a picked toggle would melt into the panel. The toggles are 4px shorter, for the rail.
 */
export const toggleGroupVariants = tv({
	slots: {
		// The box round the group. Only a segmented one draws it: its rail.
		rail: '',
		root: ['flex w-fit items-center', density.radius],
		item: 'data-focus-visible:z-10',
		indicator: 'hidden',
		// The two Scroll Edges of an outline box that scrolls: over its 2px padding, and taking
		// none of its gap.
		edgeLeft:
			'-left-0.5 -my-0.5 -me-0.5 [--scroll-edge-color:var(--surface-fill,var(--control))] [--scroll-edge-size:1.5rem] rtl:order-last',
		edgeRight:
			'-right-0.5 -my-0.5 -ms-0.5 [--scroll-edge-color:var(--surface-fill,var(--control))] [--scroll-edge-size:1.5rem] rtl:order-first'
	},
	variants: {
		variant: {
			ghost: { root: 'gap-0.5' },
			// One box for the group, the toggles chips inside it. Forced colours draw the hidden
			// outline as its line.
			outline: {
				root: 'gap-0.5 bg-control p-0.5 shadow-control outline-hidden',
				item: [segment.chip, ...toggleHeld]
			},
			segment: {
				// Once the chip is measured it slides under the picked toggle, which stops drawing
				// its own look. Until then (and with several picked) each picked one draws it.
				// A press on the picked option shrinks its chip with its label, as on iOS.
				// The rail stands still and the options scroll in it, as the segmented tabs' do.
				rail: [segment.rail, 'flex w-fit max-w-full min-w-0 p-0 has-[>[data-disabled]]:opacity-45'],
				root: [
					'relative min-w-0 flex-1 gap-0.5 p-0.5',
					segment.handedOver,
					'has-[>[data-selected][data-pressed]]:[&>[data-chip]]:scale-(--press-scale) has-[>[data-selected][data-pressed]]:[&>[data-chip]]:duration-(--press-in-duration) motion-reduce:[&>[data-chip]]:scale-100!'
				],
				item: [
					'z-10',
					segment.chip,
					segment.picked,
					// The chip is dragged from the picked toggle; from any other a long row scrolls.
					'data-selected:touch-pan-y',
					// On the rail the hover grey would not show: the label's ink is the hover.
					'hovered:not-data-pressed:not-data-selected:bg-transparent data-pressed:bg-transparent',
					// Held, another option dims: with no box of its own, its shrink barely shows.
					'data-pressed:not-data-selected:opacity-50'
				],
				indicator: [
					'pointer-events-none absolute z-0 block data-hidden:opacity-0',
					'top-(--chip-top) left-(--chip-left) h-(--chip-height) w-(--chip-width)',
					segment.chip,
					segment.lifted,
					segment.slide,
					'transition-[left,top,width,height,opacity,scale]'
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
		// A group that is off fades whole, its box or rail with it, and not each toggle again.
		{
			variant: ['outline', 'segment'],
			class: { item: '[[data-disabled]>&]:opacity-100' }
		},
		{ variant: 'outline', class: { root: 'data-disabled:opacity-45' } },
		// In a row, a segmented group too long for its place scrolls, and on a phone its options
		// share the width.
		{
			variant: 'segment',
			orientation: 'horizontal',
			class: {
				rail: 'touch:w-full',
				root: [
					'overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
					'scroll-fade-x data-fits:overflow-visible data-fits:mask-none data-fits:touch-pan-y'
				],
				item: 'shrink-0 touch:min-w-max touch:flex-1'
			}
		},
		// A box too long for its place scrolls in it, and stays inside.
		{
			variant: 'outline',
			orientation: 'horizontal',
			class: {
				root: 'max-w-full min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:none] data-fits:overflow-visible data-fits:touch-pan-y [&::-webkit-scrollbar]:hidden',
				item: 'shrink-0'
			}
		},
		// A box that stacks is not a pill, and its chips run parallel to its ends.
		{
			variant: ['outline', 'segment'],
			orientation: 'vertical',
			class: {
				rail: 'rounded-[var(--stack-radius,0.5rem)]',
				root: 'corner-theme rounded-[var(--stack-radius,0.5rem)]',
				item: 'rounded-[calc(var(--stack-radius,0.5rem)-2px*var(--corner-scale,1))]',
				indicator: 'rounded-[calc(var(--stack-radius,0.5rem)-2px*var(--corner-scale,1))]'
			}
		},
		// The box stands 2px round the chips, so each gives that back at its sides: the labels keep
		// their place from its edge, and the group is no wider than the toggles it holds.
		{
			variant: 'outline',
			size: 'sm',
			class: { item: 'px-[calc(var(--control-px-sm,0.375rem)-2px)]' }
		},
		{
			variant: 'outline',
			size: 'default',
			class: { item: 'px-[calc(var(--control-px,0.5rem)-2px)]' }
		},
		{
			variant: 'outline',
			size: 'lg',
			class: { item: 'px-[calc(var(--control-px-lg,0.75rem)-2px)]' }
		},
		// A chip is 4px shorter than its toggle, for the rail or the box around it.
		{ variant: ['outline', 'segment'], size: 'sm', class: { item: density.inset.sm } },
		{ variant: ['outline', 'segment'], size: 'default', class: { item: density.inset.default } },
		{ variant: ['outline', 'segment'], size: 'lg', class: { item: density.inset.lg } },
		{ variant: ['outline', 'segment'], size: 'icon-sm', class: { item: density.insetSquare.sm } },
		{ variant: ['outline', 'segment'], size: 'icon', class: { item: density.insetSquare.default } },
		{ variant: ['outline', 'segment'], size: 'icon-lg', class: { item: density.insetSquare.lg } }
	],
	defaultVariants: { variant: 'ghost', orientation: 'horizontal' }
});
