import { material } from '@registry/lib/material';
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
 * A toggle of the bar grows its fill from the middle as it comes on, and lets it go the same way,
 * on the spring. The fill is its own layer, thus the toggle's is off.
 */
const GROWING_FILL = [
	'[&_button[aria-pressed]]:relative [&_button[aria-pressed]]:isolate',
	'[&_button[aria-pressed]]:before:absolute [&_button[aria-pressed]]:before:inset-0 [&_button[aria-pressed]]:before:-z-10 [&_button[aria-pressed]]:before:rounded-[inherit] [&_button[aria-pressed]]:before:bg-ink/9 [&_button[aria-pressed]]:before:opacity-0 [&_button[aria-pressed]]:before:scale-40',
	'[&_button[aria-pressed]]:before:transition-[scale,opacity] [&_button[aria-pressed]]:before:duration-(--duration-spring-snappy) [&_button[aria-pressed]]:before:ease-spring-snappy motion-reduce:[&_button[aria-pressed]]:before:transition-none',
	'[&_button[data-selected]]:bg-transparent! [&_button[data-selected]]:before:scale-100 [&_button[data-selected]]:before:opacity-100'
];

/**
 * A row of controls behind one stop of `Tab`: the arrows move between them. `ghost` is the
 * controls alone, for a header or a panel; `outline` is a translucent bar of its own that floats
 * over the page, its corner the controls' plus the room to them, so the two run parallel.
 *
 * It never takes a second row: what does not fit goes to a menu (`Toolbar.Actions`), and failing
 * that the bar scrolls. A press goes deeper than a lone button's, as a bar's icon does.
 */
export const toolbarVariants = tv({
	slots: {
		root: [
			'flex w-fit max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto [scrollbar-width:none]',
			'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:overflow-x-visible',
			'[&_button]:shrink-0 [&_button]:[--press:0.9]',
			GROWING_FILL,
			DISABLED_FIELDS
		],
		group: [
			'relative flex items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
			DISABLED_FIELDS
		],
		// A group that comes and goes: its column opens and shuts on the spring, so what stands
		// beside it slides. Shut, its controls are out of the arrows' path.
		collapsible: [
			'shrink-0',
			'grid grid-cols-[1fr] transition-[grid-template-columns,margin,opacity,visibility] duration-(--duration-spring-default) ease-spring-default motion-reduce:transition-none',
			'data-collapsed:invisible data-collapsed:-mx-px data-collapsed:grid-cols-[0fr] data-collapsed:opacity-0'
		],
		// The controls keep their width in a shut column, so a bar can tell what it is about to hold.
		collapsibleRow:
			'flex min-w-0 items-center gap-0.5 overflow-clip [overflow-clip-margin:2px] [&_button]:max-w-none',
		// The fill of the one toggle that is on in a group, which travels to the next one.
		pill: 'pointer-events-none absolute top-0 left-0 -z-10 rounded-[var(--control-radius,0.5rem)] bg-ink/9 opacity-0',
		separator: [
			'shrink-0 bg-line',
			'data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px touch:data-[orientation=vertical]:h-5',
			'data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:self-stretch'
		]
	},
	variants: {
		variant: {
			ghost: { root: '-m-0.5 p-0.5' },
			outline: {
				root: [
					'rounded-[calc(var(--control-radius,0.5rem)+var(--panel-pad,0.375rem)*var(--corner-scale,1))] p-[var(--panel-pad,0.375rem)] shadow-lg',
					material
				]
			}
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type ToolbarVariant = NonNullable<VariantProps<typeof toolbarVariants>['variant']>;
