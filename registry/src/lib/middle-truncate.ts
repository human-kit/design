/**
 * A long name cut in the middle, so its start and its end both show: `1797288114184…10336580.jpg`.
 * A file name cut at the end loses its extension, and with it what kind of file it is.
 *
 * On the server and without JavaScript it is pure CSS: the head shrinks behind an ellipsis, the
 * tail never shrinks. The browser clips the head at a whole letter, which leaves a gap before the
 * tail, and the tail is a few letters however wide the row. In the browser, `fitMiddle` writes the
 * two as one line of text instead, cut at the middle of what fits, and again as the width changes.
 *
 * ```svelte
 * {@const { head, tail } = splitMiddle(file.name)}
 * <span class={middleTruncate.root} title={file.name}>
 *   <span class="sr-only">{file.name}</span>
 *   <span class={middleTruncate.visual} dir="auto" aria-hidden="true" {@attach fitMiddle(file.name)}><span class={middleTruncate.head}>{head}</span><span class={middleTruncate.tail}>{tail}</span></span>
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
 * thus two halves of such a name can show in another order than the whole name. The tail is the
 * extension only if the stem ends with a right-to-left letter and the extension starts with a
 * letter that is not one, as `.pdf`. If not, the name is not split: it is all head, and the
 * ellipsis comes at its end.
 */
export function splitMiddle(name: string, keep = KEEP) {
	const chars = graphemes(name);
	const dot = chars.lastIndexOf('.');
	const extension = dot > 0 && chars.length - dot <= MAX_EXTENSION + 1 ? chars.length - dot : 0;
	const stem = chars.length - extension;
	let cut = Math.max(0, stem - keep);
	if (chars.some((char) => RTL_LETTER.test(char) || ARABIC_DIGIT.test(char))) {
		const first = chars[stem + 1] ?? '';
		const apart = /^\p{L}/u.test(first) && !RTL_LETTER.test(first);
		cut = RTL_LETTER.test(chars[stem - 1]) && apart ? stem : chars.length;
	}
	return { head: chars.slice(0, cut).join(''), tail: chars.slice(cut).join('') };
}

/**
 * Draws `name` in the visual part as one run of text, `start…end.ext`, as long as its room takes
 * and with about as much on each side of the ellipsis, the extension always whole. One run, so
 * the browser orders its directions as it does any line of text.
 */
export function fitMiddle(name: string) {
	return (visual: HTMLElement) => {
		const root = visual.parentElement;
		const chars = graphemes(name);
		if (!root) return;

		// Drawn over the halves, which go on giving the row its size: a line in the flow would ask
		// the row for the width of the whole name, and be measured against the room it asked for.
		const halves = Array.from(visual.children) as HTMLElement[];
		const line = document.createElement('span');
		line.style.cssText = 'position: absolute; top: 0; white-space: pre';
		visual.style.position = 'relative';
		visual.append(line);
		for (const half of halves) half.style.visibility = 'hidden';

		// The order in which the letters come back as room allows: the extension first, then one
		// at a time to the side that is narrower.
		const { tail } = splitMiddle(name, 0);
		const kept = tail === name ? 0 : graphemes(tail).length;
		const context = document.createElement('canvas').getContext('2d');

		const fit = () => {
			// Left over, if any, is at the row's end, whatever the direction of the name.
			const rtl = getComputedStyle(root).direction === 'rtl';
			line.style.left = rtl ? '' : '0';
			line.style.right = rtl ? '0' : '';
			const room = root.clientWidth;
			line.textContent = name;
			if (room <= 0 || line.offsetWidth <= room) return;
			const style = getComputedStyle(line);
			if (context) context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
			const width = (char: string) => context?.measureText(char).width ?? 1;

			let start = 0;
			let end = chars.length - kept;
			let left = 0;
			let right = chars.slice(end).reduce((sum, char) => sum + width(char), 0);
			const steps: [number, number][] = [[start, end]];
			while (start < end) {
				if (left <= right) left += width(chars[start++]);
				else right += width(chars[--end]);
				steps.push([start, end]);
			}
			const cut = ([start, end]: [number, number]) =>
				`${chars.slice(0, start).join('')}…${chars.slice(end).join('')}`;

			// The longest that fits, by halving: each try is a layout.
			let low = 0;
			let high = steps.length - 1;
			while (low < high) {
				const middle = Math.ceil((low + high) / 2);
				line.textContent = cut(steps[middle]);
				if (line.offsetWidth <= room) low = middle;
				else high = middle - 1;
			}
			line.textContent = cut(steps[low]);
		};

		// The parent too: a root as wide as its text would not say that there is more room.
		const observer = new ResizeObserver(fit);
		observer.observe(root);
		if (root.parentElement) observer.observe(root.parentElement);
		document.fonts.addEventListener('loadingdone', fit);
		fit();
		return () => {
			observer.disconnect();
			document.fonts.removeEventListener('loadingdone', fit);
			line.remove();
			visual.style.position = '';
			for (const half of halves) half.style.visibility = '';
		};
	};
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
