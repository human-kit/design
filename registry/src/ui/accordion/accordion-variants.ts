import { getContext, setContext } from 'svelte';
import { disclosure } from '@registry/lib/disclosure';
import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * A stack of rows that each open on what they hold, ruled off from one another.
 * - `outline`: on a card of its own, for a page.
 * - `filled`: on a soft grey panel with no edge, lighter than a card, as a filled field.
 * - `ghost`: the rules only, for a place that already frames it, such as a dialog's body.
 */
export const accordionVariants = tv({
	slots: {
		root: 'flex flex-col divide-y divide-line',
		// A column, so the row stretches across it, its gap to the rules kept as a margin.
		header: 'flex flex-col',
		trigger: ['group/accordion-trigger', disclosure.trigger],
		chevron: [
			disclosure.chevron,
			'[@media(hover:hover)]:group-data-hovered/accordion-trigger:text-ink-muted group-data-open/accordion-trigger:rotate-180'
		],
		// The primitive measures the content into `--accordion-panel-height` and marks the start
		// and the end of the motion, so a real height is animated.
		panel: [
			'h-(--accordion-panel-height) overflow-hidden transition-[height,opacity] duration-150 ease-out',
			'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0',
			'motion-reduce:transition-none'
		],
		content: disclosure.content
	},
	variants: {
		variant: {
			outline: {
				root: disclosure.boxed.outline.box,
				trigger: disclosure.boxed.outline.trigger,
				content: disclosure.boxed.outline.content
			},
			filled: {
				root: disclosure.boxed.filled.box,
				trigger: disclosure.boxed.filled.trigger,
				content: disclosure.boxed.filled.content
			},
			// The rules only. Each row lights within them, rounded as a menu's row, 2px clear of the
			// rules on every side, its text 8px into it: 10px from the rule's end. The panel's text
			// keeps those 10px at its sides and at its foot.
			ghost: {
				trigger: [density.sectionInset, density.px.default, 'm-0.5 rounded-lg hovered:bg-hover'],
				content: 'px-[calc(var(--control-px,0.5rem)+2px)] pb-2.5'
			}
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type AccordionVariant = NonNullable<VariantProps<typeof accordionVariants>['variant']>;

const KEY = Symbol('accordion-variant');

export function setAccordionVariant(read: () => AccordionVariant) {
	setContext(KEY, read);
}

/** The variant of the root, as a getter: read it in a `$derived`, so a part follows a change. */
export function getAccordionVariant(): () => AccordionVariant {
	const read = getContext<(() => AccordionVariant) | undefined>(KEY);
	return () => read?.() ?? 'outline';
}
