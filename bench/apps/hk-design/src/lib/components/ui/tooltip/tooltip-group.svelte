<script lang="ts">
	import { Tooltip as TooltipPrimitive, TooltipProvider } from '@human-kit/ui/tooltip';
	import { flushSync, onDestroy, untrack, type Snippet } from 'svelte';
	import { setTooltipGroupContext, type TooltipGroupItem } from './context';
	import { tooltipVariants } from './tooltip-variants';

	/**
	 * A row of controls that share one tooltip: a toolbar, a strip of icon buttons. The first one
	 * waits its delay and fades in as a tooltip alone does; from then on, while the pointer or the
	 * focus goes along the row, the same label travels to the next control and takes its words,
	 * instead of one closing and the next opening. Leaving the row fades it out.
	 *
	 * One primitive tooltip does the work: the group points it at the control the pointer or the
	 * focus reaches, before that control's own events arrive, so the tooltip never sees a close.
	 * The `Tooltip.Root`s inside only say what to show for each control.
	 */
	type Props = {
		/** Milliseconds from the pointer resting on the first control to the open. */
		delay?: number;
		/** Milliseconds from the pointer leaving to the close. */
		closeDelay?: number;
		/**
		 * Milliseconds after a close in which the next control opens at once, and the label
		 * travels to it from where it was.
		 */
		skipDelay?: number;
		children?: Snippet;
	};

	let { delay, closeDelay, skipDelay = 300, children }: Props = $props();

	const styles = tooltipVariants();

	// The segmented control of the IVF tracker slides its piece the same way: 200ms, eased out.
	const GLIDE_MS = 200;
	const GLIDE_CURVE: [number, number, number, number] = [0.23, 1, 0.32, 1];
	const GLIDE = {
		duration: GLIDE_MS,
		easing: `cubic-bezier(${GLIDE_CURVE.join(', ')})`
	};
	// The tooltip's own fade in, for a label that comes back while it was fading out.
	const FADE_IN_MS = 100;
	// The words change in turn, never over each other: the old ones go quickly, then the new
	// ones come, clearing from a slight blur.
	const WORDS_OUT_MS = 40;
	const WORDS_IN_MS = 100;
	const WORDS_IN_BLUR = 1.5;
	// How much of the old words may still show once the paint is nearer the new control.
	const OLD_AT_HALFWAY = 0.25;
	// Words this faint count as gone: the next ones may show.
	const GONE = 0.04;
	// The padding of the words (px-2 py-1), and the room kept between a letter and the edge of
	// the paint: words show only while the paint holds them whole.
	const PAD_X = 8;
	const PAD_Y = 4;
	const ROOM = 2;

	let items = $state.raw<TooltipGroupItem[]>([]);
	let current = $state.raw<TooltipGroupItem | null>(null);
	let open = $state(false);

	let content = $state<HTMLDivElement | null>(null);
	// What travels: the paint and the words. Not the content itself, whose own motion the
	// tooltip waits for before it unmounts: a glide there held a faded label on screen again.
	let shell = $state<HTMLElement | null>(null);
	let surface = $state<HTMLElement | null>(null);
	let words = $state<HTMLElement | null>(null);

	setTooltipGroupContext({
		register(item) {
			untrack(() => (items = [...items, item]));
			return () =>
				untrack(() => {
					items = items.filter((candidate) => candidate !== item);
					if (current === item) current = null;
				});
		}
	});

	function itemOf(target: EventTarget | null): TooltipGroupItem | null {
		if (!(target instanceof Node)) return null;
		return items.find((item) => item.anchor?.contains(target)) ?? null;
	}

	function reducedMotion() {
		return matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	// --- The glide ----------------------------------------------------------------------------

	type Start = {
		/** The painted box of the label, mid-glide included. */
		rect: DOMRect;
		opacity: number;
		/** The label was gone and mounts again: its own fade in brings it from nothing. */
		fresh: boolean;
	};

	// Where the next glide starts from. Taken once per frame: a second move in the same frame
	// keeps the box that was painted, not the one the first move left unpainted.
	let start: Start | null = null;
	// Where the label last was when it closed, and when: a control reached soon after picks it up.
	let lastRect: DOMRect | null = null;
	let closedAt = -Infinity;
	let frame = 0;
	let running: Animation[] = [];
	let fading: Animation | null = null;
	// The words the label had before the move, fading out over the new ones. A copy for the eye
	// only: a screen reader reads the current words alone.
	let ghost: HTMLElement | null = null;
	let ghostFade: Animation | null = null;

	/** The progress of the glide at `x` (0 to 1 of its time): the cubic-bezier, solved. */
	function glideProgress(x: number): number {
		const [x1, y1, x2, y2] = GLIDE_CURVE;
		const at = (t: number, a: number, b: number) =>
			3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
		let low = 0;
		let high = 1;
		let t = x;
		for (let step = 0; step < 40; step++) {
			const value = at(t, x1, x2);
			if (Math.abs(value - x) < 1e-6) break;
			if (value < x) low = t;
			else high = t;
			t = (low + high) / 2;
		}
		return at(t, y1, y2);
	}

	/**
	 * The first millisecond of the glide at which `fits` changes from what it is at the start,
	 * or the end of the glide when it never does.
	 */
	function firstChange(fits: (progress: number) => boolean): number {
		const initial = fits(0);
		for (let ms = 1; ms <= GLIDE_MS; ms++) {
			if (fits(glideProgress(ms / GLIDE_MS)) !== initial) return ms;
		}
		return GLIDE_MS;
	}

	function removeGhost() {
		ghostFade?.cancel();
		ghostFade = null;
		ghost?.remove();
		ghost = null;
	}

	// The words on screen when the label moves on become the ghost: the copy of the words, or the
	// ghost already there when it shows more than they do.
	function keepOutgoingWords() {
		if (!words || !shell) return;
		const wordsOpacity = Number(getComputedStyle(words).opacity);
		const ghostOpacity = ghost ? Number(getComputedStyle(ghost).opacity) : -1;
		if (ghost && ghostOpacity >= wordsOpacity) {
			ghostFade?.cancel();
			ghostFade = null;
			ghost.style.opacity = String(ghostOpacity);
			return;
		}
		removeGhost();
		const copy = words.cloneNode(true) as HTMLElement;
		copy.setAttribute('aria-hidden', 'true');
		copy.dataset.ghost = '';
		Object.assign(copy.style, {
			position: 'absolute',
			left: '50%',
			top: '50%',
			translate: '-50% -50%',
			width: `${words.offsetWidth}px`,
			height: `${words.offsetHeight}px`,
			pointerEvents: 'none',
			opacity: String(wordsOpacity)
		});
		// The ghost goes after the last child of a span whose children Svelte never touches again
		// once mounted, and is removed by removeGhost: nothing the runtime tracks moves.
		// eslint-disable-next-line svelte/no-dom-manipulating
		shell.append(copy);
		ghost = copy;
	}

	function shown(): Start | null {
		if (!content?.isConnected || !surface) return null;
		return {
			rect: surface.getBoundingClientRect(),
			opacity: Number(getComputedStyle(content).opacity),
			fresh: false
		};
	}

	function stopGlide() {
		for (const animation of running) animation.cancel();
		ghostFade?.cancel();
		ghostFade = null;
		running = [];
		fading?.cancel();
		fading = null;
	}

	// The glide plays in the next frame, before it is painted: by then the label has its new
	// words and the floating position has landed by the new control.
	function scheduleGlide() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(glide);
	}

	function glide() {
		const from = start;
		start = null;
		if (!from || !content?.isConnected || !shell || !surface || !words) {
			removeGhost();
			return;
		}
		const to = shell.getBoundingClientRect();
		const dx = from.rect.left + from.rect.width / 2 - (to.left + to.width / 2);
		const dy = from.rect.top + from.rect.height / 2 - (to.top + to.height / 2);
		// How far each edge of the paint starts inside the box (outside it, when it shrinks).
		const insetX = (to.width - from.rect.width) / 2;
		const insetY = (to.height - from.rect.height) / 2;
		const moved = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(insetX), Math.abs(insetY)) >= 0.5;
		const edges = (y: number, x: number) => ({
			top: `${y}px`,
			bottom: `${y}px`,
			left: `${x}px`,
			right: `${x}px`
		});
		if (moved) {
			running.push(
				shell.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], GLIDE),
				surface.animate([edges(insetY, insetX), edges(0, 0)], GLIDE)
			);
		}
		swapWords(from.rect, to);
		// It was fading out and opens again: the fade in goes on from where the fade out was,
		// instead of from nothing.
		if (open && !from.fresh && from.opacity < 1) {
			fading = content.animate([{ opacity: from.opacity }, { opacity: 1 }], {
				duration: FADE_IN_MS * (1 - from.opacity),
				easing: 'linear'
			});
		}
	}

	// The old words fade out before the paint gets too small to hold them, and the new ones fade
	// in once it is big enough: no frame shows a letter cut by the edge or outside it.
	function swapWords(from: DOMRect, to: DOMRect) {
		if (!words) return;
		// A ghost left in a label that unmounted is gone with it.
		if (ghost && !ghost.isConnected) removeGhost();
		const width = (progress: number) => from.width + (to.width - from.width) * progress;
		const height = (progress: number) => from.height + (to.height - from.height) * progress;
		const holds = (box: { width: number; height: number }) => (progress: number) =>
			width(progress) >= box.width - 2 * PAD_X + 2 * ROOM &&
			height(progress) >= box.height - 2 * PAD_Y + 2 * ROOM;

		// The new words may show once the paint holds them; the old ones must be gone before it
		// no longer does. The paint only grows or only shrinks, thus one of the two fits all along.
		const fitsNew = holds({ width: words.offsetWidth, height: words.offsetHeight });
		const newFrom = fitsNew(0) ? 0 : firstChange(fitsNew);

		// The old words go at once, quickly, and are gone before the paint is nearer the new
		// control than the old one: they never read as the label of the new control.
		let outEnd = 0;
		// When the old words are faint enough to count as gone: the new ones may start there.
		let outGone = 0;
		const hadGhost = ghost !== null;
		if (ghost && Number(ghost.style.opacity || 1) <= GONE) removeGhost();
		if (ghost) {
			const opacity = Number(ghost.style.opacity || 1);
			const fitsOld = holds({ width: ghost.offsetWidth, height: ghost.offsetHeight });
			const change = firstChange(fitsOld);
			const oldUntil = !fitsOld(0) ? 0 : change < GLIDE_MS ? change - 1 : Infinity;
			// The first millisecond at which the paint is nearer the new control.
			const halfway = from.left === to.left ? Infinity : firstChange((progress) => progress < 0.5);
			const left = (end: number, at: number) =>
				opacity * (1 - glideProgress(Math.min(1, at / end)));
			outEnd = Math.min(WORDS_OUT_MS, oldUntil);
			while (outEnd > 1 && left(outEnd, halfway) > OLD_AT_HALFWAY) outEnd -= 1;
			if (outEnd <= 1 || opacity <= 0) {
				removeGhost();
				outEnd = 0;
			} else {
				const fade = ghost.animate([{ opacity }, { opacity: 0 }], {
					duration: outEnd,
					easing: GLIDE.easing,
					fill: 'forwards'
				});
				fade.onfinish = removeGhost;
				ghostFade = fade;
				outGone = outEnd;
				for (let ms = 0; ms <= outEnd; ms++) {
					if (left(outEnd, ms) <= GONE) {
						outGone = ms;
						break;
					}
				}
			}
		}

		// The new words come once the old ones are gone, never over them.
		const inStart = Math.ceil(Math.max(outGone, newFrom));
		// Without words to replace, the new ones fade in only to wait for a paint that holds them.
		if (!hadGhost && newFrom === 0) return;
		running.push(
			words.animate(
				[
					{ opacity: 0, filter: `blur(${WORDS_IN_BLUR}px)` },
					{ opacity: 1, filter: 'blur(0px)' }
				],
				{ duration: WORDS_IN_MS, delay: inStart, easing: GLIDE.easing, fill: 'backwards' }
			)
		);
	}

	// Points the tooltip at another control. The label keeps its open state: only its anchor
	// and its words change.
	function moveTo(item: TooltipGroupItem) {
		if (item === current) return;
		const still = reducedMotion();
		// A move already waiting for its frame keeps the words that were painted, as it keeps the box.
		if (!start && !still) {
			start = shown();
			if (start) keepOutgoingWords();
		}
		if (!start) removeGhost();
		stopGlide();
		current = item;
		// The tooltip listens to the new control from now on, and its own event is still to come.
		flushSync();
		if (start) scheduleGlide();
	}

	function handleOpenChange(isOpen: boolean) {
		if (!isOpen) {
			// The fade out takes over from a fade in that had not finished.
			fading?.cancel();
			fading = null;
			lastRect = shown()?.rect ?? null;
			closedAt = performance.now();
			return;
		}
		if (start || reducedMotion()) return;
		if (content?.isConnected) {
			// Still fading out where it opens again.
			start = shown();
		} else if (lastRect && performance.now() - closedAt < skipDelay) {
			// The label is gone, but it went a moment ago: it comes back from where it was.
			start = { rect: lastRect, opacity: 0, fresh: true };
		}
		if (start) scheduleGlide();
	}

	// --- Following the pointer and the focus ---------------------------------------------------

	// In the capture phase, on the document: the swap happens before the control's own
	// `pointerenter` and `focus` reach the tooltip, which then finds itself already open there.
	function handlePointerOver(event: PointerEvent) {
		const item = itemOf(event.target);
		if (item) moveTo(item);
	}

	function handleFocus(event: FocusEvent) {
		const item = itemOf(event.target);
		if (item) moveTo(item);
	}

	// A focus going from one control of the row to the next: the swap happens before the blur
	// would close the label.
	function handleBlur(event: FocusEvent) {
		if (!current?.anchor || !(event.target instanceof Node)) return;
		if (!current.anchor.contains(event.target)) return;
		const next = itemOf(event.relatedTarget);
		if (next) moveTo(next);
	}

	$effect(() => {
		document.addEventListener('pointerover', handlePointerOver, true);
		document.addEventListener('focus', handleFocus, true);
		document.addEventListener('blur', handleBlur, true);
		return () => {
			document.removeEventListener('pointerover', handlePointerOver, true);
			document.removeEventListener('focus', handleFocus, true);
			document.removeEventListener('blur', handleBlur, true);
		};
	});

	onDestroy(() => {
		if (typeof window === 'undefined') return;
		cancelAnimationFrame(frame);
		stopGlide();
		removeGhost();
	});
</script>

<TooltipProvider {delay} {closeDelay} {skipDelay}>
	{@render children?.()}
	<TooltipPrimitive.Root
		triggerRef={current?.anchor ?? null}
		delay={current?.delay}
		disabled={current?.disabled ?? false}
		bind:open
		onOpenChange={handleOpenChange}
	>
		<TooltipPrimitive.Content
			bind:element={content}
			placement={current?.placement ?? 'top'}
			offset={current?.offset ?? 6}
			class={styles.glide({ class: current?.className })}
		>
			<span bind:this={shell} class={styles.shell()}>
				<span bind:this={surface} class={styles.surface()}></span>
				<span bind:this={words} class={styles.words()}>
					{current?.text}
					{#if current?.shortcut}
						<span class={styles.shortcut()}>{current.shortcut}</span>
					{/if}
				</span>
			</span>
		</TooltipPrimitive.Content>
	</TooltipPrimitive.Root>
</TooltipProvider>
