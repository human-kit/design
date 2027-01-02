/**
 * The density of the kit, read from the theme's variables: compact under a mouse, grown for a
 * finger on a touch device (`(pointer: coarse)`), or forced with `data-density` on an element.
 * Every part takes its height here, and its type, its icons, its side room, its gaps and its
 * corners, so a part grows as a whole on touch rather than as a taller box, and a change to a step
 * is made in the theme once.
 *
 * Each value carries the compact size as the fallback of its variable: a part added to a project
 * whose theme predates the variables keeps its compact size instead of losing it. Each value is
 * written out whole: Tailwind finds a class only as it reads in the source.
 */
export const density = {
	/** A row of a list inside a panel: a menu, a select, a listbox, a combobox, a tree, a wheel. 24, touch 36. */
	row: 'h-[var(--row-height,1.5rem)]',
	/** A box of the control scale: a button, a toggle, a field. 24, 26 and 30; touch 32, 40, 44. */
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
	/** A row that opens on what it holds, the accordion's, and a row of a settings list. 32, touch 40. */
	section: 'h-[var(--section-height,2rem)]',
	/** The same row set 2px inside its slot, as the ghost accordion's. */
	sectionInset: 'h-[calc(var(--section-height,2rem)-4px)]',
	/** @deprecated For the copies of Sidebar and Nav List in an app: the kit has neither. */
	nav: 'h-[var(--nav-height,1.625rem)]',
	/**
	 * A day of a calendar, square. 28, touch 32. Under a large text size it stops at a seventh of
	 * the screen less the panel's edges, so the week always fits.
	 */
	day: 'size-[min(var(--day-size,1.75rem),calc((100vw-44px)/7))]',
	/** The column of a calendar's weekday names: as wide as a day. */
	dayWidth: 'w-[min(var(--day-size,1.75rem),calc((100vw-44px)/7))]',
	/**
	 * A checkbox, a radio or a switch with its label. On a touch device the row is 44px tall (12.5px
	 * over and under its first line), a finger's target and the label's box is stretched over all of it, so a tap
	 * anywhere on the row, the gap and the description included, toggles it. Under a pointer it is
	 * the row it was: the box answers its own hover.
	 */
	choice: {
		row: 'relative gap-[calc(0.5rem*var(--choice-scale,1))] touch:py-[calc((var(--tap-target)-var(--label-text,0.8125rem)-6px)/2)]',
		label: "touch:after:absolute touch:after:inset-0 touch:after:content-['']",
		/** The slot of the box: as tall as the label's first line, so the box sits on it. */
		slot: 'flex h-[calc(var(--label-text,0.8125rem)+6px)] items-center'
	},

	/**
	 * The type of each role, a size and a line height that switch together. A role, not a step of
	 * the type scale: a button's label and a row's text are 12 and 13 under a mouse, 15 and 16 for a
	 * finger, as a phone's own controls are. The 16px text and the titles are tracked a little
	 * tighter on touch, as a phone sets its larger type.
	 */
	text: {
		controlSm: 'text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)]',
		control: 'text-[length:var(--control-text,0.75rem)]/[var(--control-leading,1.125rem)]',
		controlLg: 'text-[length:var(--control-text-lg,0.8125rem)]/[var(--control-leading-lg,1.25rem)]',
		/** A tab, a page, a day, the label of a field or a choice. 13, touch 14. */
		label: 'text-[length:var(--label-text,0.8125rem)]/[var(--label-leading,1.25rem)]',
		/** A row of a list, a nav item, an accordion's title. 13, touch 16. */
		row: 'text-[length:var(--row-text,0.8125rem)]/[var(--row-leading,1.25rem)] tracking-[var(--row-tracking,normal)]',
		/** The quiet words beside a row: a group's heading, a count. 12, touch 13. */
		meta: 'text-[length:var(--meta-text,0.75rem)]/[var(--meta-leading,1.125rem)]',
		/** The quietest: a shortcut, a weekday, a hint. 11, touch 13. */
		caption: 'text-[length:var(--caption-text,0.6875rem)]/[var(--caption-leading,1rem)]',
		/** The title of an overlay. 14, touch 17. */
		title:
			'text-[length:var(--title-text,0.875rem)]/[var(--title-leading,1.375rem)] tracking-[var(--title-tracking,normal)]'
	},
	/**
	 * The weight of each role that changes with the density: a title (500, touch 600), the label of
	 * a field (400, touch 500) and the label of a control (500, touch 550).
	 */
	weight: {
		title: 'font-[number:var(--title-weight,500)]',
		label: 'font-[number:var(--label-weight,400)]',
		control: 'font-[number:var(--control-weight,500)]'
	},
	/** An icon's square, set on the icon itself. 14 and 16, touch 18. */
	icon: {
		sm: 'size-[var(--icon-size-sm,0.875rem)]',
		default: 'size-[var(--icon-size,1rem)]'
	},
	/** The same square, set on every icon a part holds. */
	icons: {
		sm: '[&_svg]:size-[var(--icon-size-sm,0.875rem)]',
		default: '[&_svg]:size-[var(--icon-size,1rem)]'
	},
	/** A control's side room, by step. 6, 8 and 12; touch 12, 16 and 18. */
	px: {
		sm: 'px-[var(--control-px-sm,0.375rem)]',
		default: 'px-[var(--control-px,0.5rem)]',
		lg: 'px-[var(--control-px-lg,0.75rem)]'
	},
	/**
	 * The side room of a control that holds an icon beside its label, on a touch device: 2px less a
	 * side. An icon is drawn 1.5px inside its square, so at the same room its edge reads looser than
	 * a word's; and a toolbar of a few such buttons, a filter, a count and a sort, keeps to one line
	 * of a phone. Under a mouse the room is the control's own.
	 */
	iconPx: {
		sm: 'touch:has-[>svg,>span:not([aria-hidden])>svg]:px-[calc(var(--control-px-sm,0.375rem)-2px)]',
		default:
			'touch:has-[>svg,>span:not([aria-hidden])>svg]:px-[calc(var(--control-px,0.5rem)-2px)]',
		lg: 'touch:has-[>svg,>span:not([aria-hidden])>svg]:px-[calc(var(--control-px-lg,0.75rem)-2px)]'
	},
	/** Between a control's icon and its label. 6 on both. */
	gap: 'gap-[var(--control-gap,0.375rem)]',
	/** A control's corner. 8, touch 9. */
	radius: 'rounded-[var(--control-radius,0.5rem)] corner-control',
	/** A chip set 2px inside a control (a segment's): the control's corner less those 2px. */
	chipRadius:
		'rounded-[calc(var(--control-radius,0.5rem)-2px*var(--corner-scale,1))] corner-control',
	/** A row of a list: its corner, its side room and the gap after its check or icon. */
	rowRadius: 'rounded-[var(--row-radius,0.5rem)] corner-control',
	rowPx: 'px-[var(--row-px,0.375rem)]',
	rowGap: 'gap-[var(--row-gap,0.5rem)]',
	/** A floating panel or a card that holds rows: its corner and the room around its rows. */
	panelRadius: 'rounded-[var(--panel-radius,0.75rem)]',
	panelPad: 'p-[var(--panel-pad,0.25rem)]',
	/** The side room of a dialog's or a drawer's text. 12, touch 20. */
	overlayPx: 'px-[var(--overlay-px,0.75rem)]'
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

/**
 * Whether an element is drawn at the touch density, by the theme's own rule: the closest
 * `data-density` wins, and without one a coarse primary pointer. For a part that changes what it
 * renders on touch, not only its sizes, as a select that opens in a sheet. False on the server,
 * which cannot know the device: decide it as the part opens, not as it first renders.
 */
export function isTouchDensity(element?: Element | null) {
	if (typeof window === 'undefined') return false;
	const forced = (element ?? document.documentElement)
		.closest('[data-density]')
		?.getAttribute('data-density');
	if (forced === 'touch') return true;
	if (forced === 'compact') return false;
	return matchMedia('(pointer: coarse)').matches;
}
