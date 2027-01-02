<script lang="ts">
	import { type ToggleGroupVariant, KEY, toggleGroupVariants } from './toggle-group-variants';
	import { setContext } from 'svelte';
	import type { ToggleSize } from '@registry/ui/toggle';
	import { keepInView } from '@registry/lib/keep-in-view';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { draggableChip } from '@registry/lib/thumb-drag';
	import { ToggleGroup as ToggleGroupPrimitive } from '@human-kit/ui/toggle-group';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof ToggleGroupPrimitive.Root> & {
		variant?: ToggleGroupVariant;
		size?: ToggleSize;
	};

	let {
		variant = 'ghost',
		size = 'default',
		orientation = 'horizontal',
		value = $bindable(),
		class: className,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	setContext(KEY, () => ({ variant, size, orientation }));

	const styles = $derived(toggleGroupVariants({ variant, orientation, size }));

	// In `segment`, with one to pick, a chip of its own slides from toggle to toggle, as the
	// segmented tabs' does. It is measured on the client, under the picked toggle, again whenever
	// the pick or a size changes.
	const sliding = $derived(variant === 'segment' && restProps.selectionMode !== 'multiple');
	let chip = $state<{ left: number; top: number; width: number; height: number } | null>(null);

	// A row too long for its place scrolls, as a segmented rail and an outline box in a line do.
	const scrolls = $derived(
		variant === 'segment' || (variant === 'outline' && orientation === 'horizontal')
	);
	let fits = $state(true);
	$effect(() => (scrolls && element ? keepInView(element, (next) => (fits = next)) : undefined));

	// The box has no fade of its own to scroll behind: a Scroll Edge stands at each side of it.
	const edged = $derived(variant === 'outline' && orientation === 'horizontal' && !fits);

	// The chip can be dragged from the picked toggle to another.
	$effect(() =>
		sliding && element
			? draggableChip(element, '[data-chip]', ':scope > :not([data-chip])')
			: undefined
	);

	$effect(() => {
		const root = element;
		if (!sliding || !root) return;

		let frame = 0;
		const measure = () => {
			frame = 0;
			const picked = root.querySelector<HTMLElement>(':scope > [data-selected]');
			chip = picked
				? {
						left: picked.offsetLeft,
						top: picked.offsetTop,
						width: picked.offsetWidth,
						height: picked.offsetHeight
					}
				: null;
		};
		const schedule = () => {
			if (frame === 0) frame = requestAnimationFrame(measure);
		};

		schedule();
		const picks = new MutationObserver(schedule);
		picks.observe(root, { subtree: true, attributeFilter: ['data-selected'] });
		const sizes = new ResizeObserver(schedule);
		sizes.observe(root);
		return () => {
			cancelAnimationFrame(frame);
			picks.disconnect();
			sizes.disconnect();
		};
	});
</script>

<!-- The toggles are always rendered by this one snippet, the chip coming and going before them:
	swapped for another, they would mount again while the old ones are still registered. -->
{#snippet content()}
	{#if edged}
		<ScrollEdge.Root side="left" wash="surface" class={styles.edgeLeft()} />
	{/if}
	{#if sliding}
		<span
			data-chip
			class={styles.indicator()}
			aria-hidden="true"
			data-hidden={!chip || undefined}
			style:--chip-left={chip && `${chip.left}px`}
			style:--chip-top={chip && `${chip.top}px`}
			style:--chip-width={chip && `${chip.width}px`}
			style:--chip-height={chip && `${chip.height}px`}
		></span>
	{/if}
	{@render restProps.children?.()}
	{#if edged}
		<ScrollEdge.Root side="right" wash="surface" class={styles.edgeRight()} />
	{/if}
{/snippet}

<!--
	One stop for the keyboard: the arrows move between the toggles. Name the group
	(`aria-label="Text style"`). With `selectionMode="single"` it picks one, as a radio would; for
	views of the same thing a segmented set of tabs reads better.
-->
<!-- A segmented group has a box round it for the rail. The others have that box too, with no
	box of its own: the group must not mount again when the variant changes, for the same reason
	as its toggles. -->
<div class={variant === 'segment' ? styles.rail({ class: className }) : 'contents'}>
	<ToggleGroupPrimitive.Root
		bind:element
		bind:value
		{orientation}
		class={variant === 'segment' ? styles.root() : styles.root({ class: className })}
		data-indicator-ready={(sliding && chip !== null) || undefined}
		{...restProps}
		children={content}
	/>
</div>
