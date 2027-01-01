<script lang="ts">
	import {
		dropzoneFilesVariants,
		formatSize,
		isPdf,
		pageInfo,
		scrollbarWidth,
		drawsPdfAsImage,
		chromium
	} from './dropzone-files-variants';
	import { useLabels } from '@registry/lib/labels';
	import { fitMiddle, middleTruncate, splitMiddle } from '@registry/lib/middle-truncate';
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

<!--
	A name cut in the middle, so its extension shows. The drawn halves are hidden and cannot
	be selected; the whole name beside them is what a screen reader reads and a copy takes. Under
	the pointer the whole name is in a tooltip, unless the preview card is there to say it.
-->
{#snippet fileName(name: string, className: string, title?: string)}
	{@const { head, tail } = splitMiddle(name)}
	<span class={cn(middleTruncate.root, className)} {title}>
		<span class="sr-only">{name}</span>
		<span class={middleTruncate.visual} dir="auto" aria-hidden="true" {@attach fitMiddle(name)}
			><span class={middleTruncate.head}>{head}</span><span class={middleTruncate.tail}>{tail}</span
			></span
		>
	</span>
{/snippet}

<ul class={cn(styles.list(), className)} onpointerleave={leave}>
	{#each files as file, index (file)}
		<li
			class={styles.row()}
			onpointerenter={(event) => enter(file, event)}
			onpointermove={(event) => follow(event, file)}
		>
			{@render fileName(file.name, styles.name(), preview ? undefined : file.name)}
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
				{@render fileName(shown.name, styles.captionName())}
				<span class={styles.captionMeta()}>
					{formatSize(shown.size)}{shown.type ? ` · ${shown.type}` : ''}
				</span>
			</div>
		{/if}
	</div>
{/if}
