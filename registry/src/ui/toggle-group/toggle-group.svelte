<script lang="ts">
	import { type ToggleGroupVariant, KEY, toggleGroupVariants } from './toggle-group-variants';
	import { setContext } from 'svelte';
	import type { ToggleSize } from '@registry/ui/toggle';
	import { keepInView } from '@registry/ui/tabs/keep-in-view';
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

	$effect(() => (variant === 'segment' && element ? keepInView(element) : undefined));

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
{/snippet}

<!--
	One stop for the keyboard: the arrows move between the toggles. Name the group
	(`aria-label="Text style"`). With `selectionMode="single"` it picks one, as a radio would; for
	views of the same thing a segmented set of tabs reads better.
-->
<!-- A segmented group has a box round it for the rail. The others have none: a parent that
	measures its children, as a toolbar does, must find the group itself. -->
{#snippet group(groupClass: string)}
	<ToggleGroupPrimitive.Root
		bind:element
		bind:value
		{orientation}
		class={groupClass}
		data-indicator-ready={(sliding && chip !== null) || undefined}
		{...restProps}
		children={content}
	/>
{/snippet}

{#if variant === 'segment'}
	<div class={styles.rail({ class: className })}>{@render group(styles.root())}</div>
{:else}
	{@render group(styles.root({ class: className }))}
{/if}
