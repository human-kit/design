<!--
	The two panels a picker opens in when it is not a popover: the sheet from the bottom, the kit's
	drawer, and the dialog in the middle of the screen. The picker keeps its state; this draws the
	frame around its list, so a fix here reaches every picker.
-->
<script lang="ts">
	import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import * as Drawer from '@registry/ui/drawer';
	import { useLabels } from '@registry/lib/labels';
	import { density } from '@registry/lib/density';
	import { overlayMotion } from '@registry/lib/overlay-motion';
	import { sheetActionVariants } from '@registry/lib/sheet-bar';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';

	type Props = {
		form: 'sheet' | 'dialog';
		open: boolean;
		/** What opened it: the dialog grows from its direction, and the focus goes back to it. */
		triggerRef: HTMLElement | null;
		/** Asked for by a press outside, Escape, the back gesture, a swipe or `Done`. */
		onClose: () => void;
		/** The panel's name, the field's. */
		title: string;
		/** The words of the button that closes it. A dialog without them closes by a choice. */
		done?: string;
		/** What takes the focus as it opens, when the first control of the panel is not it. */
		focus?: (panel: HTMLElement) => HTMLElement | null | undefined;
		/** A search box at the head. The panel then keeps its place while the results change. */
		search?: Snippet;
		/** A sheet's own bar, in place of the title and `done`. It brings its own way out. */
		bar?: Snippet;
		footer?: Snippet;
		/** The class of the dialog. */
		class?: string;
		sheetClass?: string;
		/** Attributes of the sheet. */
		sheetProps?: HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string | boolean>;
		/** The list: it takes the room left and scrolls. */
		children: Snippet;
	};

	let {
		form,
		open,
		triggerRef,
		onClose,
		title,
		done,
		focus,
		search,
		bar,
		footer,
		class: className,
		sheetClass,
		sheetProps,
		children
	}: Props = $props();

	const labels = useLabels();

	// The primitives take a panel that is open as it mounts for one that was always there, and show
	// it with no way in. It mounts closed and opens a moment later.
	// An effect, not a derived: it has to be false at the mount and true right after it.
	// eslint-disable-next-line svelte/prefer-writable-derived
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	const shown = $derived(open && ready);

	function change(next: boolean) {
		if (!next) onClose();
	}

	// Mounted only while open: the dialog fits the part a phone's keyboard leaves.
	$effect(() => {
		if (form === 'dialog' && open) return trackVisualViewport();
	});

	let body = $state<HTMLElement | null>(null);

	// The dialog grows from where its trigger is: the scale is taken about that point, which may be
	// outside the panel. Read off the layout, which the scale of the way in does not move.
	function fromTrigger(node: HTMLElement) {
		const frame = requestAnimationFrame(() => {
			const panel = node.closest<HTMLElement>('[data-picker-dialog]');
			if (!panel || !triggerRef?.isConnected) return;
			const from = triggerRef.getBoundingClientRect();
			const x = from.left + from.width / 2 - panel.offsetLeft;
			const y = from.top + from.height / 2 - panel.offsetTop;
			panel.style.transformOrigin = `${x}px ${y}px`;
		});
		return () => cancelAnimationFrame(frame);
	}

	// The list opens with the chosen row in its middle, once the row has the focus.
	function reveal(node: HTMLElement) {
		const frame = requestAnimationFrame(() => {
			const list = node.querySelector<HTMLElement>('[role="listbox"]');
			const row = list?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]');
			if (!list || !row) return;
			// The rects are scaled while the panel comes in: taken back to the list's own pixels.
			const box = list.getBoundingClientRect();
			const scale = box.height / list.offsetHeight || 1;
			const top = (row.getBoundingClientRect().top - box.top) / scale;
			list.scrollTop += top - (list.clientHeight - row.offsetHeight) / 2;
		});
		return () => cancelAnimationFrame(frame);
	}

	// The dialog's focus trap takes the first control a frame after it opens: this comes after it.
	// The drawer is told what to focus instead.
	function toFocus(node: HTMLElement) {
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => focus?.(node)?.focus({ preventScroll: true }));
		});
		return () => cancelAnimationFrame(frame);
	}

	const inSheet = () =>
		body ? ((focus ? focus(body) : body.querySelector<HTMLElement>('input')) ?? null) : null;

	// Rows as tall as a field for a finger, and in full ink: no pointer rests on one.
	const rows = '[&_[role=option]]:text-ink touch:[--row-height:var(--control-height,1.625rem)]';

	const confirm = sheetActionVariants({ tone: 'confirm' });
</script>

{#snippet head()}
	{#if search}
		<DialogPrimitive.Title class="sr-only">{title}</DialogPrimitive.Title>
		<div class="flex shrink-0 items-center">
			<div class="min-w-0 flex-1">{@render search()}</div>
			{#if done}
				<DialogPrimitive.Close data-picker-done="" class={cn(confirm, 'me-2')}>
					{done}
				</DialogPrimitive.Close>
			{/if}
		</div>
	{:else if title || done}
		<!-- A quiet heading, its text on the rows' line; `Done` stands at its end. -->
		<div
			class="flex min-h-(--control-height,1.625rem) shrink-0 items-center gap-2 px-[var(--panel-pad,0.25rem)] pt-[var(--panel-pad,0.25rem)]"
		>
			<DialogPrimitive.Title
				class={cn(
					density.text.meta,
					density.weight.title,
					'text-ink-muted min-w-0 flex-1 truncate px-[var(--row-px,0.375rem)]'
				)}
			>
				{title}
			</DialogPrimitive.Title>
			{#if done}
				<DialogPrimitive.Close data-picker-done="" class={confirm}>{done}</DialogPrimitive.Close>
			{/if}
		</div>
	{/if}
{/snippet}

{#if form === 'sheet'}
	<!--
		The kit's drawer. A swipe down, a press outside, Escape and the action in the bar close it.
		With a search box it keeps one height, so it does not move as the results change.
	-->
	<DrawerPrimitive.Root
		side="bottom"
		open={shown}
		controlledOpen
		{triggerRef}
		onOpenChange={change}
	>
		<Drawer.Content
			side="bottom"
			size="sm"
			data-presentation="sheet"
			{...sheetProps}
			class={cn(
				search && 'h-[min(32rem,calc(var(--visual-viewport-height,100dvh)-4rem))]',
				sheetClass
			)}
			initialFocus={search || focus ? inSheet : undefined}
			showCloseButton={!bar}
		>
			{#if bar}
				{@render bar()}
			{:else}
				<Drawer.Bar>
					<Drawer.Title>{title}</Drawer.Title>
					{#snippet end()}
						<Drawer.Action tone="confirm" close>{done ?? labels.done}</Drawer.Action>
					{/snippet}
				</Drawer.Bar>
			{/if}
			<div bind:this={body} class="contents" {@attach reveal}>
				{@render search?.()}
				{@render children()}
			</div>
			{@render footer?.()}
		</Drawer.Content>
	</DrawerPrimitive.Root>
{:else}
	<DialogPrimitive.Root open={shown} controlledOpen {triggerRef} onOpenChange={change}>
		<DialogPrimitive.Portal>
			<!-- Dimmed and not blurred: a phone draws the blur of the whole page again on each frame
			     of the fade, and drops frames by it. -->
			<DialogPrimitive.Overlay class={cn('fixed inset-0 bg-black/25', overlayMotion.fade)} />
			<!--
				As wide as its rows ask, between 18 and 22rem, and at most 70% of what is visible. With a
				search box its width is fixed and its top stays put: centred when the list is full, and on
				touch high up from the start, where a phone's keyboard does not reach.
			-->
			<DialogPrimitive.Content
				data-presentation="dialog"
				data-picker-dialog=""
				class={cn(
					'bg-overlay glass text-body text-ink flex flex-col overflow-hidden rounded-[var(--panel-radius,0.75rem)] shadow-xl outline-hidden',
					search
						? [
								'w-[min(22rem,calc(100vw-3rem))] self-start',
								'[--picker-cap:min(28rem,calc(var(--visual-viewport-height,100dvh)*0.7))]',
								'mt-[calc(var(--visual-viewport-top,0px)+(var(--visual-viewport-height,100dvh)-var(--picker-cap))/2)]',
								'touch:[--picker-top:max(env(safe-area-inset-top),3rem)]',
								'touch:[--picker-cap:min(28rem,calc(var(--visual-viewport-height,100dvh)-var(--picker-top)-0.75rem))]',
								'touch:mt-[calc(var(--visual-viewport-top,0px)+var(--picker-top))]'
							]
						: [
								'w-fit max-w-[min(22rem,calc(100vw-3rem))] min-w-[min(18rem,calc(100vw-3rem))]',
								'mt-[var(--visual-viewport-top,0px)] mb-[var(--keyboard-inset,0px)]',
								'[--picker-cap:calc(var(--visual-viewport-height,100dvh)*0.7)]'
							],
					'max-h-(--picker-cap)',
					// It grows on the kit's short spring from the direction of its trigger, and leaves quicker.
					overlayMotion.panel,
					'data-exiting:scale-95 data-entering:starting:scale-90',
					rows,
					// Row text starts on the line of the search head and of the title, 16px in.
					'[--row-px:0.75rem]',
					className
				)}
			>
				<div
					bind:this={body}
					class="contents"
					{@attach fromTrigger}
					{@attach reveal}
					{@attach toFocus}
				>
					{@render head()}
					{@render children()}
				</div>
				{@render footer?.()}
				{#if !done}
					<!-- A way out for a screen reader on touch, which has no Escape. -->
					<DialogPrimitive.Close
						class="focus-visible:shadow-focus sr-only focus-visible:not-sr-only focus-visible:m-1"
					>
						{labels.close}
					</DialogPrimitive.Close>
				{/if}
			</DialogPrimitive.Content>
		</DialogPrimitive.Portal>
	</DialogPrimitive.Root>
{/if}
