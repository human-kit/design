<!--
	The anchor a button becomes when it is given `href`. The button primitive renders a native
	`<button>` only, and the look reads `data-hovered`, `data-pressed` and `data-focus-visible`:
	this part sets the same attributes on an `<a>`, with the same rules, so a link that looks like
	a button also moves like one.
-->
<script lang="ts">
	import {
		shouldShowFocusVisible,
		trackInteractionModality,
		watchFocusVisible
	} from '@human-kit/ui/primitives';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAnchorAttributes, 'children' | 'href'> & {
		href: string;
		/** Keeps the anchor in the page, but it does not navigate: no `href`, `aria-disabled`. */
		disabled?: boolean | null;
		element?: HTMLAnchorElement | null;
		children?: Snippet;
	};

	let {
		href,
		disabled: disabledProp = false,
		element = $bindable(null),
		children,
		onclick,
		onfocus,
		onblur,
		onkeydown,
		onkeyup,
		onpointerdown,
		onpointerup,
		onpointercancel,
		onpointerenter,
		onpointerleave,
		onmouseenter,
		onmouseleave,
		...restProps
	}: Props = $props();

	const disabled = $derived(Boolean(disabledProp));

	let hovered = $state(false);
	let pressed = $state(false);
	// Enter follows a link; Space scrolls the page, so it does not press it.
	let pressedByKey = $state(false);
	let focused = $state(false);
	let focusVisible = $state(false);

	watchFocusVisible({
		isFocused: () => focused,
		element: () => element,
		set: (visible) => (focusVisible = visible)
	});

	$effect(() => {
		if (!disabled) return;
		hovered = false;
		pressed = false;
		pressedByKey = false;
		focusVisible = false;
	});
</script>

<!-- A disabled link keeps its role and says it is off, but it has no address to follow. -->
<a
	{...restProps}
	bind:this={element}
	href={disabled ? undefined : href}
	role={disabled ? 'link' : restProps.role}
	aria-disabled={disabled ? 'true' : undefined}
	data-disabled={disabled || undefined}
	data-hovered={hovered || undefined}
	data-pressed={pressed || undefined}
	data-focused={focused || undefined}
	data-focus-visible={focusVisible || undefined}
	onclick={(event) => {
		if (event.detail > 0) trackInteractionModality(event, element);
		if (disabled) {
			event.preventDefault();
			return;
		}
		onclick?.(event);
	}}
	onfocus={(event) => {
		focused = true;
		focusVisible = shouldShowFocusVisible(element);
		onfocus?.(event);
	}}
	onblur={(event) => {
		focused = false;
		focusVisible = false;
		pressed = false;
		pressedByKey = false;
		onblur?.(event);
	}}
	onkeydown={(event) => {
		trackInteractionModality(event, element);
		if (focused) focusVisible = true;
		if (event.key === 'Enter' && !disabled) {
			pressed = true;
			pressedByKey = true;
		}
		onkeydown?.(event);
	}}
	onkeyup={(event) => {
		if (event.key === 'Enter' && pressedByKey) {
			pressed = false;
			pressedByKey = false;
		}
		onkeyup?.(event);
	}}
	onpointerdown={(event) => {
		trackInteractionModality(event, element);
		focusVisible = false;
		if (!disabled && event.button === 0) {
			pressed = true;
			pressedByKey = false;
		}
		onpointerdown?.(event);
	}}
	onpointerup={(event) => {
		if (event.button === 0 && !pressedByKey) pressed = false;
		onpointerup?.(event);
	}}
	onpointercancel={(event) => {
		pressed = false;
		pressedByKey = false;
		onpointercancel?.(event);
	}}
	onpointerenter={(event) => {
		if (!disabled && (event.buttons & 1) === 1 && !pressedByKey) pressed = true;
		onpointerenter?.(event);
	}}
	onpointerleave={(event) => {
		if (!pressedByKey) pressed = false;
		onpointerleave?.(event);
	}}
	onmouseenter={(event) => {
		hovered = !disabled;
		onmouseenter?.(event);
	}}
	onmouseleave={(event) => {
		hovered = false;
		onmouseleave?.(event);
	}}
>
	{@render children?.()}
</a>
