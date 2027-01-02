<script lang="ts" generics="Payload = unknown">
	import { getPreviewCardKit } from './context';
	import { dragAway } from './motion';
	import { material, springBox } from '@registry/lib/material';
	import { backdropTime, overlayMotion, type Backdrop } from '@registry/lib/overlay-motion';
	import { floatingPanel } from '@registry/lib/floating';
	import { reducedMotion, springOf, springTo } from '@registry/lib/motion';
	import { cn } from '@registry/lib/utils';
	import { PreviewCard as PreviewCardPrimitive } from '@human-kit/ui/preview-card';
	import { Portal } from '@human-kit/ui/portal';
	import type { ComponentProps, Snippet } from 'svelte';
	import { untrack } from 'svelte';
	import { fade } from 'svelte/transition';

	type Props = Omit<ComponentProps<typeof PreviewCardPrimitive.Content>, 'class' | 'children'> & {
		class?: string;
		/** What is behind a held card: the theme's flag unless said here. */
		backdrop?: Backdrop;
		/** The card. The snippet gets the `payload` of the link that opened it. */
		children?: Snippet<[{ payload: Payload }]>;
	};

	let {
		class: className,
		placement: placed,
		offset = 8,
		element = $bindable(null),
		backdrop,
		children: content,
		...restProps
	}: Props = $props();

	const kit = getPreviewCardKit();

	// Not told where to stand, under a mouse: the side that hides fewer of the links beside its own.
	let side = $state<'bottom-start' | 'top-start'>('bottom-start');
	const placement = $derived(placed ?? side);
	function choose(trigger: HTMLElement, height: number) {
		const at = trigger.getBoundingClientRect();
		const block = trigger.closest('p, li, dd, td, blockquote') ?? trigger.parentElement;
		const others = [...(block?.querySelectorAll('a[href], button') ?? [])]
			.filter((link) => link !== trigger)
			.flatMap((link) => [...link.getClientRects()]);
		const width = element?.offsetWidth || 288;
		const hidden = (top: number) =>
			others.filter(
				(link) =>
					link.right > at.left &&
					link.left < at.left + width &&
					link.bottom > top &&
					link.top < top + height
			).length;
		const room = at.top >= height + offset;
		side =
			room && hidden(at.top - offset - height) < hidden(at.bottom + offset)
				? 'top-start'
				: 'bottom-start';
	}

	// The card travels only when it moves to another link, never while it follows a scroll.
	let movedAt = 0;
	let shown: HTMLElement | null | undefined;
	$effect.pre(() => {
		const trigger = kit?.open ? kit.trigger : null;
		if (trigger && shown && trigger !== shown) movedAt = performance.now();
		shown = trigger;
		if (trigger) untrack(() => choose(trigger, element?.offsetHeight || 240));
	});
	const travelling = () => performance.now() - movedAt < 300;

	// The tap that ends the hold lands on the curtain, which was not there when it began.
	let pressed = false;

	$effect(() => {
		if (kit) kit.card = element;
		// The first time, the card's own height is known only once it is in the page.
		const trigger = kit?.open ? kit.trigger : null;
		if (element && trigger) untrack(() => choose(trigger, element!.offsetHeight));
	});
	$effect(() => {
		if (kit && !kit.open) kit.peek = false;
	});

	// Another link's card is taller or shorter: the box takes the new height on the spring.
	function sizeWith(body: HTMLElement) {
		const card = body.parentElement!;
		let height = body.offsetHeight;
		const sized = new ResizeObserver(() => {
			const before = height;
			height = body.offsetHeight;
			if (before === height || !travelling()) return;
			const style = getComputedStyle(card);
			const room = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
			const run = springTo(card, {
				id: 'height',
				from: springOf(card, 'height')?.read().value ?? before + room,
				to: height + room,
				spring: 'snappy',
				style: (value) => ({ height: `${value}px` })
			});
			void run.finished.then(() => card.style.removeProperty('height'));
		});
		sized.observe(body);
		return () => sized.disconnect();
	}

	// Words that change under a card come into focus, as the card did.
	const sharpen = (node: Element, { duration }: { duration: number }) => ({
		duration: reducedMotion() ? 0 : duration,
		css: (t: number) => `opacity: ${t}; filter: blur(${(1 - t) * 4}px)`
	});
</script>

{#if kit?.peek && kit.open}
	<!-- Behind a peeked card the page steps back, as behind a dialog. A press on it lets the card
	     go. It leaves with the card. -->
	<Portal>
		<div
			aria-hidden="true"
			data-preview-card-curtain
			data-backdrop={backdrop}
			class="overlay-backdrop fixed inset-0 z-40"
			in:fade|global={{ duration: reducedMotion() ? 0 : backdropTime.in }}
			out:fade|global={{ duration: reducedMotion() ? 0 : backdropTime.out }}
			onpointerdown={() => (pressed = true)}
			onclick={() => {
				if (pressed) kit.open = false;
				pressed = false;
			}}
		></div>
	</Portal>
{/if}

<!--
	A translucent card that grows out of its link. Between the links of one
	text it does not close and open again: it travels to the next one and its words cross over.
-->
<PreviewCardPrimitive.Content
	bind:element
	{placement}
	{offset}
	class={cn(
		'text-body text-ink z-50 w-72 overflow-hidden rounded-[calc(var(--panel-radius,0.75rem)+0.5rem)] p-[var(--overlay-px,0.75rem)] shadow-xl outline-hidden [--panel-max-width:calc(100vw-1rem)]',
		material,
		'origin-(--transform-origin)',
		overlayMotion.dialog,
		// A held card is carried by the finger, on a layer of its own so that nothing is repainted.
		kit?.peek && 'touch-none will-change-[translate,transform,scale] select-none',
		floatingPanel,
		className
	)}
	{@attach springBox(travelling)}
	{@attach kit ? dragAway(kit) : undefined}
	{...restProps}
>
	{#snippet children({ payload }: { payload: unknown })}
		<div class="grid" {@attach sizeWith}>
			{#key kit?.trigger}
				{@const data = payload as Payload}
				<div
					class="col-start-1 row-start-1 min-w-0 self-start"
					in:sharpen={{ duration: 220 }}
					out:sharpen={{ duration: 120 }}
				>
					{@render content?.({ payload: data })}
				</div>
			{/key}
		</div>
	{/snippet}
</PreviewCardPrimitive.Content>
