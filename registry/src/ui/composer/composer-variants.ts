import { cn, tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';
import { toggleVariants } from '@registry/ui/toggle';
import { buttonVariants } from '@registry/ui/button';

/**
 * The type of the written text, shared by the editor and by `Composer.Prose`, the same value
 * drawn read-only: a message in the thread reads as it did in the box.
 *
 * - Blocks are 6px apart: a list or a quote stands off the paragraph before it, and two lines
 *   typed with Shift+Enter in one paragraph stay together.
 * - Bullets and numbers share one column: both lists indent by the same 1.25em, the markers hang
 *   outside it in the quiet ink, so the text of a bullet and of a number start on one line.
 * - A quote is the muted text behind a 2px rule.
 * - Inline code is a grey pill in the mono face, a step smaller; a code block is the docs' code
 *   frame, mono on a grey panel, which scrolls sideways rather than wrapping.
 * - A link is the primary, underlined under the pointer.
 */
const prose = [
	'min-w-0 text-ink [overflow-wrap:anywhere]',
	// The reset already takes every margin off; only the gaps between blocks are set.
	'[&>*+*]:mt-1.5',
	// Lists: one column for bullets and numbers.
	'[&_ol]:list-decimal [&_ul]:list-disc [&_ol]:ps-[1.25em] [&_ul]:ps-[1.25em]',
	'[&_ol]:[font-variant-numeric:tabular-nums] [&_li]:marker:text-ink-subtle',
	'[&_li+li]:mt-0.5 [&_li>ol]:mt-0.5 [&_li>ul]:mt-0.5 [&_li>p+*]:mt-0.5 [&_li_ul]:list-[circle]',
	// Quotes: a rule at the start, the text muted.
	'[&_blockquote]:border-s-2 [&_blockquote]:border-line-strong [&_blockquote]:ps-2.5 [&_blockquote]:text-ink-muted',
	'[&_blockquote>*+*]:mt-1.5',
	// Inline code: a grey pill in the mono face.
	'[&_code]:rounded-[0.25rem] [&_code]:bg-ink/6 [&_code]:px-[0.3em] [&_code]:py-[0.05em] [&_code]:font-mono [&_code]:text-[0.875em] [&_code]:box-decoration-clone',
	// A code block: the code frame, its code bare in it.
	'[&_pre]:overflow-x-auto [&_pre]:bg-ink/4 [&_pre]:py-1.5 [&_pre]:font-mono [&_pre]:text-[0.875em] [&_pre]:leading-5 [&_pre]:whitespace-pre dark:[&_pre]:bg-ink/6',
	'[&_pre_code]:rounded-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[1em]',
	// Links: the primary, underlined under the pointer.
	'[&_a]:text-primary-ink [&_a]:underline-offset-2 [&_a]:decoration-1 [&_a:hover]:underline',
	// Marks.
	'[&_strong]:font-semibold [&_s]:text-ink-muted [&_s]:decoration-ink-muted',
	// Images on a line of their own, as large as the box allows.
	'[&_img:not(.ProseMirror-separator)]:block [&_img:not(.ProseMirror-separator)]:h-auto [&_img:not(.ProseMirror-separator)]:max-h-60 [&_img:not(.ProseMirror-separator)]:bg-ink/4 [&_img:not(.ProseMirror-separator)]:object-contain'
].join(' ');

/**
 * By size: where the boxes that reach out stop, and their corners. They stop one `--composer-inset`
 * (4px) from the frame's edge, as the buttons and the files do: the text's inset less that room.
 */
const proseSize = {
	sm: '[&_pre]:-mx-0.5 touch:[&_pre]:-mx-1 [&_pre]:px-1.5 touch:[&_pre]:px-2.5 [&_pre]:rounded-[calc(var(--composer-radius,var(--stack-radius-sm,0.375rem))-4px*var(--corner-scale,1))] [&_img:not(.ProseMirror-separator)]:-ms-0.5 touch:[&_img:not(.ProseMirror-separator)]:-ms-1 [&_img:not(.ProseMirror-separator)]:max-w-[calc(100%+0.25rem)] touch:[&_img:not(.ProseMirror-separator)]:max-w-[calc(100%+0.5rem)] [&_img:not(.ProseMirror-separator)]:rounded-[calc(var(--composer-radius,var(--stack-radius-sm,0.375rem))-4px*var(--corner-scale,1))]',
	default:
		'[&_pre]:-mx-1 touch:[&_pre]:-mx-1.5 [&_pre]:px-2 touch:[&_pre]:px-3 [&_pre]:rounded-[calc(var(--composer-radius,var(--stack-radius,0.5rem))-4px*var(--corner-scale,1))] [&_img:not(.ProseMirror-separator)]:-ms-1 touch:[&_img:not(.ProseMirror-separator)]:-ms-1.5 [&_img:not(.ProseMirror-separator)]:max-w-[calc(100%+0.5rem)] touch:[&_img:not(.ProseMirror-separator)]:max-w-[calc(100%+0.75rem)] [&_img:not(.ProseMirror-separator)]:rounded-[calc(var(--composer-radius,var(--stack-radius,0.5rem))-4px*var(--corner-scale,1))]',
	lg: '[&_pre]:-mx-1.5 touch:[&_pre]:-mx-2 [&_pre]:px-2.5 touch:[&_pre]:px-3.5 [&_pre]:rounded-[calc(var(--composer-radius,var(--stack-radius,0.5rem))-4px*var(--corner-scale,1))] [&_img:not(.ProseMirror-separator)]:-ms-1.5 touch:[&_img:not(.ProseMirror-separator)]:-ms-2 [&_img:not(.ProseMirror-separator)]:max-w-[calc(100%+0.75rem)] touch:[&_img:not(.ProseMirror-separator)]:max-w-[calc(100%+1rem)] [&_img:not(.ProseMirror-separator)]:rounded-[calc(var(--composer-radius,var(--stack-radius,0.5rem))-4px*var(--corner-scale,1))]'
} as const;

/**
 * The room between the frame and every box inside it, set on the root: 4px, the room a panel
 * leaves around its rows, at every size and density. The text's own inset is the field's.
 */
const composerInset = '[--composer-inset:0.25rem]';

/**
 * The frame's corner is a button's corner plus that room, so the two run parallel. In the pill look
 * a button is a circle, thus the frame takes its radius (half of a control less the 2px it gives up
 * on each side) plus the room, and not a field's half height. `--composer-radius` is that corner.
 * A box that holds lines takes the squircle, as a textarea does, and not a control's round corner.
 */
const composerRadius = {
	sm: '[--composer-corner:var(--control-radius-sm,0.375rem)] [--composer-radius:min(var(--composer-corner),calc((var(--control-height-sm,1.5rem)/2_-_2px_+_var(--composer-inset))*var(--corner-scale,1)))]',
	default:
		'[--composer-corner:var(--control-radius,0.5rem)] [--composer-radius:min(var(--composer-corner),calc((var(--control-height,1.625rem)/2_-_2px_+_var(--composer-inset))*var(--corner-scale,1)))]',
	lg: '[--composer-corner:var(--control-radius,0.5rem)] [--composer-radius:min(var(--composer-corner),calc((var(--control-height-lg,1.875rem)/2_-_2px_+_var(--composer-inset))*var(--corner-scale,1)))]'
} as const;

/**
 * A row with more past an edge fades out there (`data-cut-start`, `data-cut-end`, set by
 * `cutRow`): wide enough that a whole button is seen half gone, and a focused one stops clear of it.
 */
const cutFade = [
	'scroll-px-10',
	'ltr:data-cut-start:mask-l-from-[calc(100%-2.5rem)] ltr:data-cut-end:mask-r-from-[calc(100%-2.5rem)]',
	'rtl:data-cut-start:mask-r-from-[calc(100%-2.5rem)] rtl:data-cut-end:mask-l-from-[calc(100%-2.5rem)]'
].join(' ');

/**
 * A rich-text field for a message or a comment: the field family's box, its four looks and its
 * three sizes, holding a toolbar, the text, the files and a bar with the send button.
 *
 * The frame is drawn on the root, read with `:focus-within` as the combobox reads it: the focus
 * may be in the text or on a button of the toolbar, and the frame says it in both. The text
 * keeps the field's inset. Every button and box inside sits one room (`--composer-inset`, 4px:
 * the panel's) from the frame, on every side, with the frame's corner less that room, so its
 * corners run parallel to the frame's. The send button, filled, shows that room: at the corner it
 * has the same gap to the right edge as to the bottom one. The room is 4px and not the 2px of a
 * field's own button because a ghost button hides a tight inset and a filled one jams in it.
 */
export const composerVariants = tv({
	slots: {
		root: [
			'relative isolate flex w-full min-w-0 flex-col text-ink',
			field.box.within,
			'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus',
			// Docked to the bottom of a phone's screen: it rides up with the keyboard, read from the
			// visible part of the screen (`lib/visual-viewport`); with the keyboard down, it stays. A
			// margin, not a shift: in a column the thread above gives up the room and stays in view.
			'data-docked:mb-(--keyboard-inset,0px)'
		],
		// The text. It grows with its lines from `minRows` and scrolls past `maxRows`; docked, never
		// past 40% of what a phone's keyboard leaves of the screen.
		content: [
			'box-content cursor-text overflow-y-auto overscroll-contain outline-hidden',
			// Lines thin out at an edge the text goes on past: it has no box of its own to fade with it.
			'scroll-fade-y scroll-py-6',
			// What scrolls past the text's foot or head is cut by the frame's corners, not over them.
			'first:rounded-t-[inherit] last:rounded-b-[inherit]',
			'min-h-[calc(var(--composer-min-rows,1)*1lh)]',
			'max-h-[calc(var(--composer-max-rows,10)*1lh)]',
			'[[data-docked]_&]:max-h-[min(calc(var(--composer-max-rows,10)*1lh),calc(var(--visual-viewport-height,100dvh)*0.4))]',
			prose,
			// The placeholder, drawn by the empty paragraph; it floats, so the caret stays at its start.
			// One line, cut with an ellipsis: a long one would wrap out of the box.
			'[&_p[data-placeholder]]:relative [&_p[data-placeholder]]:before:pointer-events-none [&_p[data-placeholder]]:before:absolute [&_p[data-placeholder]]:before:inset-x-0 [&_p[data-placeholder]]:before:top-0 [&_p[data-placeholder]]:before:truncate [&_p[data-placeholder]]:before:text-ink-subtle [&_p[data-placeholder]]:before:content-[attr(data-placeholder)]',
			// The editor's own marks after a chip or an image that ends a line stay inline, and a
			// break around an image on its own line adds no empty line over or under it.
			'[&_img.ProseMirror-separator]:inline [&_img.ProseMirror-separator:has(+img:not(.ProseMirror-separator))]:hidden [&_img:not(.ProseMirror-separator)+img.ProseMirror-separator]:hidden [&_img:not(.ProseMirror-separator)+img.ProseMirror-separator+br]:hidden',
			// An image picked with a press, and the image being dragged.
			'[&_img.ProseMirror-selectednode]:shadow-focus',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default',
			// The text being linked, painted as a selection while the address has the focus.
			'[&::highlight(human-kit-composer-link)]:bg-[Highlight] [&::highlight(human-kit-composer-link)]:text-[HighlightText]',
			'[&_::highlight(human-kit-composer-link)]:bg-[Highlight] [&_::highlight(human-kit-composer-link)]:text-[HighlightText]'
		],
		// A row of buttons. It never wraps: past its width it scrolls sideways, with no bar.
		toolbar: [
			'flex min-w-0 shrink-0 flex-nowrap items-center gap-0.5 overflow-x-auto p-(--composer-inset) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
			'[[data-composer-bar]>&]:-m-(--composer-inset) [[data-composer-bar]>&]:flex-1',
			cutFade
		],
		// A button of the toolbar: the toggle's look, at the size of a field's button. In, it
		// takes the hover's grey and the full ink. Its focus ring is drawn inside it, as the row
		// scrolls and would cut a ring drawn around it.
		control: [
			'hover:not-data-active:bg-hover hover:text-ink',
			'data-active:bg-hover data-active:text-ink',
			'data-focus-visible:shadow-focus-inset'
		],
		separator: 'mx-0.5 h-4 w-px shrink-0 bg-line touch:h-5',
		// The bar at the foot: the toolbar, the files and the send button, all at the inset.
		bar: 'flex min-w-0 shrink-0 items-center gap-0.5 p-(--composer-inset)',
		// A row the link editor can take: the bar, or a toolbar on its own. What it holds fades out
		// under the editor and stays in the layout, so nothing moves.
		row: [
			'relative min-w-0',
			// The fade back weighs nothing (`:where`): a button's own transition stays its own.
			'[:where(&)>:where(:not([data-composer-link]))]:transition-opacity [:where(&)>:where(:not([data-composer-link]))]:duration-150 [:where(&)>:where(:not([data-composer-link]))]:ease-in-out motion-reduce:[&>:not([data-composer-link])]:transition-none',
			'data-linking:[&>:not([data-composer-link])]:invisible data-linking:[&>:not([data-composer-link])]:opacity-0 data-linking:[&>:not([data-composer-link])]:transition-[opacity,visibility] data-linking:[&>:not([data-composer-link])]:duration-75'
		],
		// The link editor: over the row, at the row's own inset. It comes in from 4px along the row
		// once what it replaces is nearly gone, so the two are never read one over the other, and
		// leaves quicker; its visibility waits for the fade only on the way out, so the address
		// takes the focus at once.
		link: [
			'absolute inset-0 flex items-center gap-0.5 p-(--composer-inset)',
			'invisible translate-x-1 opacity-0 blur-[2px] transition-[opacity,translate,filter,visibility] duration-75 ease-out rtl:-translate-x-1',
			'data-open:visible data-open:translate-x-0 data-open:opacity-100 data-open:blur-none data-open:transition-[opacity,translate,filter] data-open:delay-50 data-open:duration-150 data-open:ease-(--ease-out-strong)',
			'starting:data-open:translate-x-1 starting:data-open:opacity-0 starting:data-open:blur-[2px] rtl:starting:data-open:-translate-x-1',
			'motion-reduce:transition-none'
		],
		// The link editor's address: no box of its own. A side with more address past it fades, as
		// a cut toolbar does (`data-cut-start`, `data-cut-end`).
		address: [
			'min-w-0 flex-1 self-stretch bg-transparent px-1 text-ink outline-hidden placeholder:text-ink-subtle aria-invalid:text-danger-ink',
			'data-cut-start:mask-l-from-[calc(100%-1.25rem)] data-cut-end:mask-r-from-[calc(100%-1.25rem)]'
		],
		// Where the link editor of a button outside a bar and a toolbar goes: a row that opens at
		// the foot of the composer, over nothing.
		loose: [
			'grid shrink-0 grid-cols-[minmax(0,1fr)] grid-rows-[0fr] transition-[grid-template-rows] duration-100 ease-out',
			'data-open:grid-rows-[1fr] data-open:duration-200 data-open:ease-(--ease-out-strong) starting:data-open:grid-rows-[0fr]',
			'motion-reduce:transition-none'
		],
		// The end of the bar, after the toolbar.
		end: 'ms-auto flex shrink-0 items-center gap-0.5',
		send: '',
		// The files: a row of tiles that scrolls sideways, at the inset.
		attachments: [
			'flex min-w-0 shrink-0 gap-1 overflow-x-auto p-(--composer-inset) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
			'data-empty:hidden',
			cutFade
		],
		// Why the send button waits, on the text's inset.
		note: 'text-caption text-ink-muted wrap-anywhere data-failed:text-danger-ink',
		// A file: its picture, its name cut in the middle, its size or its progress, and a cross.
		// The cross has the same room at its end as over and under it.
		attachment: [
			'group relative flex w-48 shrink-0 items-center gap-2 overflow-hidden bg-surface p-0.5 pe-2.75 shadow-[inset_0_0_0_1px_var(--color-line)] touch:w-56 touch:pe-3.75',
			'data-error:shadow-[inset_0_0_0_1px_var(--color-danger-line)]'
		],
		thumb: 'size-10 shrink-0 bg-ink/4 object-cover touch:size-12',
		meta: 'flex min-w-0 flex-1 flex-col leading-tight',
		name: 'text-small text-ink',
		detail: 'text-caption text-ink-muted tabular-nums group-data-error:text-danger-ink',
		// What is sent, under the name, as the upload runs.
		progress:
			'pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary transition-[scale] duration-150 ease-out rtl:origin-right',
		// Read-only: the same text, with no box.
		prose: prose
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
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
				],
				// The text, the buttons and the boxes start where the line does.
				content:
					'px-0! [&_img:not(.ProseMirror-separator)]:ms-0! [&_img:not(.ProseMirror-separator)]:max-w-full! [&_pre]:mx-0!',
				toolbar: 'ps-0 [[data-composer-bar]>&]:ms-0',
				bar: 'px-0',
				link: 'px-0',
				attachments: 'px-0',
				note: 'px-0!'
			}
		},
		size: {
			sm: {
				root: [
					fieldSize.face.sm,
					'corner-theme rounded-[var(--composer-radius)]',
					composerInset,
					composerRadius.sm
				],
				content: [fieldSize.inline.sm, fieldSize.block.sm, proseSize.sm],
				note: fieldSize.inline.sm,
				attachment:
					'rounded-[calc(var(--composer-radius)-var(--composer-inset)*var(--corner-scale,1))]',
				thumb:
					'rounded-[calc(var(--composer-radius)-(var(--composer-inset)+2px)*var(--corner-scale,1))]',
				prose: ['text-small leading-4 touch:text-heading touch:leading-5', proseSize.sm]
			},
			default: {
				root: [
					fieldSize.face.default,
					'corner-theme rounded-[var(--composer-radius)]',
					composerInset,
					composerRadius.default
				],
				content: [fieldSize.inline.default, fieldSize.block.default, proseSize.default],
				note: fieldSize.inline.default,
				attachment:
					'rounded-[calc(var(--composer-radius)-var(--composer-inset)*var(--corner-scale,1))]',
				thumb:
					'rounded-[calc(var(--composer-radius)-(var(--composer-inset)+2px)*var(--corner-scale,1))]',
				prose: ['text-body leading-5 touch:text-heading', proseSize.default]
			},
			lg: {
				root: [
					fieldSize.face.lg,
					'corner-theme rounded-[var(--composer-radius)]',
					composerInset,
					composerRadius.lg
				],
				content: [fieldSize.inline.lg, fieldSize.block.lg, proseSize.lg],
				note: fieldSize.inline.lg,
				attachment:
					'rounded-[calc(var(--composer-radius)-var(--composer-inset)*var(--corner-scale,1))]',
				thumb:
					'rounded-[calc(var(--composer-radius)-(var(--composer-inset)+2px)*var(--corner-scale,1))]',
				prose: ['text-heading leading-6', proseSize.lg]
			}
		}
	},
	defaultVariants: { variant: 'filled', size: 'default' }
});

export type ComposerVariant = NonNullable<VariantProps<typeof composerVariants>['variant']>;
export type ComposerSize = NonNullable<VariantProps<typeof composerVariants>['size']>;

/** The corner of a button inside the frame: the frame's less the room it sits in by. */
const composerCorner = {
	sm: 'rounded-[calc(var(--control-radius-sm,0.375rem)-var(--composer-inset)*var(--corner-scale,1))] corner-control',
	default:
		'rounded-[calc(var(--control-radius,0.5rem)-var(--composer-inset)*var(--corner-scale,1))] corner-control',
	lg: 'rounded-[calc(var(--control-radius,0.5rem)-var(--composer-inset)*var(--corner-scale,1))] corner-control'
} as const;

/**
 * A button of the toolbar or the bar: the toggle's ghost look on a field's button, a square one
 * room inside the frame with the frame's corner less that room.
 */
export function composerControlClass(size: ComposerSize, className?: string) {
	const styles = composerVariants({ size });
	return cn(
		toggleVariants({ variant: 'ghost', size: 'icon' }),
		fieldSize.addon[size],
		composerCorner[size],
		styles.control(),
		className
	);
}

/**
 * A button of the link editor, or the glyph at its head: the size and the corner of a button of
 * the toolbar, whose place it takes.
 */
export function composerSlotClass(size: ComposerSize, className?: string) {
	return cn(
		fieldSize.addon[size],
		composerCorner[size],
		'data-focus-visible:shadow-focus-inset',
		className
	);
}

/**
 * The send button: the primary, filled, on a field's button. The primary button paints a 1px edge
 * in its own fill outside its box and a fall under it, so that it stands as large as an outline
 * button beside it. Here the neighbours are the toolbar's ghost buttons, which paint nothing
 * outside theirs: the edge and the fall would make it 2px taller and wider than they are and
 * leave it 1px from the frame, so only the light along its top stays and what shows is the box.
 */
export function composerSendClass(size: ComposerSize, className?: string) {
	return cn(
		buttonVariants({ variant: 'default', size: 'icon' }),
		fieldSize.addon[size],
		composerCorner[size],
		'shadow-[inset_0_1px_0_transparent] hovered:not-data-pressed:shadow-[inset_0_1px_0_var(--primary-light)] data-pressed:shadow-[inset_0_1px_0_transparent]',
		className
	);
}
