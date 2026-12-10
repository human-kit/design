/**
 * The heights of the kit, read from the theme's density variables: compact under a mouse, grown
 * for a finger on a touch device (`(pointer: coarse)`), or forced with `data-density` on an
 * element. Every part takes its height from here, so a list row, a control and a field switch
 * together and a change to a step is made in the theme once.
 *
 * Each value carries the compact height as the fallback of its variable: a part added to a
 * project whose theme predates the variables keeps its compact size instead of losing its height.
 * Each value is written out whole: Tailwind finds a class only as it reads in the source.
 */
export const density = {
	/** A row of a list: a menu, a select, a listbox, a combobox, a tree, a wheel. 24, touch 44. */
	row: 'h-[var(--row-height,1.5rem)]',
	/** A box of the control scale: a button, a toggle, a field. 24, 26 and 30; touch 36, 40, 44. */
	control: {
		sm: 'h-[var(--control-height-sm,1.5rem)]',
		default: 'h-[var(--control-height,1.625rem)]',
		lg: 'h-[var(--control-height-lg,1.875rem)]'
	},
	/** An icon alone, the square of the same step. */
	square: {
		sm: 'size-[var(--control-height-sm,1.5rem)]',
		default: 'size-[var(--control-height,1.625rem)]',
		lg: 'size-[var(--control-height-lg,1.875rem)]'
	},
	/** The least width of a box that holds a short label, as a page's number: its height. */
	minWidth: 'min-w-[var(--control-height,1.625rem)]',
	/**
	 * A box set 2px inside a control of each step (a segment's chip, a field's button): its height
	 * less 4px.
	 */
	inset: {
		sm: 'h-[calc(var(--control-height-sm,1.5rem)-4px)]',
		default: 'h-[calc(var(--control-height,1.625rem)-4px)]',
		lg: 'h-[calc(var(--control-height-lg,1.875rem)-4px)]'
	},
	insetSquare: {
		sm: 'size-[calc(var(--control-height-sm,1.5rem)-4px)]',
		default: 'size-[calc(var(--control-height,1.625rem)-4px)]',
		lg: 'size-[calc(var(--control-height-lg,1.875rem)-4px)]'
	},
	/**
	 * A wheel of a time picker or a clock: seven rows, the chosen one in the middle; five on a touch
	 * device, whose rows are taller.
	 */
	wheel: 'h-[calc(var(--row-height,1.5rem)*7)] touch:h-[calc(var(--row-height,1.5rem)*5)]',
	/** A row that opens on what it holds: the accordion's. 32, touch 48. */
	section: 'h-[var(--section-height,2rem)]',
	/** The same row set 2px inside its slot, as the ghost accordion's. */
	sectionInset: 'h-[calc(var(--section-height,2rem)-4px)]',
	/** An item of a nav list or a sidebar. 26, touch 44. */
	nav: 'h-[var(--nav-height,1.625rem)]',
	/** A day of a calendar, square. 28, touch 40. */
	day: 'size-[var(--day-size,1.75rem)]',
	/** The column of a calendar's weekday names: as wide as a day. */
	dayWidth: 'w-[var(--day-size,1.75rem)]',
	/**
	 * A checkbox, a radio or a switch with its label. On a touch device the row is 44px tall (12.5px
	 * over and under its first line) and the label's box is stretched over all of it, so a tap
	 * anywhere on the row, the gap and the description included, toggles it. Under a pointer it is
	 * the row it was: the box answers its own hover.
	 */
	choice: {
		row: 'relative touch:py-[calc((var(--tap-target)-1.1875rem)/2)]',
		label: "touch:after:absolute touch:after:inset-0 touch:after:content-['']",
		/** The group of such rows: on touch the rows' own room spaces them. */
		group: 'touch:gap-y-0'
	}
} as const;

/**
 * A density variable in pixels, as the page draws it now: for a virtualized list or table, which is
 * told one row height. On the server, and where the theme has no such variable, the fallback.
 * Read it once the page has mounted, as the server cannot know the device:
 *
 * ```ts
 * let height = $state(24);
 * onMount(() => (height = densityHeight('--row-height', 24)));
 * ```
 */
export function densityHeight(variable: string, fallback: number, element?: Element | null) {
	if (typeof window === 'undefined') return fallback;
	const root = document.documentElement;
	const value = getComputedStyle(element ?? root)
		.getPropertyValue(variable)
		.trim();
	const number = parseFloat(value);
	if (Number.isNaN(number)) return fallback;
	if (value.endsWith('rem')) return number * (parseFloat(getComputedStyle(root).fontSize) || 16);
	return number;
}
