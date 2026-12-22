<script lang="ts">
	import { Mention as MentionPrimitive, useMentionContext } from '@human-kit/ui/mention';
	import type { ComponentProps } from 'svelte';
	import { floatingPanel } from '@registry/lib/floating';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
	import { useLeavingContent } from './mention-leaving.svelte';
	import { useMentionPlacement } from './mention-placement.svelte';
	import { mentionPopupStyles as styles } from './mention-variants';

	let {
		class: className,
		children,
		boundaryElement,
		placement = 'bottom-start',
		offset,
		shouldFlip = true,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof MentionPrimitive.Popup> = $props();

	const position = useMentionPlacement(
		() => element,
		() => placement,
		() => shouldFlip
	);
	useLeavingContent(() => element);

	const ctx = useMentionContext('Mention.Popup');

	// While open, the panel keeps clear of a phone's keyboard. The field sits under the panel, not
	// in it, thus the keyboard is up before the panel opens: it is placed against the part of the
	// screen the keyboard leaves, a box sized from `--visual-viewport-*`, and it flips above the
	// caret when the room under the line is behind the keyboard. Its height is capped to that part
	// too (`floatingPanel`). With no keyboard, the box is the whole screen.
	const open = $derived(ctx.controller.open);
	$effect(() => {
		if (open) return trackVisualViewport();
	});

	// The box lives as long as the popup, not as one opening: the suggestions close and open again
	// as a search answers, and a box swapped under the positioning left it measuring a removed one.
	// On the body, as a fixed box inside a transformed parent (a dialog as it opens) would be placed
	// against that parent rather than the screen.
	let visible = $state<HTMLElement | null>(null);
	$effect(() => {
		const box = document.createElement('div');
		box.setAttribute('aria-hidden', 'true');
		box.dataset.mentionBoundary = '';
		box.style.cssText =
			'position:fixed;left:0;right:0;top:var(--visual-viewport-top,0px);height:var(--visual-viewport-height,100dvh);visibility:hidden;pointer-events:none';
		document.body.append(box);
		visible = box;
		return () => box.remove();
	});
</script>

<!--
	The menu's panel, anchored at the trigger character: it opens under the line being typed, or
	above it near the bottom of the screen. It grows from the corner that faces the text.
-->
<MentionPrimitive.Popup
	class={cn(styles.popup(), floatingPanel, className)}
	boundaryElement={boundaryElement ?? visible}
	placement={position.placement}
	offset={offset ?? position.offset}
	{shouldFlip}
	bind:element
	{...restProps}
>
	{@render children?.()}
</MentionPrimitive.Popup>
