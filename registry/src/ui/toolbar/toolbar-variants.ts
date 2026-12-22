import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * Workaround: a disabled toolbar or group only sets `aria-disabled` on its controls, which the
 * kit's buttons do not style. Delete when the primitive sets `data-disabled` on them too.
 */
const DISABLED_CONTROLS =
	'data-disabled:**:aria-disabled:cursor-default data-disabled:**:aria-disabled:opacity-50';

/**
 * A row of controls behind one stop of `Tab`: the arrows move between them. `ghost` is the
 * controls alone, for a header or a panel; `outline` is a card of its own around them, its
 * corner the controls' plus the room to them, so the two run parallel.
 */
export const toolbarVariants = tv({
	slots: {
		root: [
			'flex w-fit max-w-full flex-wrap items-center gap-0.5',
			'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
			DISABLED_CONTROLS
		],
		group: [
			'flex items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
			DISABLED_CONTROLS
		],
		separator: [
			'shrink-0 bg-line',
			'data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px touch:data-[orientation=vertical]:h-5',
			'data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:self-stretch'
		]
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

export type ToolbarVariant = NonNullable<VariantProps<typeof toolbarVariants>['variant']>;
