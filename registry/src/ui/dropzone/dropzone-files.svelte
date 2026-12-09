<script lang="ts" module>
	import { tv } from '@registry/lib/utils';

	/**
	 * The files a drop zone took: one row each, with its size and a way to take it back. Under the
	 * pointer a row shows what the file holds, on a card that follows the pointer, so the reader
	 * can tell two scans apart before sending them.
	 */
	export const dropzoneFilesVariants = tv({
		slots: {
			list: 'flex flex-col gap-0.5',
			row: 'flex h-7 items-center gap-2 rounded-md ps-2 pe-0.75 text-small text-ink hover:bg-hover',
			name: 'min-w-0 flex-1 truncate',
			size: 'shrink-0 text-caption text-ink-muted tabular-nums',
			// Over the page and out of the way of the pointer. Its look comes in from a light blur, as
			// the kit's other floating parts do, and it never takes the pointer itself. Its width is
			// the file's, from the shape of the image or the page it shows.
			card: [
				'pointer-events-none fixed top-0 left-0 z-50 overflow-hidden rounded-xl bg-surface shadow-lg ring-1 ring-ink/8',
				'opacity-0 scale-96 blur-[2px] transition-[opacity,scale,filter] duration-200 ease-(--ease-out-strong)',
				'data-open:opacity-100 data-open:scale-100 data-open:blur-none',
				'motion-reduce:transition-opacity'
			],
			// The image or the first page, whole: never cropped to fit, never letterboxed.
			media: 'relative overflow-hidden [contain:paint] border-b border-line bg-white',
			layer: 'absolute inset-0 size-full opacity-0 data-current:opacity-100',
			// The reader's frame is drawn apart from the page, and a rounded parent cuts it with a
			// hard edge. The card's own colour is painted over its corners instead, on a round as
			// smooth as an image's.
			corners:
				'pointer-events-none absolute inset-0 z-10 rounded-t-xl shadow-[0_0_0_12px_var(--color-surface)]',
			// A file with nothing to draw shows its kind instead.
			kind: 'grid h-24 place-items-center border-b border-line bg-ink/3 font-mono text-heading text-ink-subtle uppercase',
			caption: 'flex flex-col gap-0.5 px-3 py-2',
			captionName: 'truncate text-small font-medium text-ink',
			captionMeta: 'text-caption text-ink-muted'
		}
	});

	/** A size as a person reads it: 940 B, 312 KB, 4.2 MB. */
	export function formatSize(bytes: number) {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
		return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
	}

	const isPdf = (file: File) =>
		file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

	/**
	 * The shape of a PDF's first page, height over width, read from its `/MediaBox` without a
	 * reader, and whether it has more pages. A file that hides them in a compressed stream counts
	 * as an A4 page of several.
	 */
	async function pageInfo(file: File) {
		const text = new TextDecoder('latin1').decode(await file.arrayBuffer());
		const pages = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
		const several = pages !== 1;
		const box = /\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/.exec(text);
		if (!box) return { ratio: Math.SQRT2, several };
		const [x0, y0, x1, y1] = box.slice(1).map(Number);
		const ratio = Math.abs(y1 - y0) / Math.abs(x1 - x0);
		const turned = /\/Rotate\s+(90|270)\b/.test(text);
		if (!Number.isFinite(ratio) || ratio <= 0) return { ratio: Math.SQRT2, several };
		return { ratio: turned ? 1 / ratio : ratio, several };
	}

	/**
	 * How wide a scrollbar is here: the reader shows one beside a file of several pages, and it
	 * takes that much from the page's width. None where scrollbars float over the content.
	 */
	let scrollbar: number | undefined;
	function scrollbarWidth() {
		if (scrollbar === undefined) {
			const probe = document.createElement('div');
			probe.style.cssText = 'position:absolute;top:-999px;width:100px;height:100px;overflow:scroll';
			document.body.append(probe);
			scrollbar = probe.offsetWidth - probe.clientWidth;
			probe.remove();
		}
		return scrollbar;
	}

	/** Whether the browser draws a PDF as an image (Safari does). Asked once. */
	let pdfAsImage: Promise<boolean> | undefined;
	function drawsPdfAsImage(src: string) {
		pdfAsImage ??= (() => {
			const image = new Image();
			image.src = src;
			return image.decode().then(
				() => image.naturalWidth > 0,
				() => false
			);
		})();
		return pdfAsImage;
	}

	/** Chrome and Edge show a PDF in a frame with their own reader, whose margins are known. */
	const chromium = () =>
		typeof navigator !== 'undefined' &&
		Boolean(
			(
				navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }
			).userAgentData?.brands.some((brand) => brand.brand === 'Chromium')
		);
</script>

<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import X from '@lucide/svelte/icons/x';
	import { cn } from '@registry/lib/utils';
	import * as Button from '@registry/ui/button';
	import { SvelteMap } from 'svelte/reactivity';

	type Props = {
		/** The files to list. Bindable: a press on a row's cross takes its file out. */
		files: File[];
		/** Called with a file as it is taken out, to say it to a live region. */
		onRemove?: (file: File) => void;
		/** Show what a file holds on a card that follows the pointer. */
		preview?: boolean;
		class?: string;
	};

	let { files = $bindable(), onRemove, preview = true, class: className }: Props = $props();

	const labels = useLabels();

	const styles = dropzoneFilesVariants();

	/**
	 * What a card shows of a file. `image` is drawn with an `<img>`, `frame` with the browser's
	 * reader, `none` as its kind. `ready` once it has drawn, so the card never opens on a blank.
	 */
	type Look = {
		as: 'image' | 'frame' | 'none';
		src: string;
		ratio: number;
		ready: boolean;
		/** A PDF of more than one page: its reader shows a scrollbar. */
		several?: boolean;
	};
	const looks = new SvelteMap<File, Look>();

	async function lookOf(file: File): Promise<Look> {
		const none: Look = { as: 'none', src: '', ratio: 0, ready: true };
		const src = URL.createObjectURL(file);
		if (file.type.startsWith('image/')) {
			const image = new Image();
			image.src = src;
			await image.decode();
			return { as: 'image', src, ratio: image.naturalHeight / image.naturalWidth, ready: true };
		}
		if (isPdf(file)) {
			const { ratio, several } = await pageInfo(file);
			if (await drawsPdfAsImage(src)) return { as: 'image', src, ratio, ready: true };
			// The frame draws in the card, unseen, and says when it is done.
			if (chromium()) return { as: 'frame', src, ratio, several, ready: false };
		}
		URL.revokeObjectURL(src);
		return none;
	}

	function load(file: File) {
		if (looks.has(file)) return;
		// A place held at once, so a second pass over the row does not load it again.
		looks.set(file, { as: 'none', src: '', ratio: 0, ready: false });
		lookOf(file)
			.catch(() => ({ as: 'none', src: '', ratio: 0, ready: true }) as Look)
			.then((look) => {
				if (!files.includes(file)) return look.src && URL.revokeObjectURL(look.src);
				looks.set(file, look);
				if (look.ready) settle(file);
			});
	}

	/** The file has drawn: if it is still under the pointer, the card shows it. */
	function settle(file: File) {
		const look = looks.get(file);
		if (look && !look.ready) looks.set(file, { ...look, ready: true });
		if (hovered === file && warm) show(file);
	}

	// The reader has loaded its page; it paints it a moment later.
	function framed(file: File) {
		setTimeout(() => settle(file), 120);
	}

	$effect(() => {
		for (const [file, look] of looks) {
			if (!files.includes(file)) {
				if (look.src) URL.revokeObjectURL(look.src);
				looks.delete(file);
			}
		}
	});

	// The card fits the file in a box of 240 by 300: a page stands narrow and tall, a photo wide.
	const MAX_WIDTH = 240;
	const MAX_HEIGHT = 300;
	const widthOf = (look: Look | undefined) =>
		look && look.ratio > 0
			? Math.round(Math.max(176, Math.min(MAX_WIDTH, MAX_HEIGHT / look.ratio)))
			: 208;

	function remove(index: number) {
		const [file] = files.splice(index, 1);
		if (shown === file) open = false;
		if (hovered === file) hovered = null;
		onRemove?.(file);
	}

	const extension = (file: File) => file.name.split('.').pop()?.slice(0, 4) ?? '';

	// The card trails the pointer a little, as a thing being carried; with reduced motion it
	// stands where the pointer is.
	let shown = $state<File | null>(null);
	let hovered: File | null = null;
	let open = $state(false);
	let card = $state<HTMLElement | null>(null);
	const GAP = 16;
	let target = { x: 0, y: 0 };
	let at = { x: 0, y: 0 };
	let frame = 0;

	function place() {
		if (!card) return;
		const width = card.offsetWidth;
		const height = card.offsetHeight;
		// Beside the pointer, below and to the right; turned to the other side near an edge.
		let x = target.x + GAP;
		let y = target.y + GAP;
		if (x + width > innerWidth - 8) x = target.x - GAP - width;
		if (y + height > innerHeight - 8) y = Math.max(8, target.y - GAP - height);
		return { x, y };
	}

	function step() {
		const to = place();
		if (!to || !card) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		at.x += (to.x - at.x) * (still ? 1 : 0.22);
		at.y += (to.y - at.y) * (still ? 1 : 0.22);
		// On whole device pixels: the reader's frame is drawn on them, and a card between two would
		// show its edges a shade lighter or darker at every step.
		const snap = (value: number) => Math.round(value * devicePixelRatio) / devicePixelRatio;
		card.style.translate = `${snap(at.x)}px ${snap(at.y)}px`;
		if (Math.abs(to.x - at.x) > 0.1 || Math.abs(to.y - at.y) > 0.1) {
			frame = requestAnimationFrame(step);
		} else frame = 0;
	}

	// As a tooltip waits: 600ms on a first row, none from one row to the next, and none again
	// for 300ms after it closed.
	const DELAY = 600;
	const SKIP = 300;
	let warm = false;
	let closedAt = -Infinity;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function enter(file: File, event: PointerEvent) {
		if (!preview || event.pointerType === 'touch' || still) return;
		hovered = file;
		target = { x: event.clientX, y: event.clientY };
		// The picture is made while the delay runs, so the card opens on it, never empty.
		load(file);
		if (open || performance.now() - closedAt < SKIP) warm = true;
		if (!warm) {
			clearTimeout(timer);
			timer = setTimeout(() => {
				warm = true;
				if (hovered && looks.get(hovered)?.ready) show(hovered);
			}, DELAY);
			return;
		}
		if (looks.get(file)?.ready) show(file);
	}

	function show(file: File) {
		shown = file;
		if (open) return;
		// From closed, it appears where it belongs; from another row, it travels there.
		open = true;
		requestAnimationFrame(() => {
			const to = place();
			if (to) at = { ...to };
			step();
		});
	}

	function follow(event: PointerEvent, file: File) {
		if (still) {
			still = false;
			enter(file, event);
		}
		target = { x: event.clientX, y: event.clientY };
		if (open && !frame) frame = requestAnimationFrame(step);
	}

	function leave() {
		clearTimeout(timer);
		if (open) closedAt = performance.now();
		warm = false;
		hovered = null;
		open = false;
	}

	// The pointer on a row's cross is about to take the file out, not to look at it.
	function hide() {
		leave();
	}

	// The page moved under the card: it starts to leave at once, so it never trails a row it no
	// longer belongs to.
	// After a scroll the rows slid under a pointer that did not move: a row is looked at again
	// only once the pointer moves over it.
	let still = false;
	$effect(() => {
		if (!open) return;
		const shut = () => {
			still = true;
			leave();
		};
		addEventListener('scroll', shut, { capture: true, passive: true });
		addEventListener('wheel', shut, { passive: true });
		return () => {
			removeEventListener('scroll', shut, { capture: true });
			removeEventListener('wheel', shut);
		};
	});

	/** Puts the card under the body, so no transformed parent moves the place it is fixed to. */
	function portal(node: HTMLElement) {
		document.body.append(node);
		return { destroy: () => node.remove() };
	}

	// In the browser only: the addresses and the frame are let go as the list goes.
	$effect(() => () => {
		cancelAnimationFrame(frame);
		clearTimeout(timer);
		looks.forEach((look) => look.src && URL.revokeObjectURL(look.src));
	});

	const current = $derived(shown ? looks.get(shown) : undefined);
	const width = $derived(widthOf(current));
	// Every file with a picture keeps it drawn in the card, one over the other, so passing from
	// one row to the next shows the next at once instead of loading it again.
	const drawn = $derived([...looks].filter(([, look]) => look.as !== 'none'));
</script>

<ul class={cn(styles.list(), className)} onpointerleave={leave}>
	{#each files as file, index (file)}
		<li
			class={styles.row()}
			onpointerenter={(event) => enter(file, event)}
			onpointermove={(event) => follow(event, file)}
		>
			<span class={styles.name()}>{file.name}</span>
			<span class={styles.size()}>{formatSize(file.size)}</span>
			<Button.Root
				variant="ghost"
				size="icon-xs"
				aria-label={labels.removeFile(file.name)}
				onclick={() => remove(index)}
				onpointerenter={hide}
				onpointerleave={(event: PointerEvent) => enter(file, event)}
			>
				<X />
			</Button.Root>
		</li>
	{/each}
</ul>

{#if preview && files.length > 0}
	<!-- What the file holds, for the eye only: the row already names it to everyone. -->
	<div
		bind:this={card}
		use:portal
		class={styles.card()}
		style:width="{width}px"
		data-open={(open && shown) || undefined}
		aria-hidden="true"
	>
		<div
			class={current && current.as !== 'none' ? styles.media() : 'hidden'}
			style:height="{current ? Math.round(width * current.ratio) : 0}px"
		>
			{#each drawn as [file, look] (file)}
				{#if look.as === 'image'}
					<img
						class={styles.layer()}
						data-current={file === shown || undefined}
						src={look.src}
						alt=""
					/>
				{:else}
					<!--
						The reader's frame, sized so its page is the card's width and two pixels more on each
						side: the reader's 2px margins, the page's outer pixel, its dark ground and, for a
						file of several pages, its scrollbar all fall outside the card.
					-->
					<iframe
						class="absolute border-0 opacity-0 data-current:opacity-100"
						style:left="-4px"
						style:top="-3px"
						style:width="{widthOf(look) + 8 + (look.several ? scrollbarWidth() : 0)}px"
						style:height="{Math.round((widthOf(look) + 4) * look.ratio) + 10}px"
						data-current={file === shown || undefined}
						src="{look.src}#toolbar=0&navpanes=0&scrollbar=0&view=FitH"
						title=""
						tabindex="-1"
						onload={() => framed(file)}
					></iframe>
				{/if}
			{/each}
			{#if current?.as === 'frame'}
				<div class={styles.corners()}></div>
			{/if}
		</div>
		{#if shown}
			{#if !current || current.as === 'none'}
				<div class={styles.kind()}>{extension(shown)}</div>
			{/if}
			<div class={styles.caption()}>
				<span class={styles.captionName()}>{shown.name}</span>
				<span class={styles.captionMeta()}>
					{formatSize(shown.size)}{shown.type ? ` · ${shown.type}` : ''}
				</span>
			</div>
		{/if}
	</div>
{/if}
