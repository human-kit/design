import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/*
 * The states and edges of the cells are written once, on the table, as rules over its
 * descendants: written on each cell, the classes were most of the page's weight on a long table.
 * Tailwind needs every class written out whole, thus each prefix is repeated.
 */

/**
 * The keyboard's focus on a cell, a head or a row: the kit's inset ring, drawn 2px inside the
 * box. Drawn on the box's own edge it touched the rules and the card's edge, and on a narrow
 * cell, as the checkbox's, it read as a tinted square beside the box. The checkbox's cell is
 * left out: the box shows the focus itself, with its own ring.
 */
const focusRing = [
	"[&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:pointer-events-none [&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:absolute [&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:inset-0.5 [&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:z-1 [&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:rounded-md [&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:shadow-focus-inset [&_:is(td,th,tr)[data-focus-visible]:not(.table-check)]:after:content-['']",
	'[&_.table-check[data-focus-visible]>[data-table-checkbox]]:shadow-focus [&_.table-check>[data-table-checkbox]:focus-visible]:shadow-focus'
];

/**
 * A row that a press chooses or opens greys under the pointer, where a pointer can hover: a tap
 * on a phone leaves no grey behind. A chosen one stays grey. The
 * fill is a variable, so a pinned cell can lay it over its own opaque surface.
 */
/**
 * On a touch device a row that a press chooses or opens, and one with a chevron, takes the 44px of
 * a thumb: the row is the target. A row that only shows its data keeps its 32px.
 */
const touchRows = [
	'touch:[&_tbody_tr[data-actionable]>*]:h-11',
	'touch:[&[data-selection-mode=single]_tbody_tr>*]:h-11',
	'touch:[&[data-selection-mode=multiple]_tbody_tr>*]:h-11',
	'touch:[&_tbody_tr[role=row]:has([aria-expanded])>*]:h-11',
	'touch:[&_tbody_tr[data-table-section]:has([aria-expanded])>*]:h-11',
	// A name that sorts is a button: its line takes the 44px of a thumb.
	'touch:[&_thead_th[data-sortable]]:h-11'
];

const rowFill = [
	'[--row-fill:transparent]',
	'[&_tbody_tr[data-selected]]:[--row-fill:var(--color-hover)]',
	// A row sliding to its place as rows fold above it is opaque for that long: the frame's
	// surface under its own fill, as a pinned cell is, so the rows it passes over do not show through.
	'[&_tbody_tr[data-folding]]:[background:linear-gradient(var(--row-fill),var(--row-fill)),var(--table-surface)]',
	'[@media(hover:hover)]:[&_tbody_tr[data-actionable]:not([data-disabled]):hover]:[--row-fill:var(--color-hover)]',
	'[@media(hover:hover)]:[&[data-selection-mode=single]_tbody_tr:not([data-disabled]):hover]:[--row-fill:var(--color-hover)]',
	'[@media(hover:hover)]:[&[data-selection-mode=multiple]_tbody_tr:not([data-disabled]):hover]:[--row-fill:var(--color-hover)]'
];

/**
 * A pinned cell paints the surface under the row's grey, and the rule between the pinned columns
 * and the ones scrolling under them, on the inner side of the pinned group only. The edge is
 * found from the neighbours rather than from `data-pin-edge`, which a header cell can keep from
 * before the next pinned column registered.
 */
const pinned = [
	'[&_[data-pinned]]:[background:linear-gradient(var(--row-fill),var(--row-fill)),var(--table-surface)]',
	'[&_[data-pinned=left]:not(:has(+[data-pinned=left]))]:shadow-[inset_-1px_0_0_var(--color-line)]',
	'[&_[data-pinned=right]:not([data-pinned=right]+*)]:shadow-[inset_1px_0_0_var(--color-line)]'
];

/**
 * The rules: none under the last row of the body, which the card's edge closes (a virtualized
 * body ends in a spacer, thus the last row that is not one); one over the footer. The cell that
 * names a row is a `th`: medium, never the bold of the browser. The cell after the checkbox
 * starts its text 4px in, 16px from the box.
 */
const cells = [
	'[&_tbody>tr:nth-last-child(1_of_:not([data-virtual-spacer]))>*]:border-b-0',
	'[&_tfoot_td]:border-t [&_tfoot_td]:border-b-0 [&_tfoot_td]:font-medium',
	'[&_tbody_th]:font-medium',
	'[&_.table-check+*]:ps-1'
];

/**
 * The rules keep off the box's edges: the first and last cell of a row start and end them where
 * their text does (`--table-rule-inset`, 0 runs them edge to edge). Drawn as the cell's border
 * image, so the row keeps its height and a pinned cell keeps its own background.
 */
const ruleInset = [
	'[&_:is(thead,tbody)_tr>*:first-child]:[border-image:linear-gradient(to_right,transparent_var(--table-rule-inset,0.75rem),var(--color-line)_0)_0_0_1]',
	'[&_:is(thead,tbody)_tr>*:last-child]:[border-image:linear-gradient(to_left,transparent_var(--table-rule-inset,0.75rem),var(--color-line)_0)_0_0_1]',
	'rtl:[&_:is(thead,tbody)_tr>*:first-child]:[border-image:linear-gradient(to_left,transparent_var(--table-rule-inset,0.75rem),var(--color-line)_0)_0_0_1]',
	'rtl:[&_:is(thead,tbody)_tr>*:last-child]:[border-image:linear-gradient(to_right,transparent_var(--table-rule-inset,0.75rem),var(--color-line)_0)_0_0_1]',
	// A row of one cell, as a section's name: off both edges.
	'[&_:is(thead,tbody)_tr>*:only-child:only-child]:[border-image:linear-gradient(to_right,transparent_var(--table-rule-inset,0.75rem),var(--color-line)_0_calc(100%-var(--table-rule-inset,0.75rem)),transparent_0)_0_0_1]'
];

/**
 * On a frame under 30rem, as a phone's, pins would leave no room to scroll in: the column at the
 * end goes back into its place, and so does a pinned checkbox, whose neighbour takes the start.
 */
const narrowPins = [
	'@max-[30rem]/table:[&_[data-pinned=right]]:static! @max-[30rem]/table:[&_[data-pinned=right]]:shadow-none!',
	'@max-[30rem]/table:[&_.table-check[data-pinned=left]]:static!',
	'@max-[30rem]/table:[&_.table-check[data-pinned=left]+[data-pinned=left]]:start-0!'
];

/**
 * A column takes the width of its words, up to 16rem: nothing is cut unless the app asks
 * (`truncate`). A table that fits its frame by wrapping to two lines does, and one that has to
 * scroll takes those widths whole (scroll-cue.ts). Columns with grips, pins or `fr` widths, and a
 * virtualized body, keep the widths they are told, as does a table that truncates; a virtualized
 * one keeps its one-line rows.
 */
const words = [
	'[&:not(:has([data-table-column-resizer],[data-pinned],[data-virtual-spacer],[data-table-column-fill],.truncate))]:table-auto!',
	'data-[table-natural]:w-max!',
	'[&:has([data-table-column-resizer],[data-virtual-spacer])_tbody_:is(td,th)]:whitespace-nowrap',
	// A number or a code is not broken: `tabular-nums` and cells aligned to the end keep one line.
	'[&_tbody_:is(.tabular-nums,.text-end)]:whitespace-nowrap'
];

/**
 * Rows of data in columns. Rows are 32px, a hairline between them; the header is a line of
 * muted names over a rule, and it stays at the top while the rows scroll under it. The grey of
 * the kit marks the row under the pointer, when a row can be pressed, and the chosen ones; a
 * chosen row keeps its ink, no colour of the brand. A pinned column paints the surface under
 * that grey, so the columns scrolling under it never show through.
 */
export const tableVariants = tv({
	slots: {
		// A container, so the empty row can be as wide as the frame rather than the table.
		frame: 'group/table-frame @container/table relative flex w-full items-start overflow-auto',
		// As wide as the table, and no narrower than the frame.
		track: 'w-fit min-w-full shrink-0',
		// What passes under a side blurs into the surface. Each stands where the columns that stay
		// end, and is as tall as what shows.
		edgeLeft:
			'top-0 left-(--table-pin-left) [--scroll-edge-color:var(--table-surface)] [--scroll-edge-size:2rem] rtl:order-last',
		edgeRight:
			'top-0 right-(--table-pin-right) [--scroll-edge-color:var(--table-surface)] [--scroll-edge-size:2rem] rtl:order-first',
		table: [
			'w-full border-separate border-spacing-0 text-ink',
			density.text.label,
			rowFill,
			touchRows,
			pinned,
			narrowPins,
			// theme.css draws it.
			'table-lead',
			words,
			cells,
			ruleInset,
			focusRing
		],
		header: '',
		body: '',
		footer: '',
		row: 'group/row relative bg-(--row-fill) transition-ink outline-hidden data-disabled:text-ink-subtle',
		// A word longer than its column ends in an ellipsis rather than running under the next one.
		cell: 'relative h-8 max-w-64 overflow-hidden border-b border-line px-3 py-1 text-start align-middle font-normal text-ellipsis outline-hidden',
		// Sticky over the rows, on the frame's surface. The primitive sets `position: relative`
		// on the head for its grip, thus `sticky!`; a pinned head stays sticky on both axes.
		head: [
			'sticky! top-0 z-2 h-8 border-b border-line bg-(--table-surface) px-3 text-start align-middle font-normal whitespace-nowrap text-ink-muted outline-hidden',
			density.text.meta
		],
		// The column's name is the button. The arrow says which way once it sorts; before, a faint
		// pair shows under the pointer only. In a column aligned to the end the arrow leads, so
		// the name ends where the numbers under it end.
		// In a rounded frame a column's name can end near its top corner, 3.5px under the frame's
		// top: there its grey takes the corner of a row in a panel, set by the frame, so the two
		// run parallel wherever the columns fall (6px stood inside a 13px corner on touch).
		sort: [
			'group/sort hit-area relative -mx-1 inline-flex h-6 cursor-pointer items-center gap-1 rounded-[max(var(--table-sort-radius,var(--radius-md)),var(--pill-radius,0px))] corner-control px-1 outline-hidden',
			'transition-ink hover:bg-hover hover:text-ink data-sorted:text-ink in-[.text-end]:flex-row-reverse',
			'data-focus-visible:shadow-focus focus-visible:shadow-focus',
			'[&_svg]:size-3.5 [&_svg]:shrink-0'
		],
		sortIcon:
			'text-ink-subtle opacity-0 transition-opacity duration-150 group-hover/sort:opacity-100 group-data-focus-visible/sort:opacity-100',
		// A grip at the column's end, 8px wide, the rule drawn by the primitive in its middle.
		resizer: [
			'hit-area absolute inset-y-1.5 -end-1 z-1 flex w-2 cursor-col-resize justify-center text-line outline-hidden',
			'hover:text-ink-subtle data-resizing:text-ink data-focus-visible:text-ink',
			// The primitive's `touch-action: none` keeps a finger's drag from panning the page. With
			// no touch input it does nothing, and it still cost: drawn inside a scrolling box, it made
			// Chrome rebuild the compositing layers of the whole page on every frame of that scroll.
			'not-any-pointer-coarse:touch-auto!'
		],
		// The 16px box in a 40px column: 12px at its sides, the inset of every other cell, and 8px
		// over and under it.
		check:
			'table-check w-10 px-0 [&>[data-table-checkbox]]:mx-auto [&>[data-table-checkbox]]:flex touch:z-1 touch:overflow-visible touch:ps-1',
		// A cell of buttons, as a row's menu: a 24px button with 8px at its sides, so its icon
		// sits where the text of a cell starts.
		actions: 'table-actions w-10 px-2 [&>*]:mx-auto [&>*]:flex',
		// The message stays in view on a table wider than its frame: as wide as the frame and
		// held at its start while the columns scroll.
		empty: '[&>td]:h-24 [&>td]:p-0 [&>td]:text-ink-subtle',
		emptyContent: 'sticky start-0 flex w-[100cqw] items-center justify-center px-3 text-center',
		// Held at the start of the frame while the columns scroll, and as wide as it.
		sectionContent: 'sticky start-3 z-11 w-[calc(100cqw-1.5rem)]',
		section: [
			'relative outline-hidden [&>td]:h-8 [&>td]:border-b [&>td]:border-line [&>td]:bg-ink/2 [&>td]:px-3',
			'[&>td]:text-[length:var(--caption-text,0.6875rem)]/[var(--caption-leading,1rem)] [&>td]:font-medium [&>td]:text-ink-muted'
		]
	},
	variants: {
		variant: {
			// A card of its own around the rows.
			outline: {
				frame:
					'rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm [--table-surface:var(--color-surface)] [--table-sort-radius:var(--row-radius,0.5rem)]'
			},
			// On a soft grey with no edge, as a filled field. The sticky header and the pinned columns
			// need it opaque, so it is mixed over the surface: a step under the canvas in light, well
			// over it in dark.
			filled: {
				frame:
					'rounded-[var(--panel-radius,0.75rem)] bg-(--table-surface) [--table-surface:color-mix(in_oklch,var(--color-ink)_9%,var(--color-surface))] dark:[--table-surface:color-mix(in_oklch,var(--color-ink)_7%,var(--color-surface))] [--table-sort-radius:var(--row-radius,0.5rem)]'
			},
			// Rows straight on the ground it sits on. At rest the header and the pinned columns paint
			// nothing; with something under them they paint `--table-surface`, the card's white:
			// set it to the ground when that is another.
			ghost: {
				frame: '[--table-surface:var(--color-surface)]',
				table: [
					'group-[:not([data-stuck])]/table-frame:[&_thead_th:not([data-pinned])]:bg-transparent',
					'group-[:not([data-stuck]):not([data-overflow-x])]/table-frame:[&_[data-pinned]]:[background:linear-gradient(var(--row-fill),var(--row-fill))]'
				]
			}
		},
		// theme.css draws it (`table-stack`).
		stack: {
			never: {},
			narrow: { table: '@max-[30rem]/table:table-stack' },
			always: { table: 'table-stack' }
		}
	},
	defaultVariants: { variant: 'outline', stack: 'never' }
});

export const tableStyles = tableVariants();
