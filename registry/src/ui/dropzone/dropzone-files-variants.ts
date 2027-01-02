import { tv } from '@registry/lib/utils';

/**
 * The files a drop zone took: one row each, with its size and a way to take it back. Under the
 * pointer a row shows what the file holds, on a card that follows the pointer, so the reader
 * can tell two scans apart before sending them.
 */
export const dropzoneFilesVariants = tv({
	slots: {
		list: 'flex flex-col gap-0.5',
		row: 'flex h-7 items-center gap-2 rounded-[max(calc(0.375rem*var(--corner-scale,1)),var(--pill-radius,0px))] corner-control ps-2 pe-0.75 text-small text-ink hover:bg-hover',
		// Cut in the middle, by `middle-truncate`, so the extension shows.
		name: 'flex-1',
		size: 'shrink-0 text-caption text-ink-muted tabular-nums',
		// Over the page and out of the way of the pointer. Its look comes in from a light blur, as
		// the kit's other floating parts do, and it never takes the pointer itself. Its width is
		// the file's, from the shape of the image or the page it shows.
		card: [
			'pointer-events-none fixed top-0 left-0 z-50 overflow-hidden rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-lg ring-1 ring-ink/8',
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
		captionName: 'text-small font-medium text-ink',
		captionMeta: 'text-caption text-ink-muted'
	}
});

/** A size as a person reads it: 940 B, 312 KB, 4.2 MB. */
export function formatSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const isPdf = (file: File) =>
	file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

/**
 * The shape of a PDF's first page, height over width, read from its `/MediaBox` without a
 * reader, and whether it has more pages. A file that hides them in a compressed stream counts
 * as an A4 page of several.
 */
export async function pageInfo(file: File) {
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
export function scrollbarWidth() {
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
export function drawsPdfAsImage(src: string) {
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
export const chromium = () =>
	typeof navigator !== 'undefined' &&
	Boolean(
		(
			navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }
		).userAgentData?.brands.some((brand) => brand.brand === 'Chromium')
	);
