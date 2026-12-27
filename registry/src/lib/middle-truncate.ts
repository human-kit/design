/**
 * A long name cut in the middle, so its start and its end both show: `1797288114184…10336580.jpg`.
 * A file name cut at the end loses its extension, and with it what kind of file it is.
 *
 * Pure CSS once the name is split, so it draws the same on the server and without JavaScript:
 * the head shrinks behind an ellipsis, the tail never shrinks. A name that fits shows whole, with
 * no ellipsis and no gap at the join.
 *
 * ```svelte
 * {@const { head, tail } = splitMiddle(file.name)}
 * <span class={middleTruncate.root} title={file.name}>
 *   <span class="sr-only">{file.name}</span>
 *   <span class={middleTruncate.visual} dir="auto" aria-hidden="true"><span class={middleTruncate.head}>{head}</span><span class={middleTruncate.tail}>{tail}</span></span>
 * </span>
 * ```
 *
 * Give the drawn halves `dir="auto"`. The halves then stand in the order in which the name reads.
 * Without it, a Latin name on a right-to-left page shows its end first.
 *
 * The two halves are flex items, and the browser reads flex items as blocks: a screen reader would
 * hear two words and a copy would hold a line break. So the drawn halves are hidden from assistive
 * technology and cannot be selected, and the whole name sits beside them in a visually hidden
 * span: that is what a screen reader reads and what a selection copies. The tradeoff: a part of
 * the name cannot be highlighted on its own; selecting the row or the list copies the full name.
 */

/** How many characters of the stem stay at the end, before the extension. */
const KEEP = 6;
/** An extension longer than this is part of the name: `notes.about the trip` has none. */
const MAX_EXTENSION = 10;

const RTL_LETTER =
	/^(?=\p{L})[\p{scx=Arabic}\p{scx=Hebrew}\p{scx=Syriac}\p{scx=Thaana}\p{scx=Nko}\p{scx=Adlam}]/u;
/** The letters of the right-to-left scripts that also order the numbers after them. */
const ARABIC_LETTER = /^(?=\p{L})[\p{scx=Arabic}\p{scx=Syriac}\p{scx=Thaana}]/u;
/** Digits that read as right-to-left text wherever they stand. */
const ARABIC_DIGIT = /^[\u0660-\u0669]/;

const segmenter =
	typeof Intl !== 'undefined' && 'Segmenter' in Intl
		? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
		: undefined;

/** The characters as a reader counts them: an emoji or an accented letter is one. */
function graphemes(text: string) {
	return segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);
}

/**
 * Splits a name into the head that shrinks and the tail that always shows: the last `keep`
 * characters of the stem and the extension. Only the last extension counts, `.gz` of
 * `archive.tar.gz`; the stem's last characters keep the `.tar` in sight anyway. A dotfile such as
 * `.env` has no extension. A name too short to cut is all tail, and the head is empty.
 *
 * A name with right-to-left text has a different rule. The browser puts each half in order alone,
 * thus two halves of such a name can show in another order than the whole name. If the stem ends
 * with a right-to-left letter, the tail is the extension only. If not, the name is not split: it is
 * all head, and the ellipsis comes at its end. This also occurs when the stem ends with an Arabic
 * letter and the extension starts with a digit, as `.7z`: alone, the digit reads in another way.
 */
export function splitMiddle(name: string, keep = KEEP) {
	const chars = graphemes(name);
	const dot = chars.lastIndexOf('.');
	const extension = dot > 0 && chars.length - dot <= MAX_EXTENSION + 1 ? chars.length - dot : 0;
	const stem = chars.length - extension;
	let cut = Math.max(0, stem - keep);
	if (chars.some((char) => RTL_LETTER.test(char) || ARABIC_DIGIT.test(char))) {
		const orders = ARABIC_LETTER.test(chars[stem - 1]) && /^\p{Nd}/u.test(chars[stem + 1] ?? '');
		cut = RTL_LETTER.test(chars[stem - 1]) && !orders ? stem : chars.length;
	}
	return { head: chars.slice(0, cut).join(''), tail: chars.slice(cut).join('') };
}

/** Written out whole, as Tailwind finds a class only as it reads in the source. */
export const middleTruncate = {
	/** Takes the room it is given and no more; put the whole name in its `title`. */
	root: 'flex min-w-0',
	/** The two drawn halves, `aria-hidden`: the visually hidden name speaks and copies for them. */
	visual: 'flex min-w-0 select-none',
	/** Shrinks first, behind an ellipsis. Spaces kept as typed, so none is lost at the join. */
	head: 'min-w-0 overflow-hidden text-ellipsis whitespace-pre',
	/** Never shrinks. */
	tail: 'shrink-0 whitespace-pre'
} as const;
