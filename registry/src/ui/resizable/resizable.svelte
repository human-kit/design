<script lang="ts">
	import { resizableVariants } from './resizable-variants';
	import { useLabels } from '@registry/lib/labels';
	import type { Snippet } from 'svelte';

	type Props = {
		/** The first panel's share, in percent. */
		size?: number;
		min?: number;
		max?: number;
		/** `horizontal`: side by side. `vertical`: one over the other. */
		orientation?: 'horizontal' | 'vertical';
		/** The handle's name, read aloud: what it resizes. */
		label?: string;
		start: Snippet;
		end: Snippet;
		onSizeChange?: (size: number) => void;
		class?: string;
	};

	let {
		size = $bindable(50),
		min = 15,
		max = 85,
		orientation = 'horizontal',
		label,
		start,
		end,
		onSizeChange,
		class: className
	}: Props = $props();

	const labels = useLabels();

	const styles = resizableVariants();
	let root = $state<HTMLDivElement | null>(null);
	let first = $state<HTMLDivElement | null>(null);
	let dragging = $state(false);

	function set(next: number) {
		const clamped = Math.round(Math.min(max, Math.max(min, next)) * 10) / 10;
		if (clamped === size) return;
		size = clamped;
		onSizeChange?.(clamped);
	}

	// A drag moves the line by what the pointer has moved, from where the line was: pressed
	// beside the line, as a finger presses, it does not jump under it.
	let drag: { id: number; from: number; size: number; perPixel: number } | null = null;
	const along = (event: PointerEvent) =>
		orientation === 'horizontal' ? event.clientX : event.clientY;

	// The length the shares are of, which is not the container's box: its padding and border hold
	// no panel. The first panel tells it; closed to nothing, the container's content box does.
	function shareExtent(horizontal: boolean) {
		const side = horizontal ? 'width' : 'height';
		const length = first?.getBoundingClientRect()[side];
		if (length && size) return (length * 100) / size;
		const style = getComputedStyle(root!);
		const edges = horizontal
			? [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth]
			: [style.paddingTop, style.paddingBottom, style.borderTopWidth, style.borderBottomWidth];
		return edges.reduce(
			(left, edge) => left - parseFloat(edge),
			root!.getBoundingClientRect()[side]
		);
	}

	function onPointerDown(event: PointerEvent) {
		if (event.button !== 0 || drag || !root) return;
		event.preventDefault();
		const handle = event.currentTarget as HTMLElement;
		handle.setPointerCapture(event.pointerId);
		handle.focus({ preventScroll: true });
		const horizontal = orientation === 'horizontal';
		const back = horizontal && getComputedStyle(root).direction === 'rtl';
		const extent = shareExtent(horizontal);
		if (!extent) return;
		drag = {
			id: event.pointerId,
			from: along(event),
			size,
			perPixel: (back ? -100 : 100) / extent
		};
		dragging = true;
	}

	function onPointerMove(event: PointerEvent) {
		if (event.pointerId !== drag?.id) return;
		set(drag.size + (along(event) - drag.from) * drag.perPixel);
	}

	function onPointerEnd(event: PointerEvent) {
		if (event.pointerId !== drag?.id) return;
		drag = null;
		dragging = false;
	}

	// A drag the system took away was not let go of: the line goes back to where it was pressed.
	function onPointerCancel(event: PointerEvent) {
		if (event.pointerId !== drag?.id) return;
		const pressed = drag.size;
		onPointerEnd(event);
		if (size === pressed) return;
		size = pressed;
		onSizeChange?.(pressed);
	}

	function onKeydown(event: KeyboardEvent) {
		const step = event.shiftKey ? 10 : 2;
		const horizontal = orientation === 'horizontal';
		const rtl = root ? getComputedStyle(root).direction === 'rtl' : false;
		const sign = horizontal && rtl ? -1 : 1;
		const keys: Record<string, () => void> = {
			[horizontal ? 'ArrowLeft' : 'ArrowUp']: () => set(size - step * sign),
			[horizontal ? 'ArrowRight' : 'ArrowDown']: () => set(size + step * sign),
			Home: () => set(min),
			End: () => set(max)
		};
		if (!keys[event.key]) return;
		event.preventDefault();
		keys[event.key]();
	}
</script>

<div bind:this={root} data-orientation={orientation} class={styles.root({ class: className })}>
	<div bind:this={first} class={styles.panel()} style:flex="0 0 {size}%">
		{@render start()}
	</div>
	<!-- A window splitter: its value is the first panel's share. A focusable separator is a
	     widget in ARIA, which the linter does not know. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		role="separator"
		tabindex="0"
		aria-label={label ?? labels.resizePanels}
		aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
		aria-valuenow={size}
		aria-valuemin={min}
		aria-valuemax={max}
		data-orientation={orientation}
		data-dragging={dragging || undefined}
		class={styles.handle()}
		onpointerdown={onPointerDown}
		onpointermove={onPointerMove}
		onpointerup={onPointerEnd}
		onpointercancel={onPointerCancel}
		onlostpointercapture={onPointerEnd}
		onkeydown={onKeydown}
	>
		<span aria-hidden="true" data-resizable-grip class={styles.grip()}></span>
	</div>
	<div class={styles.panel({ class: 'flex-1' })}>
		{@render end()}
	</div>
</div>
