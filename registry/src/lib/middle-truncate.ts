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
/** The letters of the right-to-left scripts that also order the numbers after them. */
const ARABIC_LETTER = /^(?=\p{L})[\p{scx=Arabic}\p{scx=Syriac}\p{scx=Thaana}]/u;
/** Digits that read as right-to-left text wherever they stand. */
const ARABIC_DIGIT = /^[\u0660-\u0669]/;
/** One of these between two numbers makes them one. */
const NUMBER_SEPARATOR = /^[+\-,./:\u00a0]$/;
const NUMBER = /^\p{Nd}/u;
/** A sign that is read with the number beside it: `#12`, `50%`, `$8`. */
const NUMBER_SIGN = /^[#%\u00b0\u00b1\u2030-\u2034\u066a\p{Sc}]/u;
/** The pairs that the bidi algorithm orders together. */
const BRACKETS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

const segmenter =
	typeof Intl !== 'undefined' && 'Segmenter' in Intl
		? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
		: undefined;

/** The characters as a reader counts them: an emoji or an accented letter is one. */
function graphemes(text: string) {
	return segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);
}

/** The last letter before `chars[end]`, empty when there is none. */
function letterBefore(chars: string[], end: number) {
	for (let index = end - 1; index >= 0; index--) if (LETTER.test(chars[index])) return chars[index];
	return '';
}

/** Whether a pair of brackets opens before `chars[at]` and closes from it on. */
function splitsBrackets(chars: string[], at: number) {
	const open: { closer: string; index: number }[] = [];
	for (let index = 0; index < chars.length; index++) {
		if (BRACKETS[chars[index]]) open.push({ closer: BRACKETS[chars[index]], index });
		let match = open.length - 1;
		while (match >= 0 && open[match].closer !== chars[index]) match--;
		if (match < 0) continue;
		if (open[match].index < at && index >= at) return true;
		open.length = match;
	}
	return false;
}

/**
 * Whether two halves cut before `chars[at]` draw a word in two pieces, or the characters in another
 * order than the whole name. Each half is laid out alone, thus a run that reads against the
 * direction of the name (Hebrew in a Latin name, Latin or digits in a Hebrew one) must stay in one
 * of them, and so must a pair of brackets and a number with its sign. A cut inside a Hebrew or
 * Arabic word also loses the joined shapes of Arabic letters.
 * A name with nothing that reads right to left draws the same wherever it is cut.
 */
function breaks(chars: string[], at: number) {
	if (at <= 0 || at >= chars.length) return false;
	if (!chars.some((char) => RTL_LETTER.test(char) || ARABIC_DIGIT.test(char))) return false;
	const [before, after] = [chars[at - 1], chars[at]];
	if (RTL_LETTER.test(before) && RTL_LETTER.test(after)) return true;
	if (NUMBER_SIGN.test(before) && (NUMBER.test(after) || NUMBER_SIGN.test(after))) return true;
	if (NUMBER_SIGN.test(after) && NUMBER.test(before)) return true;
	if (splitsBrackets(chars, at)) return true;
	// The nearest letter or digit on each side: what stands between them has no direction.
	let left = at - 1;
	while (left >= 0 && !LETTER_OR_DIGIT.test(chars[left])) left--;
	let right = at;
	while (right < chars.length && !LETTER_OR_DIGIT.test(chars[right])) right++;
	if (left < 0 || right === chars.length) return false;
	const isNumber = (index: number) => !LETTER.test(chars[index]);
	// A number after Arabic letters is ordered by them: alone in the tail it would lose that.
	if (isNumber(right) && ARABIC_LETTER.test(letterBefore(chars, at))) return true;

	const rtlName = RTL_LETTER.test(chars.find((char) => LETTER.test(char)) ?? '');
	// Digits read with the right-to-left word before them; after a Latin one, with it.
	const against = (index: number) => {
		if (!isNumber(index)) return RTL_LETTER.test(chars[index]) !== rtlName;
		return (
			rtlName || ARABIC_DIGIT.test(chars[index]) || RTL_LETTER.test(letterBefore(chars, index))
		);
	};
	if (!against(left) || !against(right)) return false;
	// In a Hebrew or Arabic name a number is a run of its own: what a space or a sign parts from it
	// does not move with it, unless that joins two numbers into one.
	const word = letterBefore(chars, left);
	const apart = rtlName && isNumber(left) && (!word || RTL_LETTER.test(word)) && right - left > 1;
	const joined = isNumber(right) && right - left === 2 && NUMBER_SEPARATOR.test(chars[left + 1]);
	return !apart || joined;
}

/**
 * Splits a name into the head that shrinks and the tail that always shows: the last `keep`
 * characters of the stem and the extension. Only the last extension counts, `.gz` of
 * `archive.tar.gz`; the stem's last characters keep the `.tar` in sight anyway. A dotfile such as
 * `.env` has no extension. A name too short to cut is all tail, and the head is empty.
 *
 * The cut does not go into a Hebrew or Arabic word, nor into a run that reads against the
 * direction of the name, and in a name with right-to-left text it does not part two brackets or a
 * number from its sign: the tail then starts before what the cut would break. If this makes the
 * tail too long, or leaves no head, the tail is the extension only, and the head shows the start
 * of the run and an ellipsis. If the extension is in one run with the end of the stem, the name
 * is not split: it is all head, and is cut at its end when it does not fit.
 */
export function splitMiddle(name: string, keep = KEEP) {
	const chars = graphemes(name);
	const dot = chars.lastIndexOf('.');
	const extension = dot > 0 && chars.length - dot <= MAX_EXTENSION + 1 ? chars.length - dot : 0;
	const stem = chars.length - extension;
	let cut = Math.max(0, stem - keep);
	let whole = cut;
	while (breaks(chars, whole)) whole--;
	if (whole !== cut) {
		cut = whole === 0 || stem - whole > keep + MAX_GROWTH ? stem : whole;
		if (breaks(chars, cut)) cut = chars.length;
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
