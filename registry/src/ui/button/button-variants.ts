import { tv, type VariantProps } from '@registry/lib/utils';
import { controlSize, press } from '@registry/lib/control';
import { density } from '@registry/lib/density';

/**
 * A control with a box stands off the page and sinks while it is pressed. In light the shadow
 * says so; in dark, where a shadow does not show, a line of light draws it and its fill changes.
 */
const lifted = [
	'bg-control shadow-control',
	'hovered:not-data-pressed:bg-control-hover hovered:not-data-pressed:shadow-control-hover',
	'data-pressed:bg-control-pressed data-pressed:shadow-control-pressed'
].join(' ');

export const buttonVariants = tv({
	base: [
		'relative inline-flex max-w-full min-w-0 shrink-0 cursor-pointer items-center justify-center font-[number:var(--control-weight,500)] whitespace-nowrap select-none',
		density.gap,
		density.radius,
		// Pressed, the shadow and the fill sink and the box gives a little (the theme's `press`).
		// Its fill eases, as its ink does.
		'press [--press-fill-duration:150ms] outline-hidden',
		// The ring follows `data-focus-visible`, not `:focus-visible`: the primitive also
		// shows it when the focus comes back from an overlay after a key press.
		'data-focus-visible:shadow-focus',
		'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-45',
		'data-pending:cursor-progress',
		'[&_svg]:pointer-events-none [&_svg]:shrink-0',
		density.icons.default
	],
	variants: {
		/** The shape: how much the button stands out. */
		variant: {
			// The one action the screen is for: its fill a shade lighter at the top, where a line of
			// light runs. The pointer lifts it; a press darkens it and takes the light and the fall.
			default:
				'bg-primary bg-linear-to-b from-[color-mix(in_oklab,var(--primary),white_5%)] to-primary text-on-primary shadow-primary-rest hovered:not-data-pressed:shadow-primary data-pressed:from-[color-mix(in_oklab,var(--primary),black_8%)] data-pressed:to-[color-mix(in_oklab,var(--primary),black_8%)] data-pressed:shadow-primary-pressed data-focus-visible:shadow-primary-focus',
			// Every other action of a toolbar or a form.
			outline: `text-ink ${lifted}`,
			// A flat even grey, deeper than a field, with no edge and no shadow: an action that stays
			// visible without the weight of a box. Deeper under the pointer and while pressed.
			filled:
				'bg-filled text-ink hovered:not-data-pressed:bg-filled-hover data-pressed:bg-filled-pressed not-data-focus-visible:shadow-filled',
			// Icons and actions that repeat down a list: no box until the pointer is on it.
			// Its fill under the pointer is there at once, as a menu item's: only the ink eases.
			ghost:
				'[--press-fill-duration:0s] text-ink-muted hovered:bg-hover hovered:text-ink data-pressed:bg-hover',
			link: 'text-ink underline-offset-4 hovered:underline data-focus-visible:underline'
		},
		/**
		 * The colour: what the action means. Any shape takes any intent.
		 *
		 * `danger` points the primary and the ring at the danger tokens for this button only, so
		 * the primary shape and the focus ring follow with no rule of their own. The other shapes
		 * keep their neutral fills: only the words turn red. A washed red behind them reads as a
		 * stain, not as a warning.
		 */
		intent: {
			neutral: '',
			danger:
				'[--on-primary:var(--on-danger)] [--primary-hover:var(--danger-hover)] [--primary:var(--danger)] [--ring:var(--danger-ink)]'
		},
		size: {
			...controlSize,
			// Below the scale, for a button inside another part: a clear in a chip, a step in a list.
			'icon-xs': `hit-area size-5.5 [&_svg]:size-3.5 ${press.icon}`,
			// Its corner follows its size: the 8px corner on an 18px box makes a circle.
			'icon-2xs': `hit-area size-4.5 rounded-[max(calc(0.375rem*var(--corner-scale,1)),var(--pill-radius,0px))] corner-control [&_svg]:size-3 ${press.icon}`
		},
		/** Set by the component when `icon` leads the label. */
		iconed: { true: '', false: '' },
		/** Set by the component when `count` ends the label. */
		counted: { true: '', false: '' }
	},
	compoundVariants: [
		// A link has no box of its own, thus no size applies to it. It is laid out as text, so
		// its underline reaches what is inside it. Its focus ring keeps 2px of air: a ring tight
		// on the letters cramps them.
		{
			variant: 'link',
			class: [
				// Words, not a box: a press does not move it.
				`inline-block h-auto w-fit justify-start p-0 text-body shadow-none ${press.none}`,
				// The focus ring is the same as on every other button, drawn by a pseudo-element a
				// little larger than the text: it gets room around the letters and takes none from
				// the layout. Padding offset by a negative margin broke in a shrink-to-fit container.
				'data-focus-visible:shadow-none after:pointer-events-none after:absolute after:-inset-x-1 after:-inset-y-0.5 after:rounded-md data-focus-visible:after:shadow-focus',
				'[&_svg]:inline-block [&_svg]:size-3.5 [&_svg]:align-[-0.15em]'
			]
		},
		{
			variant: ['outline', 'filled', 'ghost', 'link'],
			intent: 'danger',
			class: 'text-danger-ink hovered:text-danger-ink'
		},
		// The icon's box carries a margin around its glyph. With the same padding on both sides,
		// a label led by an icon stands further from its left edge than from its right one.
		{ iconed: true, size: 'sm', class: 'ps-[calc(var(--control-px-sm,0.375rem)-2px)]' },
		{ iconed: true, size: 'default', class: 'ps-[calc(var(--control-px,0.5rem)-2px)]' },
		{ iconed: true, size: 'lg', class: 'ps-[calc(var(--control-px-lg,0.75rem)-4px)]' },
		// The count ends the button as far from its edge as the icon's ink starts it.
		{ counted: true, size: 'sm', class: 'pe-[calc(var(--control-px-sm,0.375rem)-1px)]' },
		// On an 18px box the lift of the hover reads as the border swelling. It keeps its rest.
		{
			variant: 'outline',
			size: ['icon-xs', 'icon-2xs'],
			class: 'hovered:not-data-pressed:shadow-control'
		}
	],
	defaultVariants: {
		variant: 'default',
		intent: 'neutral',
		size: 'default',
		iconed: false,
		counted: false
	}
});

/** The count that ends a button: quieter than the label, in the ink of the button. */
export const buttonCountVariants = tv({
	base: 'tabular-nums',
	variants: {
		variant: {
			default: 'text-on-primary/70',
			outline: 'text-ink-subtle',
			filled: 'text-ink-muted',
			ghost: 'text-ink-subtle',
			link: 'text-ink-subtle'
		},
		intent: { neutral: '', danger: '' }
	},
	compoundVariants: [
		{
			variant: ['outline', 'filled', 'ghost', 'link'],
			intent: 'danger',
			class: 'text-danger-ink/70'
		}
	],
	defaultVariants: { variant: 'default', intent: 'neutral' }
});

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
export type ButtonIntent = NonNullable<VariantProps<typeof buttonVariants>['intent']>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;
