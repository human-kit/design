import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A field's steppers are not controls of the toolbar, so nothing marks them as off: the box
 * around a disabled input looks and acts off as a whole.
 */
const DISABLED_FIELD =
	'[&[data-disabled]_[role=group]:has(>input[data-disabled])]:pointer-events-none [&[data-disabled]_[role=group]:has(>input[data-disabled])]:opacity-45';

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
			DISABLED_FIELD
		],
		group: [
			'flex items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
			DISABLED_FIELD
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
