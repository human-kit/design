<!--
	The picker behind a field of its own: the colour and its text, which open the card as a popover,
	a sheet or a dialog. A colour is tried and not chosen once, so the panels close by `Done`.
-->
<script lang="ts">
	import { useColorPickerContext } from '@human-kit/ui/color-picker';
	import { ColorPicker as ColorPickerPrimitive } from '@human-kit/ui/color-picker';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import type { Snippet } from 'svelte';
	import { fieldName, preload } from '@registry/ui/picker-panel';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { field, fieldSize } from '@registry/lib/field-recipe';
	import { presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
	import type { ColorPickerFieldVariant } from './color-picker-variants';
	import type ColorPickerPanels from './color-picker-panels.svelte';

	type Props = {
		presentation: Exclude<PickerPresentation, 'auto'>;
		sheetTitle?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		doneLabel?: string;
		label?: string;
		'aria-label'?: string | null;
		value: string;
		/** The alpha as a share, when the picker takes one. */
		percent?: number;
		fieldVariant: ColorPickerFieldVariant;
		/** The picker itself, drawn in the panel. */
		card: Snippet;
	};

	let {
		presentation,
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		label,
		'aria-label': ariaLabel,
		value,
		percent,
		fieldVariant,
		card
	}: Props = $props();

	const ctx = useColorPickerContext('ColorPicker.Content');
	const labels = useLabels();
	const uid = $props.id();

	let open = $state(false);
	let button = $state<HTMLButtonElement | null>(null);

	const latch = presentationLatch<'popover' | 'dialog'>('popover');
	const mode = $derived(latch(open, presentation));

	// The popover, the sheet and the dialog are fetched once the field is on the page: a picker
	// drawn inline has none of them, and does not pay for them.
	let Panels = $state.raw<typeof ColorPickerPanels>();
	$effect(() => {
		void import('./color-picker-panels.svelte').then((module) => (Panels = module.default));
	});
	$effect(() => {
		preload(presentation);
	});

	// A `Field` names the picker on its root, the button's parent: the button takes that name and
	// says the colour after it.
	const named = $derived(button?.parentElement?.getAttribute('aria-labelledby') ?? null);
	const labelledBy = $derived(label ? `${ctx.rootId}-label` : named);
	const name = $derived(
		labelledBy
			? { 'aria-labelledby': `${labelledBy} ${uid}-value` }
			: { 'aria-label': [ariaLabel, value].filter(Boolean).join(', ') }
	);

	// The panel's name, read as it opens and kept while it closes.
	let titled = '';
	const title = $derived.by(() => {
		if (!open) return titled;
		return (titled = sheetTitle || label || fieldName(ariaLabel, named) || labels.hex);
	});

	const look = $derived(
		cn(
			field.box.within,
			fieldSize.box.default,
			field.looks.within[fieldVariant],
			'flex w-full min-w-0 cursor-pointer items-center gap-2 ps-2 pe-2 text-start',
			'in-data-invalid:shadow-invalid disabled:cursor-not-allowed'
		)
	);
</script>

{#snippet face()}
	<ColorPickerPrimitive.Preview
		class="inset-ring-ink/10 relative size-4 shrink-0 overflow-hidden rounded-full inset-ring"
	>
		<span
			class="absolute inset-0 bg-(--color-picker-swatch-color) forced-colors:forced-color-adjust-none"
		></span>
	</ColorPickerPrimitive.Preview>
	<span id="{uid}-value" class="min-w-0 flex-1 truncate font-mono uppercase">{value}</span>
	{#if percent !== undefined}
		<span class="text-ink-subtle shrink-0 tabular-nums" aria-hidden="true">{percent}%</span>
	{/if}
	<ChevronsUpDown class="text-ink-subtle size-4 shrink-0" aria-hidden="true" />
{/snippet}

<!--
	The panel is out of the root, which sets the colours the square and the thumbs are painted from:
	they are set here again. A drag on them moves a thumb, and never pulls the sheet down.
-->
{#snippet panel()}
	<div
		data-hk-swipe-ignore=""
		class="[--picker-ground:var(--overlay)]"
		style:--color-picker-value={ctx.cssColor}
		style:--color-picker-hue={Math.round(ctx.color.h)}
		style:--color-picker-hue-color={ctx.hueColor}
		style:--color-picker-alpha={ctx.color.a}
	>
		{@render card()}
	</div>
{/snippet}

<button
	bind:this={button}
	type="button"
	class={look}
	aria-haspopup="dialog"
	aria-expanded={open}
	disabled={ctx.isDisabled}
	onclick={() => (open = !open)}
	{...name}
>
	{@render face()}
</button>

{#if Panels}
	<Panels
		{mode}
		{open}
		onOpenChange={(next: boolean) => (open = next)}
		trigger={button}
		{title}
		done={doneLabel ?? labels.done}
		{dialogClass}
		{backdrop}
		{sheetClass}
		body={panel}
	/>
{/if}
