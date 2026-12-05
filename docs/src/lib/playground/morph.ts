import { EASE_OUT, reducedMotion } from '$lib/motion';

/** As the IVF tracker's Morph: 200ms on a strong ease-out, a light blur clearing. */
const DURATION = 200;
const timing = { duration: DURATION, easing: EASE_OUT };

/**
 * The parts a morph moves. Not a copy on its way out, and nothing in an inert subtree: that is a
 * component's own measuring copy (Overflow Row's mirror), unseen, whose sizes the component reads
 * on every frame. Grown or shrunk by the morph, it fed the row widths from the middle of the
 * animation, and items and the count came and went before settling.
 */
const PARTS = ':not([data-leaving]):not([inert]):not([inert] *)';

/**
 * The morphs still playing. A change that comes while they play (a size picked back before the
 * last one settled) has to measure where its layout lands without them: a morph holds the box at
 * its own sizes, so the new size read the same as the old, nothing eased, and the box snapped to
 * it when the old morph ended. `play` stops them once the snapshot has taken where they stood.
 */
const playing = new Set<Animation>();

/**
 * The morphs of the change being played. A change is drawn in the same task as the work it set
 * off (the code panel, the select closing), and at a slow CPU that task can outlast most of the
 * 200ms before a frame is painted: the morph showed up already over. Each one caught like that
 * starts again on the first frame painted, so all of it is seen and its parts stay in step.
 */
let batch: Animation[] = [];

/** Longer than this between the change and its first frame, a morph starts over. */
const LATE = 50;

function run(
	element: Element,
	frames: Keyframe[] | PropertyIndexedKeyframes,
	options: KeyframeAnimationOptions
) {
	const animation = element.animate(frames, options);
	batch.push(animation);
	playing.add(animation);
	const done = () => playing.delete(animation);
	animation.finished.then(done, done);
	return animation;
}

function stopPlaying() {
	for (const animation of playing) animation.cancel();
	playing.clear();
}

function startOnFirstFrame() {
	const started = batch;
	batch = [];
	if (started.length === 0) return;
	requestAnimationFrame(() => {
		for (const animation of started) {
			const time = Number(animation.currentTime ?? 0);
			if (animation.playState === 'running' && time > LATE) animation.currentTime = 0;
		}
	});
}

type Place = {
	parent: Element;
	after: ChildNode[];
	width: number;
	height: number;
	/** Its type, its sides' padding and its corner, which a size changes with the box. */
	look: Keyframe;
	/** How far it showed: a part caught in its own grow is still half faded. */
	seen: Keyframe;
	/** Its words, to tell a count that changed in place ("+3" turning "+5"). */
	text: string;
	x: number;
	y: number;
};
type Snapshot = {
	sizes: Map<Element, DOMRect>;
	paddings: Map<Element, [string, string]>;
	known: Set<Element>;
	places: Map<Element, Place>;
	shown: Map<Element, boolean>;
};

/**
 * Takes what the preview holds before a prop changes: the size of each piece it shows, and every
 * element in it with its place. Call `play` with it once the change is drawn.
 */
export function snapshot(preview: HTMLElement): Snapshot {
	const pieces = [...preview.children];
	const all = [...preview.querySelectorAll(PARTS)];
	const rects = new Map(all.map((element) => [element, element.getBoundingClientRect()]));
	return {
		sizes: new Map(pieces.map((piece) => [piece, piece.getBoundingClientRect()])),
		paddings: new Map(
			pieces.map((piece) => {
				const style = getComputedStyle(piece);
				return [piece, [style.paddingLeft, style.paddingRight]];
			})
		),
		known: new Set([preview, ...all]),
		shown: new Map(
			all.map((element) => [element, getComputedStyle(element).visibility === 'visible'])
		),
		places: new Map(
			all.map((element) => [
				element,
				{
					...offset(element, rects),
					parent: element.parentElement!,
					// Every node after it, not only elements: a label is a bare text node, and the
					// framework's markers right after a part go out with it.
					after: following(element),
					width: rects.get(element)!.width,
					height: rects.get(element)!.height,
					look: lookOf(element),
					seen: seenOf(element),
					text: element.textContent ?? ''
				}
			])
		)
	};
}

function lookOf(element: Element): Keyframe {
	const style = getComputedStyle(element);
	return {
		fontSize: style.fontSize,
		paddingLeft: style.paddingLeft,
		paddingRight: style.paddingRight,
		borderRadius: style.borderRadius
	};
}

function seenOf(element: Element): Keyframe {
	const style = getComputedStyle(element);
	return {
		opacity: style.opacity,
		scale: style.scale === 'none' ? '1' : style.scale,
		filter: style.filter === 'none' ? 'blur(0)' : style.filter
	};
}

/** Where an element stands in its parent, so a parent that moved does not count as a move of it. */
function offset(element: Element, rects?: Map<Element, DOMRect>) {
	const own = rects?.get(element) ?? element.getBoundingClientRect();
	const parent = element.parentElement!;
	const box = rects?.get(parent) ?? parent.getBoundingClientRect();
	// A wrapper with `display: contents` draws no box: the element is placed in the page then.
	if (box.width === 0 && box.height === 0) return { x: own.x, y: own.y };
	return { x: own.x - box.x, y: own.y - box.y };
}

/** Whether a piece draws a box of its own: a fill, a border or a shadow, whose size shows. */
function boxed(piece: Element) {
	const style = getComputedStyle(piece);
	const paints = (look: CSSStyleDeclaration) =>
		look.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
		look.backgroundImage !== 'none' ||
		look.boxShadow !== 'none';
	// An avatar draws its edge on `::after` and its rounded shape by clipping its fill: neither
	// shows on the element itself, yet both snap to the new size unless it eases too.
	const edged = ['::before', '::after'].some((pseudo) => {
		const look = getComputedStyle(piece, pseudo);
		return look.content !== 'none' && look.display !== 'none' && paints(look);
	});
	const clips = style.overflow !== 'visible' && parseFloat(style.borderTopLeftRadius) > 0;
	return (
		paints(style) ||
		edged ||
		clips ||
		parseFloat(style.borderTopWidth) + parseFloat(style.borderLeftWidth) > 0
	);
}

/**
 * Every part of a piece slides from where it stood to where it stands, as options that go from
 * a column to a row. Each moves only by what it moved within its parent: the parent carries it the
 * rest of the way.
 */
function slide(piece: Element, before: Snapshot) {
	// The shapes inside an icon scale with it: they are not parts of their own.
	const parts = [piece, ...piece.querySelectorAll(`${PARTS}:not(svg *)`)].filter((element) => {
		const place = before.places.get(element);
		return place && place.parent === element.parentElement;
	});
	// First the boxes inside it that changed size (a field a size up): they ease to it, as a boxed
	// piece does. Their sizes are all read before any is set back, so none reads another's start.
	const sizes = new Map(parts.map((element) => [element, element.getBoundingClientRect()]));
	for (const element of parts) {
		const place = before.places.get(element)!;
		const size = sizes.get(element)!;
		const grew =
			Math.abs(place.width - size.width) >= 0.5 || Math.abs(place.height - size.height) >= 0.5;
		// An icon eases too: a size up takes it a step up with the type.
		if (!grew || !(boxed(element) || element instanceof SVGSVGElement)) continue;
		// The size is held by the frames alone: a part that stretches in its row (a line between
		// two steps) or has a floor would keep its own size and ignore them.
		const held = {
			flexGrow: '0',
			flexShrink: '0',
			flexBasis: 'auto',
			minWidth: '0px',
			minHeight: '0px',
			overflow: 'clip'
		};
		const from = { ...held, ...place.look, width: `${place.width}px`, height: `${place.height}px` };
		const to = {
			...held,
			...lookOf(element),
			width: `${size.width}px`,
			height: `${size.height}px`
		};
		// A rule that turns from a row into a column (the line of a stepper) would pass through a
		// thick bar if both sides eased at once: it draws back into a dot, then runs out the new way.
		const thin = (width: number, height: number) => Math.min(width, height) <= 2;
		const turned =
			thin(place.width, place.height) &&
			thin(size.width, size.height) &&
			place.width > place.height !== size.width > size.height;
		const dot = Math.min(place.width, place.height, size.width, size.height);
		run(
			element,
			// Its type and its padding ease with it, so the text grows in the box, not at its end.
			turned
				? [from, { ...held, width: `${dot}px`, height: `${dot}px`, offset: 0.5 }, to]
				: [from, to],
			timing
		);
		// It is gone while it turns: on its way it would cross the words beside it.
		if (turned) run(element, { opacity: [1, 0, 0, 1], offset: [0, 0.35, 0.6, 1] }, timing);
	}
	// Then every part slides by what is left: measured with those boxes at their start, a part
	// their growing already carries is not moved twice.
	const offsets = new Map(parts.map((element) => [element, offset(element)]));
	for (const element of parts) {
		const place = before.places.get(element)!;
		const now = offsets.get(element)!;
		const dx = place.x - now.x;
		const dy = place.y - now.y;
		if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
		run(element, { translate: [`${dx}px ${dy}px`, '0 0'] }, timing);
	}
}

/** Whether two texts read the same once their numbers are taken out: "+3" and "+5". */
function sameButNumbers(a: string, b: string) {
	const words = (text: string) => text.trim().replace(/\d+/g, '#');
	return a !== b && /\d/.test(b) && words(a) === words(b);
}

function following(element: Element) {
	const nodes: ChildNode[] = [];
	for (let node = element.nextSibling; node; node = node.nextSibling) nodes.push(node);
	return nodes;
}

/** Whether a part sits over the row instead of in it, as a spinner over the label. */
function floats(part: Element) {
	const position = getComputedStyle(part).position;
	return position === 'absolute' || position === 'fixed';
}

/** In place: a part over the row fades in or out where it stands, it pushes nothing. */
function fade(part: Element, out: boolean) {
	const frames = { opacity: ['0', '1'], scale: ['0.75', '1'], filter: ['blur(2px)', 'blur(0)'] };
	if (out) for (const key in frames) frames[key as keyof typeof frames].reverse();
	return run(part, frames, { ...timing, fill: out ? 'forwards' : 'none' });
}

/**
 * Whether a node takes room in its row: a word, or an element in the flow. A copy on its way out,
 * an element over the row and a hidden one (the form input a checkbox carries) do not.
 */
function drawn(node: ChildNode) {
	if (node.nodeType === Node.TEXT_NODE) return Boolean(node.textContent?.trim());
	if (node.nodeType !== Node.ELEMENT_NODE) return false;
	const element = node as Element;
	return (
		!element.hasAttribute('data-leaving') &&
		!floats(element) &&
		getComputedStyle(element).display !== 'none'
	);
}

/** Whether nothing else is drawn beside the part in its parent. */
function alone(part: Element) {
	return ![...part.parentElement!.childNodes].some((node) => node !== part && drawn(node));
}

type Flow = { gap: number; axis: 'x' | 'y' };

/**
 * The way its parent lays a part out, if in a line: a row, where it pushes its neighbours aside,
 * or a column, where it pushes what is under it down. The gap beside it goes with it.
 */
function flowOf(parent: Element): Flow | null {
	const style = getComputedStyle(parent);
	if (!style.display.includes('flex')) return null;
	return style.flexDirection.startsWith('column')
		? { gap: parseFloat(style.rowGap) || 0, axis: 'y' }
		: { gap: parseFloat(style.columnGap) || 0, axis: 'x' };
}

/** Whether a word of the row (a bare text node) stands on that side of the part. */
function hasText(part: Element, side: 'before' | 'after') {
	let node = side === 'before' ? part.previousSibling : part.nextSibling;
	while (node) {
		if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
		node = side === 'before' ? node.previousSibling : node.nextSibling;
	}
	return false;
}

/**
 * A part grows out of nothing in its row, the gap beside it with it, so what is next to it is
 * pushed along by the layout, frame by frame. Moving the rest with a transform would start a
 * frame late and show it in its new place for that frame.
 */
function grow(
	part: Element,
	size: number,
	{ gap, axis }: Flow,
	out: boolean,
	from: Keyframe = { opacity: '1', scale: '1', filter: 'blur(0)' }
) {
	// The gap is on the side where the line goes on: after a part that leads it, before any other.
	const first = !part.previousElementSibling && !(axis === 'x' && hasText(part, 'before'));
	const side =
		axis === 'x' ? (first ? 'marginRight' : 'marginLeft') : first ? 'marginBottom' : 'marginTop';
	const extent = axis === 'x' ? 'width' : 'height';
	// The room and the part do not change together: coming in, the room opens first and the part
	// shows once there is space for it; going out, the part is gone before its room closes. Squeezed
	// while it shows, it would be clipped and slid into its neighbour, as two steppers into each other.
	const hidden = { opacity: '0', scale: '0.75', filter: 'blur(2px)' };
	const shown = { opacity: '1', scale: '1', filter: 'blur(0)' };
	// Its padding and border close with it: at a width of 0 a chip still kept them, 12px of room
	// that the row gave back in one step when the copy went.
	const style = getComputedStyle(part);
	const [start, end] = axis === 'x' ? ['Left', 'Right'] : ['Top', 'Bottom'];
	const edges = [`padding${start}`, `padding${end}`, `border${start}Width`, `border${end}Width`];
	const closed = {
		[extent]: '0px',
		[side]: `${-gap}px`,
		...Object.fromEntries(edges.map((edge) => [edge, '0px']))
	};
	const open = {
		[extent]: `${size}px`,
		[side]: '0px',
		...Object.fromEntries(
			edges.map((edge) => [
				edge,
				style.getPropertyValue(edge.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`))
			])
		)
	};
	const frames: Keyframe[] = out
		? [
				// From where it stood: a part caught growing in leaves from its half-faded look.
				{ offset: 0, ...open, ...from },
				{ offset: 0.35, ...hidden },
				{ offset: 1, ...closed, ...hidden }
			]
		: [
				{ offset: 0, ...closed, ...hidden },
				{ offset: 0.35, ...hidden },
				{ offset: 1, ...open, ...shown }
			];
	// Narrower than its content, it would spill over its neighbours.
	(part as HTMLElement).style.overflow = 'clip';
	const animation = run(part, frames, { ...timing, fill: out ? 'forwards' : 'none' });
	const unclip = () => (part as HTMLElement).style.removeProperty('overflow');
	animation.finished.then(unclip, unclip);
	return animation;
}

/**
 * What came in with the change (an icon, a count) grows in from a light blur, and what went out
 * shrinks back where it was. A piece whose size changed for another reason (a longer label, a
 * larger size) eases from its old size to its new one, its content clipped on the way. Nothing
 * moves with reduced motion.
 */
export function play(preview: HTMLElement, before: Snapshot) {
	if (reducedMotion()) return;
	// The snapshot was taken with them in place: now the new layout is read without them.
	stopPlaying();
	// Only the outermost new or gone element moves: its children come and go with it.
	// A part alone in its parent (a tick in its box) pushes nothing: the component draws it in on
	// its own, and a morph over that would make it jump.
	const came = [...preview.querySelectorAll(PARTS)].filter((element) => {
		const parent = element.parentElement;
		return (
			!before.known.has(element) && parent !== null && before.known.has(parent) && !alone(element)
		);
	});
	const went = [...before.places].filter(
		([element, place]) =>
			!element.isConnected &&
			place.parent.isConnected &&
			before.known.has(place.parent) &&
			[...place.parent.childNodes].some(drawn)
	);
	// A count that changed in place, as Overflow Row's "+3" turning "+5": the same element with
	// a new number. Its box eases to the new width while the parts beside it come and go.
	for (const [element, place] of before.places) {
		if (!element.isConnected || element.parentElement !== place.parent) continue;
		if (element.childElementCount > 0) continue;
		if (!sameButNumbers(place.text, element.textContent ?? '')) continue;
		const size = element.getBoundingClientRect();
		if (Math.abs(place.width - size.width) < 0.5) continue;
		run(
			element,
			{
				width: [`${place.width}px`, `${size.width}px`],
				minWidth: ['0px', '0px'],
				flexShrink: ['0', '0'],
				overflow: ['clip', 'clip']
			},
			timing
		);
	}

	const changed = new Set<Element>();
	const pieceOf = (element: Element) =>
		[...before.sizes.keys()].find((piece) => piece === element || piece.contains(element));

	for (const element of came) {
		const piece = pieceOf(element);
		if (piece) changed.add(piece);
		const flow = flowOf(element.parentElement!);
		if (flow === null || floats(element)) fade(element, false);
		else {
			const rect = element.getBoundingClientRect();
			grow(element, flow.axis === 'x' ? rect.width : rect.height, flow, false);
		}
	}
	for (const [element, place] of went) {
		const flow = flowOf(place.parent);
		const piece = pieceOf(place.parent);
		if (piece) changed.add(piece);
		if (flow === null) continue;
		// A copy is put back in its place in the row and shrinks there, or fades if it floated.
		const ghost = element.cloneNode(true) as HTMLElement;
		ghost.setAttribute('aria-hidden', 'true');
		ghost.dataset.leaving = '';
		const next = place.after.find((node) => node.parentNode === place.parent);
		place.parent.insertBefore(ghost, next ?? null);
		(floats(ghost)
			? fade(ghost, true)
			: grow(ghost, flow.axis === 'x' ? place.width : place.height, flow, true, place.seen)
		).finished.then(
			() => ghost.remove(),
			() => ghost.remove()
		);
	}

	// What only hid or showed (a label under a spinner) fades instead of blinking.
	for (const [element, was] of before.shown) {
		if (!element.isConnected) continue;
		const now = getComputedStyle(element).visibility === 'visible';
		if (now === was) continue;
		const look = [
			{ visibility: 'visible', opacity: 1, filter: 'blur(0)' },
			{ visibility: 'visible', opacity: 0, filter: 'blur(2px)' }
		];
		run(element, now ? look.reverse() : look, timing);
	}

	for (const [piece, from] of before.sizes) {
		if (!piece.isConnected) continue;
		if (changed.has(piece)) {
			// Its parts grow it: only its padding, a step narrower beside an icon, eases.
			const style = getComputedStyle(piece);
			const [left, right] = before.paddings.get(piece)!;
			if (style.paddingLeft !== left || style.paddingRight !== right) {
				run(
					piece,
					{
						paddingLeft: [left, style.paddingLeft],
						paddingRight: [right, style.paddingRight]
					},
					timing
				);
			}
			continue;
		}
		const to = piece.getBoundingClientRect();
		if (Math.abs(from.width - to.width) < 0.5 && Math.abs(from.height - to.height) < 0.5) continue;
		// The same whether the field stands alone in the preview or in a wrapper: each box in it
		// that changed size eases to it with its type, padding and corner, and the rest slides. A
		// piece with no box of its own (a set of options) only slides: eased through sizes it would
		// wrap its content over again on the way.
		slide(piece, before);
	}
	startOnFirstFrame();
}
