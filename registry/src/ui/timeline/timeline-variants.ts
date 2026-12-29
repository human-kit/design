import { getContext, setContext } from 'svelte';
import { surface } from '@registry/lib/surface';
import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * Things that happened, in order: each with its mark, a title, when, and what. A line joins the
 * marks; the column the marks stand in is as wide as one line of body text is tall, so a mark
 * sits centred on its title.
 * - `ghost`: in the flow of the page or of a panel, no box.
 * - `outline`: on a card of its own, for a history that stands on the page.
 * - `filled`: on a soft grey panel with no edge, lighter than a card, as a filled field.
 */
export const timelineVariants = tv({
	slots: {
		root: 'flex flex-col text-body',
		item: 'group/item grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2.5',
		rail: 'flex flex-col items-center',
		// 20px, a body line: the dot or the icon tile is centred in it.
		markBox: 'grid h-5 place-items-center',
		dot: 'size-2 rounded-full',
		// One tile in every look: a white disc with the control's edge reads on the page, on the
		// card and on the grey panel alike.
		icon: 'grid size-5 place-items-center rounded-full bg-surface text-ink-subtle shadow-control [&_svg]:size-3',
		// From under the mark to the next one, 4px clear of each. The last item is read from the part
		// itself, not `group-last/item:`: that compiles to `:last-child *`, which makes the browser
		// restyle the whole page whenever an overlay is added to the body or taken off it.
		line: 'my-1 w-px flex-1 bg-line [li:last-child>div>&]:hidden',
		content: 'flex min-w-0 flex-col gap-0.5 pb-5 [li:last-child>&]:pb-0',
		header: 'flex flex-wrap items-baseline gap-x-2',
		title: 'font-medium text-ink',
		time: 'text-small text-ink-subtle tabular-nums',
		description: 'text-ink-muted'
	},
	variants: {
		// The box keeps 12px all round, the disclosure's text inset: the mark column starts 12px
		// in, the first title 12px under the top edge and the last line 12px over the bottom one.
		// Nothing in a timeline takes the pointer, so there is no row fill to fit inside.
		variant: {
			ghost: {},
			outline: { root: [surface.outline, 'p-3'] },
			// The kit's line is a flat grey, nearly the panel's own: one in ink tracks the grey under it.
			filled: { root: [surface.filled, 'p-3'], line: 'bg-ink/10' }
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type TimelineVariant = NonNullable<VariantProps<typeof timelineVariants>['variant']>;

const KEY = Symbol('timeline-variant');

export function setTimelineVariant(read: () => TimelineVariant) {
	setContext(KEY, read);
}

/** The variant of the root, as a getter: read it in a `$derived`, so an item follows a change. */
export function getTimelineVariant(): () => TimelineVariant {
	const read = getContext<(() => TimelineVariant) | undefined>(KEY);
	return () => read?.() ?? 'ghost';
}
