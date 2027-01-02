import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';
import { density } from '@registry/lib/density';

/**
 * A text field that suggests people, tags or commands after a trigger character, and keeps each
 * pick as a token in its text.
 *
 * The field's look is drawn on a box around the native control, read with `:focus-within` as the
 * combobox reads it, because the control itself has to stay clear: the tokens are drawn on a
 * layer behind its text, at the exact place of their characters, and an opaque control would
 * hide them. The layer copies the control's type, padding and size, and follows its scroll.
 */
export const mentionVariants = tv({
	slots: {
		root: [
			'relative isolate w-full min-w-0',
			field.box.within,
			// The box takes no attribute of its own for the error, thus it is read off the control.
			'has-aria-invalid:shadow-invalid has-aria-invalid:focus-within:shadow-invalid-focus'
		],
		control: [
			'relative block w-full min-w-0 bg-transparent text-ink outline-hidden placeholder:text-ink-subtle',
			'disabled:cursor-not-allowed read-only:cursor-default'
		],
		// Behind the control's text: only the tokens' tint shows, the words are the control's.
		layer:
			'pointer-events-none absolute start-0 top-0 -z-10 h-full overflow-hidden text-transparent select-none'
	},
	variants: {
		variant: {
			default: { root: field.looks.within.default },
			filled: { root: field.looks.within.filled },
			outline: { root: field.looks.within.outline },
			ghost: { root: field.looks.within.ghost },
			underline: {
				root: [
					field.looks.within.underline,
					'has-aria-invalid:border-danger-solid has-aria-invalid:shadow-none has-aria-invalid:focus-within:shadow-invalid-focus-line'
				]
			}
		},
		size: { sm: {}, default: {}, lg: {} },
		multiline: {
			// One line: the box has the field's height, and the line scrolls sideways in it. No
			// ellipsis: the layer cannot draw one, and a chip would reach past it.
			// The layer clips where the input clips its text, so a chip that scrolls out does not run on
			// over the padding to the box's edge. A hair wider, for the chip's own reach.
			false: { control: 'h-full', layer: 'whitespace-pre [clip-path:inset(0_-2px)_content-box]' },
			// Paragraphs: the box grows with its lines; no handle, which would only fight it.
			true: { control: 'resize-none', layer: 'wrap-break-word whitespace-pre-wrap' }
		}
	},
	compoundVariants: [
		// One line's height is the box's: the input centres its line, the layer, a plain box, sets
		// it at the top, and the two meet only when the line fills the box.
		{
			multiline: false,
			size: 'sm',
			class: {
				root: fieldSize.box.sm,
				control: [fieldSize.inline.sm, 'leading-[var(--control-height-sm,1.5rem)]']
			}
		},
		{
			multiline: false,
			size: 'default',
			class: {
				root: fieldSize.box.default,
				control: [fieldSize.inline.default, 'leading-[var(--control-height,1.625rem)]']
			}
		},
		{
			multiline: false,
			size: 'lg',
			class: {
				root: fieldSize.box.lg,
				control: [fieldSize.inline.lg, 'leading-[var(--control-height-lg,1.875rem)]']
			}
		},
		{
			multiline: true,
			size: 'sm',
			class: { root: fieldSize.face.sm, control: [fieldSize.inline.sm, fieldSize.block.sm] }
		},
		{
			multiline: true,
			size: 'default',
			class: {
				root: fieldSize.face.default,
				control: [fieldSize.inline.default, fieldSize.block.default]
			}
		},
		{
			multiline: true,
			size: 'lg',
			class: { root: fieldSize.face.lg, control: [fieldSize.inline.lg, fieldSize.block.lg] }
		},
		// Several lines, thus no pill: the corner of a one-line field, as the textarea's.
		{
			multiline: true,
			size: 'sm',
			class: { root: 'corner-theme rounded-[var(--stack-radius-sm,0.375rem)]' }
		},
		{
			multiline: true,
			size: ['default', 'lg'],
			class: { root: 'corner-theme rounded-[var(--stack-radius,0.5rem)]' }
		},
		// The text of a line starts where the line does.
		{ variant: 'underline', class: { control: 'px-0' } }
	],
	defaultVariants: { variant: 'filled', size: 'default', multiline: false }
});

export type MentionVariant = NonNullable<VariantProps<typeof mentionVariants>['variant']>;
export type MentionSize = NonNullable<VariantProps<typeof mentionVariants>['size']>;

/** The colour of a token: the primary, or one of the tones the badges and the avatars use. */
export type MentionTone =
	| 'primary'
	| 'gray'
	| 'blue'
	| 'cyan'
	| 'teal'
	| 'green'
	| 'amber'
	| 'orange'
	| 'red'
	| 'pink'
	| 'violet';

/**
 * A token's tint, at rest and while it is selected (the first Backspace selects a token, the
 * next deletes it). The tone's line step, the one a soft notice draws its border with, at 60%
 * rather than a badge's opaque tint: the token sits on the field's own fill, white, grey or
 * clear, and has to read on each of them. Dark takes it at 45%, as a tint on a dark field reads
 * louder than the same step on white. The selected token takes the step whole, a fifth of the
 * way to its solid, as a chip that is picked.
 *
 * Written out whole, as Tailwind finds a class only as it reads in the source.
 */
const TONES: Record<MentionTone, string> = {
	primary:
		'bg-primary-line/60 dark:bg-primary-line/45 data-selected:bg-[color-mix(in_oklab,var(--primary-line),var(--primary)_22%)]',
	gray: 'bg-tone-gray-line/60 dark:bg-tone-gray-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-gray-line),var(--tone-gray-solid)_22%)]',
	blue: 'bg-tone-blue-line/60 dark:bg-tone-blue-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-blue-line),var(--tone-blue-solid)_22%)]',
	cyan: 'bg-tone-cyan-line/60 dark:bg-tone-cyan-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-cyan-line),var(--tone-cyan-solid)_22%)]',
	teal: 'bg-tone-teal-line/60 dark:bg-tone-teal-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-teal-line),var(--tone-teal-solid)_22%)]',
	green:
		'bg-tone-green-line/60 dark:bg-tone-green-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-green-line),var(--tone-green-solid)_22%)]',
	amber:
		'bg-tone-amber-line/60 dark:bg-tone-amber-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-amber-line),var(--tone-amber-solid)_22%)]',
	orange:
		'bg-tone-orange-line/60 dark:bg-tone-orange-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-orange-line),var(--tone-orange-solid)_22%)]',
	red: 'bg-tone-red-line/60 dark:bg-tone-red-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-red-line),var(--tone-red-solid)_22%)]',
	pink: 'bg-tone-pink-line/60 dark:bg-tone-pink-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-pink-line),var(--tone-pink-solid)_22%)]',
	violet:
		'bg-tone-violet-line/60 dark:bg-tone-violet-line/45 data-selected:bg-[color-mix(in_oklab,var(--tone-violet-line),var(--tone-violet-solid)_22%)]'
};

/**
 * Paints the chip as a round-cornered rectangle no taller than the line less 2px above and below,
 * centred on the token's box. An inline box is as tall as its font's ascent and descent, which in
 * a tight leading (16px text on a 20px line, the textarea on a phone) runs past the line box: a
 * background there touches the chip on the next line. The mask cuts it to the line instead, and
 * with `box-decoration-break: clone` it cuts each piece of a token that wraps on its own.
 *
 * Six layers, all the size of the painted rectangle: a circle of `--token-radius` in each corner
 * and two bands that fill the cross between them.
 */
const TOKEN_MASK = [
	'[mask-image:radial-gradient(circle_var(--token-radius)_at_var(--token-radius)_var(--token-radius),#000_calc(var(--token-radius)-0.5px),#0000_var(--token-radius)),radial-gradient(circle_var(--token-radius)_at_calc(100%-var(--token-radius))_var(--token-radius),#000_calc(var(--token-radius)-0.5px),#0000_var(--token-radius)),radial-gradient(circle_var(--token-radius)_at_var(--token-radius)_calc(100%-var(--token-radius)),#000_calc(var(--token-radius)-0.5px),#0000_var(--token-radius)),radial-gradient(circle_var(--token-radius)_at_calc(100%-var(--token-radius))_calc(100%-var(--token-radius)),#000_calc(var(--token-radius)-0.5px),#0000_var(--token-radius)),linear-gradient(#0000_var(--token-radius),#000_0_calc(100%-var(--token-radius)),#0000_0),linear-gradient(90deg,#0000_var(--token-radius),#000_0_calc(100%-var(--token-radius)),#0000_0)]',
	'[mask-size:100%_min(100%,calc(1lh-4px))] [mask-position:center] [mask-repeat:no-repeat]'
].join(' ');

/**
 * A token's chip. Its padding and its negative margin cancel out, so the chip reaches 0.08em past
 * its characters on each side without moving a single one: the layer's text stays where the
 * control's is. That is less than half a space, so two tokens a space apart never touch. A token
 * that wraps keeps its corners on both lines.
 *
 * Its corner is 2px: a token that opens the text sits some 6px inside the field's 8px corner (8px
 * inside at `lg`), and the two curves run parallel only when the chip takes the field's corner
 * less that room.
 *
 * Under the pill flag the chip is a pill, as every chip: half the painted height. Its round ends
 * cut close to the first and last glyphs, thus it reaches a little further (0.11em).
 */
export function mentionTokenClass(tone: MentionTone) {
	return `-mx-[var(--token-reach)] rounded-[max(2px,var(--pill-radius,0px))] corner-control [--token-radius:min(max(2px,var(--pill-radius,0px)),calc((1lh-4px)/2))] [--token-reach:calc(0.08em+min(var(--pill-radius,0px),0.03em))] px-[var(--token-reach)] py-0 box-decoration-clone ${TOKEN_MASK} transition-[background-color] duration-100 ${TONES[tone]}`;
}

export const mentionTones = Object.keys(TONES) as MentionTone[];

/**
 * The panel of suggestions: the menu's surface, its 4px inset and its rows, so a row's corner is
 * the panel's less the inset. The focus stays in the field, thus the active row is the grey
 * alone, with no ring.
 */
export const mentionPopupVariants = tv({
	slots: {
		popup: [
			'z-50 flex w-64 flex-col overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-overlay p-[var(--panel-pad,0.25rem)] text-body text-ink shadow-lg outline-hidden glass',
			'[--panel-max-height:16rem] [--panel-max-width:calc(100vw-1rem)] touch:w-72',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
			'data-[placement=bottom]:origin-top-left data-[placement=top]:origin-bottom-left',
			'data-exiting:pointer-events-none',
			// The picture of the content that stands in while the panel leaves takes its place.
			'has-[>[data-mention-ghost]]:[&>:not([data-mention-ghost])]:hidden',
			// Nothing to show, as a failed search with no words for it: no empty panel is drawn.
			'not-has-[[role=option],[data-mention-loading],[data-mention-empty]]:has-[>[data-mention-list]:only-child]:invisible',
			// A search that has rows to show keeps them where they are, dimmed while it runs: its
			// line above them would push them down and back again on each key.
			'has-[[role=option]]:[&>[data-mention-loading]:not([data-error])]:hidden',
			'data-loading:[&>[data-mention-list]]:opacity-55 data-loading:[&>[data-mention-list]]:delay-150'
		],
		list: 'flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain scroll-fade-y scroll-py-6 outline-hidden transition-opacity duration-150',
		item: [
			density.row,
			density.text.row,
			'relative flex shrink-0 cursor-default items-center gap-[var(--row-gap,0.5rem)] rounded-[var(--row-radius,0.5rem)] corner-control px-[var(--row-px,0.375rem)]',
			'text-ink transition-ink outline-hidden select-none',
			'data-focused:bg-hover',
			'data-disabled:pointer-events-none data-disabled:opacity-45',
			'[&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:shrink-0'
		],
		// The avatar or the icon before the label, centred in a square of the row's icon size, or
		// of a small avatar's 20px: a row of people and a row of commands start their text alike.
		icon: 'flex size-5 shrink-0 items-center justify-center text-ink-subtle',
		// The label and the description, in the room the icon leaves.
		text: 'flex min-w-0 flex-1 items-center',
		// The name keeps its whole length; only a name longer than the row is cut.
		label: 'max-w-full shrink-0 truncate',
		// The handle, the email or what a command does: quiet, at the far end, and the one cut when
		// the row runs short.
		description: 'ms-auto min-w-0 ps-2 text-ink-subtle [font-size:var(--meta-text,0.75rem)]',
		// The empty and the loading line, where the rows would be, their text at the rows' edge. As
		// tall as a row, and taller when its words take two lines: an empty line may say the query
		// back, a long word with no space in it too.
		status: [
			density.text.row,
			'min-h-[var(--row-height,1.5rem)] py-0.5 wrap-anywhere',
			'flex shrink-0 items-center gap-[var(--row-gap,0.5rem)] px-[var(--row-px,0.375rem)] text-ink-subtle select-none',
			'[&_svg]:size-[var(--icon-size-sm,0.875rem)] [&_svg]:shrink-0'
		]
	}
});

export const mentionPopupStyles = mentionPopupVariants();
