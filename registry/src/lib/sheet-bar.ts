import '@registry/lib/press';
import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * The bar at the top of a sheet and its actions, one source for the family: `Drawer.Bar` and
 * `Drawer.Action` draw them, and the select's sheet does through those two, so a fix here reaches
 * every sheet.
 *
 * The bar at the top of a sheet, a phone's own: the way out at the start, the title in the
 * middle, the action that keeps at the end, and no footer. The actions are words, not boxes: the
 * one that leaves in the muted ink, the one that keeps in the primary's ink and a step heavier.
 * The words of the actions start where the panel's text does: the bar takes the panel's side
 * room less the actions' own.
 */
export const sheetBarVariants = tv({
	slots: {
		root: [
			// The sides never give their words up to the title: a long title is cut instead.
			'grid shrink-0 grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-2 py-1',
			'px-[calc(var(--overlay-px,0.75rem)-var(--control-px-sm,0.375rem))]'
		],
		start: 'flex min-w-0 justify-start',
		title: 'min-w-0 truncate text-center [&>*]:truncate',
		end: 'flex min-w-0 justify-end'
	}
});

export const sheetActionVariants = tv({
	base: [
		'inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center whitespace-nowrap outline-hidden select-none',
		density.control.default,
		density.radius,
		density.text.row,
		'px-[var(--control-px-sm,0.375rem)]',
		// Pressed it gives a little, as a button does (the theme's `press`).
		'press',
		'hovered:bg-hover data-pressed:bg-hover data-focus-visible:shadow-focus',
		'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-45'
	],
	variants: {
		/**
		 * `cancel`: the way out, in the muted ink. `confirm`: the action the sheet is for, in the
		 * primary's ink, semibold.
		 */
		tone: {
			cancel: 'text-ink-muted hovered:text-ink',
			confirm: 'font-semibold text-primary-ink'
		}
	},
	defaultVariants: { tone: 'cancel' }
});

export type SheetActionTone = NonNullable<VariantProps<typeof sheetActionVariants>['tone']>;
