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
/** The most characters the tail takes over `KEEP` to hold a run whole: it never shrinks. */
const MAX_GROWTH = 8;

const LETTER = /^\p{L}/u;
const LETTER_OR_DIGIT = /^[\p{L}\p{N}]/u;
const RTL_LETTER =
	/^(?=\p{L})[\p{scx=Arabic}\p{scx=Hebrew}\p{scx=Syriac}\p{scx=Thaana}\p{scx=Nko}\p{scx=Adlam}]/u;

const segmenter =
	typeof Intl !== 'undefined' && 'Segmenter' in Intl
		? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
		: undefined;

/** The characters as a reader counts them: an emoji or an accented letter is one. */
function graphemes(text: string) {
	return segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);
}

/**
 * Where to cut so that the two halves do not break a run. A cut inside a Hebrew or Arabic word
 * draws the word in two pieces, and Arabic letters lose their joined shapes. A cut inside a run
 * that reads against the direction of the name (Hebrew in a Latin name, Latin or digits in a
 * Hebrew one) changes the places of its two parts. The answer is the start of that word or run.
 */
function wholeRuns(chars: string[], cut: number) {
	const rtlName = RTL_LETTER.test(chars.find((char) => LETTER.test(char)) ?? '');
	let start = cut;
	while (start > 0 && RTL_LETTER.test(chars[start - 1]) && RTL_LETTER.test(chars[start] ?? ''))
		start--;

	/** Against the name's direction, with it, or neither: a space, a hyphen. */
	const side = (char: string) => {
		if (RTL_LETTER.test(char)) return rtlName ? 'with' : 'against';
		if (rtlName) return LETTER_OR_DIGIT.test(char) ? 'against' : undefined;
		return LETTER.test(char) ? 'with' : undefined;
	};
	if (chars.slice(start).map(side).find(Boolean) !== 'against') return start;
	for (let index = start - 1; index >= 0; index--) {
		const at = side(chars[index]);
		if (at === 'with') break;
		if (at === 'against') start = index;
	}
	return start;
}

/**
 * Splits a name into the head that shrinks and the tail that always shows: the last `keep`
 * characters of the stem and the extension. Only the last extension counts, `.gz` of
 * `archive.tar.gz`; the stem's last characters keep the `.tar` in sight anyway. A dotfile such as
 * `.env` has no extension. A name too short to cut is all tail, and the head is empty.
 *
 * The cut does not go into a Hebrew or Arabic word, nor into a run that reads against the
 * direction of the name: the tail then starts where that word or run starts. If this makes the
 * tail too long, or leaves no head, the tail is the extension only, and the head shows the start
 * of the run and an ellipsis.
 */
export function splitMiddle(name: string, keep = KEEP) {
	const chars = graphemes(name);
	const dot = chars.lastIndexOf('.');
	const extension = dot > 0 && chars.length - dot <= MAX_EXTENSION + 1 ? chars.length - dot : 0;
	const stem = chars.length - extension;
	let cut = Math.max(0, stem - keep);
	const whole = wholeRuns(chars, cut);
	if (whole !== cut) cut = whole === 0 || stem - whole > keep + MAX_GROWTH ? stem : whole;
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
