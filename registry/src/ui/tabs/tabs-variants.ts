import '@registry/lib/press';
import { getContext, setContext } from 'svelte';
import { segment } from '@registry/lib/segment';
import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * Two ways to draw a set of tabs:
 * - `line`: a strip of titles over a rule, the picked one in ink with a line under it. For the
 *   sections of a page or a card.
 * - `segment`: a few options on a sunken rail, the picked one lifted on a chip. For switching
 *   between views of the same thing, such as a list and a calendar.
 *
 * The line and the chip are the indicator, measured in the browser and slid from tab to tab.
 * Until the page hydrates it has no size, so the picked tab draws its own; the list says when the
 * indicator takes over (`data-indicator-ready`).
 *
 * Under a pointer the list does not scroll: a scrolling box clips what is drawn outside it, and the
 * focus halo is. A strip too long for its place is better split, or put in a scrolling box with
 * room around it. On a touch device the line strip scrolls sideways (see below).
 */
export const tabsVariants = tv({
	slots: {
		list: 'relative flex max-w-full items-center',
		tab: [
			'relative z-10 inline-flex shrink-0 cursor-default items-center justify-center whitespace-nowrap',
			density.gap,
			density.text.label,
			'font-medium text-ink-muted outline-hidden select-none',
			'hovered:text-ink data-selected:text-ink',
			'data-focus-visible:shadow-focus',
			'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-45',
			"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='text-'])]:text-ink-subtle",
			density.icons.default,
			'data-selected:[&_svg]:text-ink-muted'
		],
		count: 'font-normal text-ink-subtle tabular-nums',
		indicator: [
			'pointer-events-none absolute z-0 data-hidden:opacity-0',
			'left-(--active-tab-left) w-(--active-tab-width)',
			segment.slide
		],
		panel: 'outline-hidden focus-visible:shadow-focus'
	},
	variants: {
		variant: {
			line: {
				// The line runs along the rule, as wide as the word: the tab's side padding is room for
				// the focus halo, and the line steps in by it. 16px between two words, padding included.
				// On a touch device the strip scrolls sideways, as a phone's own tab bars do: at a
				// finger's type a strip that fits a desk runs past a phone's width. A keyboard's halo is
				// rare there, so the clip it gets is the lesser loss.
				list: [
					'w-full gap-2 border-b border-line data-indicator-ready:[&>*]:after:hidden',
					'touch:overflow-x-auto touch:overscroll-x-contain touch:[scrollbar-width:none] touch:[&::-webkit-scrollbar]:hidden'
				],
				// A title, not a key: a press does not move it.
				tab: [
					'transition-[color,box-shadow] duration-150',
					'h-9 rounded-[max(calc(0.5rem*var(--corner-scale,1)),var(--pill-radius,0px))] px-1',
					'after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary',
					'after:opacity-0 data-selected:after:opacity-100'
				],
				indicator: [
					// Over the tabs, so the focus halo of the picked one doesn't cover it. Placed from the
					// top (as the segment chip is), so switching between line and segment slides `top` too.
					'top-[calc(var(--active-tab-top)+var(--active-tab-height)-0.125rem)] z-20 h-0.5 rounded-full bg-primary',
					'left-[calc(var(--active-tab-left)+--spacing(1))] w-[calc(var(--active-tab-width)-(--spacing(2)))]'
				],
				panel: 'rounded-lg pt-4'
			},
			segment: {
				// The rail and the chip of lib/segment, as the segmented toggle group draws them. 26px
				// high in all, with a button's text, so it sits in a toolbar beside one.
				// A press on the picked tab shrinks its chip with its label, as on iOS.
				list: [
					'w-fit',
					segment.rail,
					segment.handedOver,
					'has-[>[data-selected][data-pressed]]:[&>[data-tabs-indicator]]:scale-(--press-scale) has-[>[data-selected][data-pressed]]:[&>[data-tabs-indicator]]:duration-(--press-in-duration) motion-reduce:[&>[data-tabs-indicator]]:scale-100!'
				],
				// Before the indicator, the picked tab is the chip, lift and all, as the indicator will
				// draw it: the server's paint does not change once the indicator takes over.
				// An option on a rail gives a little when pressed, as a button does (the theme's `press`).
				tab: [
					'press',
					density.inset.default,
					density.px.default,
					density.text.control,
					density.icons.sm,
					segment.chip,
					segment.picked,
					// Held, another tab dims: with no box of its own, its shrink barely shows.
					'data-pressed:not-data-selected:opacity-50'
				],
				indicator: [
					'top-(--active-tab-top) h-(--active-tab-height)',
					segment.chip,
					segment.lifted,
					'transition-[left,top,width,height,opacity,scale]'
				],
				panel: 'rounded-lg pt-3'
			}
		}
	},
	defaultVariants: { variant: 'line' }
});

export type TabsVariant = NonNullable<VariantProps<typeof tabsVariants>['variant']>;

const KEY = Symbol('tabs-variant');

/** The root tells its parts which look to draw. */
export function setTabsVariant(read: () => TabsVariant) {
	setContext(KEY, read);
}

/** The variant of the root, as a getter: read it in a `$derived`, so a part follows a change. */
export function getTabsVariant(): () => TabsVariant {
	const read = getContext<(() => TabsVariant) | undefined>(KEY);
	return () => read?.() ?? 'line';
}
