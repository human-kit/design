import { getContext, setContext } from 'svelte';
import { disclosure } from '@registry/lib/disclosure';
import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * A button that shows and hides what follows it, its chevron at the end, and the panel opening
 * under it on its own height.
 * - `ghost`: a quiet row of text in the flow of the page, no box.
 * - `outline`: on a card of its own, as the accordion's, for a section on the page.
 * - `filled`: on a soft grey panel with no edge, lighter than a card, as a filled field.
 */
export const collapsibleVariants = tv({
	slots: {
		root: 'flex flex-col',
		trigger: ['group/collapsible-trigger', disclosure.trigger],
		chevron: [
			disclosure.chevron,
			'[@media(hover:hover)]:group-data-hovered/collapsible-trigger:text-ink-muted group-data-open/collapsible-trigger:rotate-180'
		],
		// The primitive measures the content into `--collapsible-panel-height` and marks the start
		// and the end of the motion, so a real height is animated. The box grows with it: its fill
		// and its corner hold the text through the whole motion.
		panel: [
			'h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out',
			'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0',
			'motion-reduce:transition-none'
		],
		content: disclosure.content
	},
	variants: {
		variant: {
			// A ghost button's row across the width, its text where the text around it starts: the
			// fill under the pointer reaches 8px past it on each side. The panel's text starts there too.
			ghost: {
				trigger: [
					density.control.default,
					density.px.default,
					'-mx-[var(--control-px,0.5rem)] rounded-lg hovered:bg-hover'
				],
				content: 'pt-1'
			},
			outline: {
				root: disclosure.boxed.outline.box,
				trigger: disclosure.boxed.outline.trigger,
				content: disclosure.boxed.outline.content
			},
			filled: {
				root: disclosure.boxed.filled.box,
				trigger: disclosure.boxed.filled.trigger,
				content: disclosure.boxed.filled.content
			}
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type CollapsibleVariant = NonNullable<VariantProps<typeof collapsibleVariants>['variant']>;

const KEY = Symbol('collapsible-variant');

export function setCollapsibleVariant(read: () => CollapsibleVariant) {
	setContext(KEY, read);
}

/** The variant of the root, as a getter: read it in a `$derived`, so a part follows a change. */
export function getCollapsibleVariant(): () => CollapsibleVariant {
	const read = getContext<(() => CollapsibleVariant) | undefined>(KEY);
	return () => read?.() ?? 'ghost';
}
