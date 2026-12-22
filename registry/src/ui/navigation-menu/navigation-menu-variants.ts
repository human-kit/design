import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { segment } from '@registry/lib/segment';

/**
 * The navigation of a site: a row of names, as the menu bar's, and one panel that moves under
 * them. `ghost` is the names alone, for a header; `outline` is a card around them.
 */
export const navigationMenuVariants = tv({
	slots: {
		root: 'relative flex w-fit max-w-full',
		list: 'flex min-w-0 flex-wrap items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
		// The fill of the open name, which slides from one to the next. Under the names.
		indicator: [
			'pointer-events-none z-0 bg-hover',
			'top-(--active-trigger-top) left-(--active-trigger-left) h-(--active-trigger-height) w-(--active-trigger-width)',
			density.radius,
			segment.slide,
			'data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[100ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[100ms] data-exiting:fill-mode-forwards'
		],
		// The panel's room is the box's: a row's corner plus that room is the box's corner.
		viewport: [
			'z-50 rounded-[var(--panel-radius,0.75rem)] bg-overlay p-[var(--panel-pad,0.25rem)] text-body text-ink shadow-lg outline-hidden',
			'origin-(--transform-origin) transition-[left,top,width,height] duration-200 ease-(--ease-glide) motion-reduce:transition-none',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms] data-exiting:fill-mode-forwards'
		],
		content: [
			'flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-px outline-hidden',
			// From one panel to the next the old one leaves as the new one comes, both from the side
			// of the name. The first panel comes with its box alone.
			'data-switching:data-entering:animate-in data-switching:data-entering:fade-in-0 data-switching:data-entering:animation-duration-[200ms]',
			'data-switching:data-exiting:animate-out data-switching:data-exiting:fade-out-0 data-switching:data-exiting:animation-duration-[150ms] data-switching:data-exiting:fill-mode-forwards',
			'data-[activation-direction=right]:data-entering:slide-in-from-right-4 data-[activation-direction=right]:data-exiting:slide-out-to-left-4',
			'data-[activation-direction=left]:data-entering:slide-in-from-left-4 data-[activation-direction=left]:data-exiting:slide-out-to-right-4',
			'data-[activation-direction=down]:data-entering:slide-in-from-bottom-4 data-[activation-direction=down]:data-exiting:slide-out-to-top-4',
			'data-[activation-direction=up]:data-entering:slide-in-from-top-4 data-[activation-direction=up]:data-exiting:slide-out-to-bottom-4',
			// The theme shows a panel with no script, under its name.
			'motion-reduce:animate-none!'
		],
		// A row of a panel: the name of a page, and what is there.
		row: [
			'flex w-full min-w-0 cursor-pointer flex-col px-2 py-1.5 text-ink outline-hidden touch:px-3 touch:py-2.5',
			density.text.row,
			density.rowRadius,
			'hover:bg-hover focus-visible:shadow-focus data-active:bg-hover data-active:font-medium'
		],
		description: ['font-normal text-ink-muted', density.text.meta],
		chevron:
			'transition-transform duration-200 ease-out group-data-[state=open]:rotate-180 motion-reduce:transition-none'
	},
	variants: {
		variant: {
			ghost: {},
			outline: {
				root: 'rounded-[calc(var(--control-radius,0.5rem)+var(--panel-pad,0.25rem))] bg-surface p-[var(--panel-pad,0.25rem)] shadow-sm'
			}
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type NavigationMenuVariant = NonNullable<
	VariantProps<typeof navigationMenuVariants>['variant']
>;

/** A name of the bar, over the ghost button. The open one's fill is the indicator's. */
export const navigationMenuName = [
	'group relative z-10 data-active:bg-hover data-active:text-ink',
	'data-[state=open]:bg-transparent! data-[state=open]:text-ink'
];
