import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * The toolbar marks the controls, not the box a composite field draws round them: the box of a
 * search field, a number field or a date picker dims with them.
 */
const DISABLED_FIELDS = [
	'[&[data-disabled]_[data-search-field-root]:has(>input[data-disabled])]:opacity-45',
	'[&[data-disabled]_[data-number-field-group]:has(>input[data-disabled])]:opacity-45',
	'[&[data-disabled]_div:has(>[role=group]>[data-date-picker-segment][data-disabled])]:opacity-45'
];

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
			DISABLED_FIELDS
		],
		group: [
			'flex items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
			DISABLED_FIELDS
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
