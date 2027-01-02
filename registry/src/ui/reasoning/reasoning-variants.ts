import '@registry/lib/press';
import { getContext, setContext } from 'svelte';
import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { disclosure } from '@registry/lib/disclosure';
import { surface } from '@registry/lib/surface';
import type { ReasoningStepStatus } from '@human-kit/ui/reasoning';

/** The words of a quiet button set on its own (Jump to latest, Retry, Copy): no data-hovered. */
const quietButton = [
	'press relative inline-flex shrink-0 cursor-pointer items-center justify-center select-none',
	'text-ink-muted outline-hidden transition-colors duration-150 ease-out',
	'hover:bg-hover hover:text-ink active:bg-hover focus-visible:shadow-focus',
	'disabled:pointer-events-none disabled:opacity-45'
];

/**
 * The reasoning of an agent behind its status line: the line opens on the streamed text, a
 * timeline of the steps (each with its mark, its time and its detail), the input and the output of
 * its tools, and its sources.
 *
 * One column of marks holds it together: a rail runs down from under the line's first letter,
 * through the text and through the steps, and each step's mark sits on it. The text and the
 * labels start one mark and a gap past it.
 *
 * - `ghost`: in the flow of a message, no box. The line is as wide as its words.
 * - `outline`: on a card of its own, the line a section row across it.
 * - `filled`: on a soft grey panel with no edge, as a filled field.
 */
export const reasoningVariants = tv({
	slots: {
		root: [
			'flex min-w-0 flex-col',
			// The two halves of the Shimmer's crossfade, as its own root sets them, for the line and
			// every step's label: the old words fade out, then the new ones fade in finished.
			'[--shimmer-out:120ms] [--shimmer-in:180ms] [--shimmer-gap:calc(var(--shimmer-out)*0.85)]',
			'motion-reduce:[--shimmer-out:60ms] motion-reduce:[--shimmer-in:90ms]',
			// The primitive wraps the line's button in its status span: it is the row.
			'[&>[data-reasoning-status]]:flex [&>[data-reasoning-status]]:min-w-0'
		],
		trigger: [
			'group/reasoning-trigger',
			disclosure.trigger,
			// The ink is the Shimmer's: muted while it works, the plain ink once it settles.
			'relative justify-start gap-1.5 font-normal text-inherit'
		],
		chevron: [
			disclosure.chevron,
			'[@media(hover:hover)]:group-data-hovered/reasoning-trigger:text-ink-muted',
			'group-data-open/reasoning-trigger:rotate-180'
		],
		// The panel is the scroller: as tall as its text up to `--reasoning-max-height`, then it
		// scrolls. The primitive measures the content into `--collapsible-panel-height` and marks
		// the start and the end of the motion, so a real height eases, the Collapsible's.
		content: [
			'min-h-0 min-w-0 outline-hidden [scrollbar-width:thin]',
			'[scrollbar-color:color-mix(in_oklch,var(--ink)_22%,transparent)_transparent]',
			'focus-visible:shadow-focus-inset',
			'h-[min(var(--collapsible-panel-height),var(--reasoning-max-height,16rem))] max-h-[var(--reasoning-max-height,16rem)]',
			'overflow-x-hidden overflow-y-auto overscroll-contain',
			// Text that fits keeps no scroll to itself: Chromium holds `overscroll-behavior` also on a
			// box with nothing to scroll, and the page did not move under a wheel or a finger.
			'data-fits:overflow-y-hidden data-fits:overscroll-auto',
			'transition-[height,opacity] duration-200 ease-out',
			'data-starting-style:h-0 data-starting-style:overflow-hidden data-starting-style:opacity-0',
			'data-ending-style:h-0 data-ending-style:overflow-hidden data-ending-style:opacity-0',
			'motion-reduce:transition-none'
		],
		// The rail: a hairline down the middle of the marks' column, under the text and the steps.
		body: [
			'relative flex flex-col gap-2 text-ink-muted',
			// An address or an id has no space to break at, and the content clips sideways: it breaks
			// where it has to. Code does not wrap: it scrolls in its own box, from left to right.
			'wrap-anywhere [&_pre]:overflow-x-auto [&_pre]:[direction:ltr]',
			'[&_code]:[direction:ltr] [&_code]:[unicode-bidi:isolate]',
			'ps-[calc(var(--reasoning-mark)+var(--reasoning-gap))]',
			"before:absolute before:inset-y-0 before:start-[calc(var(--reasoning-mark)/2-0.5px)] before:w-px before:bg-line before:content-['']",
			'[&_p]:text-pretty'
		],
		jump: [
			// A sticky shelf of no height at the foot of the scroller: the pill floats over the text.
			'pointer-events-none sticky bottom-0 z-10 flex h-0 justify-center overflow-visible'
		],
		jumpButton: [
			...quietButton,
			'pointer-events-auto -translate-y-[calc(100%+0.375rem)] gap-1 rounded-full bg-surface px-2.5 shadow-md',
			density.text.meta,
			'h-[calc(var(--meta-leading,1.125rem)+0.5rem)] [&_svg]:size-[0.875em]',
			// A finger's target with no change to the pill. The pill stands 0.375rem over the foot of
			// the scroller, which clips what goes past it: the rest of the target is over the pill.
			"before:absolute before:inset-x-0 before:content-['']",
			'before:bottom-[min(0px,max(-0.375rem,50%-var(--tap-target,0px)/2))]',
			'before:top-[min(0px,100%+0.375rem-var(--tap-target,0px))]',
			'hover:bg-surface-hover',
			'transition-[opacity,translate,background-color,color] starting:translate-y-[calc(100%-0.25rem)] starting:opacity-0',
			'motion-reduce:transition-none'
		],
		steps: 'flex flex-col -ms-[calc(var(--reasoning-mark)+var(--reasoning-gap))]',
		step: 'grid grid-cols-[var(--reasoning-mark)_minmax(0,1fr)] gap-x-(--reasoning-gap)',
		markBox: 'z-[1] grid h-(--reasoning-row) place-items-center',
		// One tile in every look, the Timeline's: a white disc with the control's edge, which covers
		// the rail and reads on the page, on the card and on the grey panel alike.
		mark: [
			'grid size-(--reasoning-mark) place-items-center rounded-full bg-surface text-ink-subtle shadow-tag',
			'[&_svg]:size-[calc(var(--reasoning-mark)*0.6)] [&_svg]:stroke-[2.25]'
		],
		// The step's label and its row of trailing marks; under them, on a failed step, what
		// happened and the retry; then the detail.
		stepBody: 'grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center [&>*]:col-span-2',
		stepTrigger: [
			// As tall as a row, and taller for a label of two lines, its first line level with the mark.
			'group/reasoning-step row-start-1 flex min-h-(--reasoning-row) min-w-0 cursor-pointer items-center gap-2 text-start',
			'py-[calc((var(--reasoning-row)-1lh)/2)]',
			'-mx-[var(--row-px,0.375rem)] rounded-[var(--row-radius,0.5rem)] corner-control px-[var(--row-px,0.375rem)]',
			'text-ink-muted outline-hidden transition-[box-shadow] duration-150',
			'hovered:bg-hover data-pressed:bg-hover data-focus-visible:shadow-focus',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45',
			// With nothing to open the row is not pressed (see the step's trigger).
			'[[data-reasoning-step]:not(:has([data-reasoning-step-detail]))_&]:pointer-events-none',
			// The label is as wide as its words; what follows it takes the far end.
			'[&>[data-reasoning-step-label]+*]:ms-auto'
		],
		// Two lines at most in every status, so a step does not change height as it fails. Not
		// stretched: in its own direction, its words would leave the start of a right-to-left row,
		// and aligning them there pushes the ellipsis of two lines out of the box.
		stepLabel: 'line-clamp-2 min-w-0 whitespace-normal',
		// The time, in figures of one width, so a count that runs does not jitter.
		stepTime: 'shrink-0 text-ink-subtle tabular-nums not-data-active:text-ink-subtle',
		stepStatus: 'grid size-[1em] shrink-0 place-items-center text-ink-subtle [&_svg]:size-[1em]',
		pending: 'size-[0.5em] rounded-full border-[1.5px] border-current',
		spinner: 'animate-spin motion-reduce:animate-none',
		stepChevron: [
			'size-[1.1em] shrink-0 text-ink-subtle transition-transform duration-150 ease-out motion-reduce:transition-none',
			'[@media(hover:hover)]:group-data-hovered/reasoning-step:text-ink-muted',
			'group-data-open/reasoning-step:rotate-180'
		],
		// The second line of a failed step, in two cells side by side: the words and the retry.
		// Each opens and closes with the disclosure's motion, its row from nothing to its height.
		// It clips while it moves; open and at rest it does not, as the button's hit area and ring
		// reach past it.
		failureRow: [
			'row-start-2 grid min-w-0 transition-[grid-template-rows,opacity,margin,visibility] duration-200 ease-out',
			'invisible grid-rows-[0fr] opacity-0 data-open:visible data-open:-mt-1 data-open:grid-rows-[1fr] data-open:opacity-100',
			'[&>*]:min-h-0 [&>*]:overflow-clip [&>*]:[transition:overflow_0s_allow-discrete]',
			'data-open:[&>*]:overflow-visible data-open:[&>*]:delay-200',
			'motion-reduce:transition-none motion-reduce:[&>*]:transition-none'
		],
		failureText: 'col-span-1! col-start-1',
		failureWords: 'flex h-(--reasoning-row) items-center text-ink-subtle tabular-nums',
		retryCell: 'col-span-1! col-start-2 justify-self-start',
		retry: [
			...quietButton,
			'hit-area ms-2 gap-1 rounded-[var(--control-radius,0.5rem)] corner-control px-1.5',
			'h-(--reasoning-row) [&_svg]:size-[0.9em]'
		],
		stepContent: [
			'row-start-3 overflow-hidden transition-[height,opacity] duration-200 ease-out h-(--collapsible-panel-height)',
			'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0',
			'motion-reduce:transition-none'
		],
		stepDetail: 'flex flex-col gap-1.5 pt-0.5 pb-2',
		// The code frame: the filled panel, its header row and its copy button 4px inside it, their
		// corners the frame's less those 4px.
		io: [
			surface.filled,
			'flex min-w-0 flex-col',
			'[&_[data-reasoning-step-trigger]]:flex [&_[data-reasoning-step-trigger]]:min-w-0 [&_[data-reasoning-step-trigger]]:flex-1 [&_[data-reasoning-step-trigger]]:cursor-pointer',
			'[&_[data-reasoning-step-trigger]]:items-center [&_[data-reasoning-step-trigger]]:gap-1.5 [&_[data-reasoning-step-trigger]]:h-(--reasoning-row)',
			'[&_[data-reasoning-step-trigger]]:rounded-[calc(var(--panel-radius,0.75rem)-var(--panel-pad,0.25rem))] [&_[data-reasoning-step-trigger]]:px-[var(--row-px,0.375rem)]',
			'[&_[data-reasoning-step-trigger]]:text-ink-muted [&_[data-reasoning-step-trigger]]:outline-hidden',
			'[&_[data-reasoning-step-trigger][data-hovered]]:bg-ink/4 [&_[data-reasoning-step-trigger][data-pressed]]:bg-ink/4',
			'[&_[data-reasoning-step-trigger][data-focus-visible]]:shadow-focus'
		],
		ioHeader: 'flex min-w-0 items-center gap-1 p-[var(--panel-pad,0.25rem)]',
		ioLabel: 'min-w-0 truncate text-start font-medium',
		copy: [
			...quietButton,
			'hit-area size-(--reasoning-row) rounded-[calc(var(--panel-radius,0.75rem)-var(--panel-pad,0.25rem))] [&_svg]:size-[1.05em]'
		],
		code: [
			'm-0 max-h-48 overflow-auto px-[calc(var(--row-px,0.375rem)+var(--panel-pad,0.25rem))] pt-0.5 pb-2.5',
			'font-mono text-[0.9em] leading-[1.6] whitespace-pre text-ink',
			'[scrollbar-width:thin] outline-hidden focus-visible:shadow-focus-inset rounded-b-[var(--panel-radius,0.75rem)]'
		],
		// The sources: a row of chips that opens on a list of the pages.
		sourcesTrigger: [
			'group/reasoning-sources flex min-w-0 cursor-pointer flex-wrap items-center gap-1 text-start outline-hidden',
			'h-auto min-h-(--reasoning-row) rounded-full transition-[box-shadow] duration-150',
			'data-focus-visible:shadow-focus'
		],
		chip: [
			'inline-flex max-w-[12rem] min-w-0 shrink-0 items-center gap-1 rounded-full bg-ink/5 ps-1 pe-2 text-ink-muted',
			density.text.caption,
			'h-[calc(var(--caption-leading,1rem)+0.25rem)] transition-colors duration-150 ease-out',
			'[@media(hover:hover)]:group-data-hovered/reasoning-sources:bg-ink/8 group-data-pressed/reasoning-sources:bg-ink/8',
			'[@media(hover:hover)]:group-data-hovered/reasoning-sources:text-ink'
		],
		more: [
			'inline-flex shrink-0 items-center rounded-full bg-ink/5 px-1.5 text-ink-muted tabular-nums',
			density.text.caption,
			'h-[calc(var(--caption-leading,1rem)+0.25rem)]'
		],
		favicon: 'size-3 shrink-0 rounded-full object-cover [&_svg]:size-3',
		domain: 'min-w-0 truncate',
		sourcesList: 'flex flex-col pt-1',
		source: [
			'group/source -mx-[var(--row-px,0.375rem)] flex min-w-0 items-start gap-2 rounded-[var(--row-radius,0.5rem)] corner-control px-[var(--row-px,0.375rem)] py-1',
			'text-ink-muted outline-hidden hover:bg-hover focus-visible:shadow-focus'
		],
		sourceFavicon:
			'mt-[0.15em] size-[1em] shrink-0 rounded-[3px] object-contain text-ink-subtle [&_svg]:size-[1em]',
		sourceText: 'flex min-w-0 flex-col',
		// As wide as its words, so it starts at the row's start whatever its own direction.
		sourceTitle: 'max-w-full self-start truncate text-ink group-hover/source:underline',
		// Left to right on every page, and at the start of the row: a long address is cut at its end.
		sourceUrl: 'truncate text-ink-subtle rtl:text-right'
	},
	variants: {
		variant: {
			// The line's row: a ghost button's, its fill reaching 8px past the words on each side.
			ghost: {
				trigger: [
					'w-fit max-w-full -mx-[var(--control-px,0.5rem)] px-[var(--control-px,0.5rem)]',
					density.radius,
					'hovered:bg-hover data-pressed:bg-hover'
				],
				// The scroller keeps a row's side room each side, 8px at least, so the rows' fills and the
				// rings are not clipped. With less, on touch, it scrolled sideways as focus moved.
				content: '-mx-[max(0.5rem,var(--row-px,0.375rem))] px-[max(0.5rem,var(--row-px,0.375rem))]',
				body: 'pt-1 pb-1'
			},
			outline: {
				root: disclosure.boxed.outline.box,
				trigger: [
					'm-[var(--panel-pad,0.25rem)] flex-1 rounded-[var(--row-radius,0.5rem)] corner-control',
					density.px.default,
					'hovered:bg-hover data-pressed:bg-hover'
				],
				chevron: 'ms-auto',
				// The rail ends with the words, not at the box's edge.
				body: 'mx-[calc(var(--control-px,0.5rem)+var(--panel-pad,0.25rem))] pb-3 before:bottom-3'
			},
			filled: {
				root: disclosure.boxed.filled.box,
				trigger: [
					'm-[var(--panel-pad,0.25rem)] flex-1 rounded-[var(--row-radius,0.5rem)] corner-control',
					density.px.default,
					'hovered:bg-ink/3 data-pressed:bg-ink/3'
				],
				chevron: 'ms-auto',
				// On the grey panel the kit's line is nearly the panel's own grey: the rail is drawn in
				// ink, as the Timeline's. The tile keeps the surface; the code frame a shade deeper.
				body: 'mx-[calc(var(--control-px,0.5rem)+var(--panel-pad,0.25rem))] pb-3 before:bottom-3 before:bg-ink/10',
				io: 'bg-ink/5'
			}
		},
		/**
		 * The type of the line and, a step smaller, of what it opens on; the rows of the steps, the
		 * marks and their gap follow, and every one of them grows on touch.
		 */
		size: {
			sm: {
				root: [
					density.text.meta,
					'[--reasoning-row:var(--control-height-sm,1.5rem)] [--reasoning-mark:1rem] [--reasoning-gap:0.375rem]',
					'touch:[--reasoning-mark:1.25rem] touch:[--reasoning-gap:0.5rem]'
				],
				trigger: density.control.sm,
				content: density.text.caption
			},
			default: {
				root: [
					density.text.row,
					'[--reasoning-row:var(--control-height-sm,1.5rem)] [--reasoning-mark:1.25rem] [--reasoning-gap:0.5rem]',
					'touch:[--reasoning-mark:1.5rem] touch:[--reasoning-gap:0.625rem]'
				],
				trigger: density.control.default,
				content: density.text.meta
			},
			lg: {
				root: [
					density.text.title,
					'[--reasoning-row:var(--control-height,1.625rem)] [--reasoning-mark:1.375rem] [--reasoning-gap:0.625rem]',
					'touch:[--reasoning-mark:1.625rem] touch:[--reasoning-gap:0.75rem]'
				],
				trigger: density.control.lg,
				content: density.text.label
			}
		}
	},
	compoundVariants: [
		// The boxed looks take the section row's height, as a collapsible's.
		{ variant: ['outline', 'filled'], size: 'sm', class: { trigger: density.control.default } },
		{ variant: ['outline', 'filled'], size: 'default', class: { trigger: density.section } },
		{ variant: ['outline', 'filled'], size: 'lg', class: { trigger: density.section } }
	],
	defaultVariants: { variant: 'ghost', size: 'default' }
});

/**
 * The tone of each status on the step's label, its mark and its trailing sign. Running reads in
 * the Shimmer's own ink; an error in the danger ink, on the words and the icons only.
 */
export const reasoningStatus = tv({
	slots: {
		label: '',
		mark: ''
	},
	variants: {
		status: {
			// The label is a Shimmer's text: its settled ink is written on `not-data-active`.
			pending: { label: 'not-data-active:text-ink-subtle', mark: 'text-ink-subtle/70' },
			running: { label: '', mark: 'text-ink-muted' },
			done: { label: 'not-data-active:text-ink-muted', mark: '' },
			error: {
				label: 'not-data-active:text-danger-ink',
				mark: 'text-danger-ink'
			}
		}
	},
	defaultVariants: { status: 'done' }
});

export type ReasoningVariant = NonNullable<VariantProps<typeof reasoningVariants>['variant']>;
export type ReasoningSize = NonNullable<VariantProps<typeof reasoningVariants>['size']>;

type Look = { variant: ReasoningVariant; size: ReasoningSize };

const LOOK = Symbol('reasoning-look');

export function setReasoningLook(read: () => Look) {
	setContext(LOOK, read);
}

/** The look of the root, as a getter: read it in a `$derived`, so a part follows a change. */
export function getReasoningLook(): () => Look {
	const read = getContext<(() => Look) | undefined>(LOOK);
	return () => read?.() ?? { variant: 'ghost', size: 'default' };
}

/** What a styled step tells its parts: its kind, its status and whether its time is known. */
export type ReasoningStepLook = {
	readonly kind: string | undefined;
	readonly status: ReasoningStepStatus;
	readonly timed: boolean;
	/** Whether the step has a detail to open: without one its row is not a control. */
	readonly openable: boolean;
	/** A `StepContent` says it is there, and is taken back with the returned call. */
	addDetail(): () => void;
};

const STEP = Symbol('reasoning-step');

export function setReasoningStepLook(look: ReasoningStepLook) {
	setContext(STEP, look);
}

export function getReasoningStepLook() {
	return getContext<ReasoningStepLook | undefined>(STEP);
}

/** Set by a tool's input or output: its trigger is the code frame's header, not a step's row. */
export type ReasoningBlockLook = { readonly label: string };

const BLOCK = Symbol('reasoning-block');

export function setReasoningBlockLook(look: ReasoningBlockLook | undefined) {
	setContext(BLOCK, look);
}

export function getReasoningBlockLook() {
	return getContext<ReasoningBlockLook | undefined>(BLOCK);
}
