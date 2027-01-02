import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { segment } from '@registry/lib/segment';
import { grow, material } from '@registry/lib/material';
import { barSurface } from '@registry/lib/surface';

/**
 * The navigation of a site: a row of names, as the menu bar's, and one panel that moves under
 * them. `ghost` is the names alone, for a header; `outline` and `filled` are a box
 * around them.
 */
export const navigationMenuVariants = tv({
	slots: {
		root: 'relative flex w-fit max-w-full',
		list: 'flex min-w-0 flex-wrap items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
		// The fill of the open name, which slides from one to the next. Under the names. It takes over
		// from the fill of the pressed name, so it does not fade in: that read as a blink.
		indicator: [
			'pointer-events-none z-0 bg-hover',
			'top-(--active-trigger-top) left-(--active-trigger-left) h-(--active-trigger-height) w-(--active-trigger-width)',
			density.radius,
			segment.slide,
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[100ms] data-exiting:fill-mode-forwards',
			// The name has its own fill back: the two would add up. Said of the menu by name: a `:has()`
			// on any element makes every press restyle the page.
			'in-[[data-navigation-menu-root]:has([data-navigation-menu-trigger]:is([data-hovered],[data-pressed]))]:data-exiting:animation-duration-[1ms]'
		],
		// The panel's room is the box's: a row's corner plus that room is the box's corner. It grows
		// from its name, and its place and size spring from one panel to the next (`springBox`).
		viewport: [
			'z-50 rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] text-body text-ink shadow-lg outline-hidden',
			material,
			grow
		],
		// In a sheet the box is the sheet's: it only holds the panels, where the layout puts it. It
		// stays, unchanged, while the sheet slides away.
		sheetViewport: [
			'relative! top-0! left-0! w-full! p-2! outline-hidden',
			'data-exiting:animate-out data-exiting:animation-duration-[260ms]'
		],
		content: [
			'flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-px outline-hidden',
			// From one panel to the next both travel together (`pushPanels`). This keeps the one that
			// leaves on screen for the way: the primitive waits for what CSS says is moving.
			'data-switching:data-exiting:transition-[visibility] data-switching:data-exiting:duration-[400ms]',
			// In a sheet, the width of the sheet.
			'in-data-[presentation=sheet]:w-[calc(100vw-2.5rem)]! in-data-[presentation=sheet]:max-w-none! sm:in-data-[presentation=sheet]:w-[27rem]!'
		],
		// A row of a panel: the name of a page, and what is there. The rows of a panel arrive one
		// just after the other, and each gives a little under a press.
		row: [
			'flex w-full min-w-0 cursor-pointer items-center gap-3 px-2 py-1.5 text-left text-ink outline-hidden touch:px-2 touch:py-2',
			density.text.row,
			density.rowRadius,
			'hover:bg-hover focus-visible:shadow-focus active:bg-hover data-active:bg-hover data-active:font-medium',
			'transition-[opacity,translate,scale] [transition-duration:200ms,var(--duration-spring-snappy),150ms] [transition-timing-function:ease-out,var(--ease-spring-snappy),ease-out]',
			'[transition-delay:var(--stagger,50ms),var(--stagger,50ms),0s] nth-2:[--stagger:75ms] nth-3:[--stagger:100ms] nth-4:[--stagger:125ms] nth-[n+5]:[--stagger:150ms]',
			'starting:translate-y-2 starting:opacity-0 active:scale-[0.98] motion-reduce:translate-y-0! motion-reduce:scale-100!',
			// Between two panels the whole panel crosses over: its rows do not arrive again.
			'in-data-switching:starting:translate-y-0 in-data-switching:starting:opacity-100'
		],
		// The tile of a row's icon.
		icon: 'grid size-8 shrink-0 place-items-center rounded-[calc(var(--control-radius,0.5rem)-2px)] corner-control bg-ink/6 text-ink [&_svg]:size-4',
		// A link drawn as a card of its own: the one thing of a panel to notice.
		featured:
			'h-full flex-col items-stretch justify-end gap-0.5 bg-ink/4 p-3 touch:p-3 hover:bg-ink/7 active:bg-ink/9 data-active:bg-ink/7',
		text: 'flex min-w-0 flex-col',
		description: ['font-normal text-ink-muted', density.text.meta],
		chevron:
			'transition-transform duration-(--duration-spring-snappy) ease-spring-snappy group-data-[state=open]:rotate-180 motion-reduce:transition-none'
	},
	variants: {
		variant: {
			ghost: {},
			outline: { root: barSurface.outline },
			filled: { root: barSurface.filled }
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type NavigationMenuVariant = NonNullable<
	VariantProps<typeof navigationMenuVariants>['variant']
>;

/** A name of the bar, over the ghost button. The open one's fill is the indicator's. */
export const navigationMenuName = [
	'group relative z-10 text-ink data-active:bg-hover data-active:text-ink',
	'data-[state=open]:bg-transparent! data-[state=open]:text-ink'
];
