<script lang="ts">
	import {
		colorPickerVariants,
		type ColorPickerVariant,
		type ColorPickerFieldVariant
	} from './color-picker-variants';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { cn } from '@registry/lib/utils';
	import { useLabels } from '@registry/lib/labels';
	import { ColorPicker as ColorPickerPrimitive, parseColor } from '@human-kit/ui/color-picker';
	import Pipette from '@lucide/svelte/icons/pipette';
	import type { ComponentProps } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import type { PickerPresentation } from '@registry/lib/presentation';
	import ColorPickerContent from './color-picker-content.svelte';
	import { fieldLabelVariants } from '@registry/ui/field/recipes';

	type Props = Omit<ComponentProps<typeof ColorPickerPrimitive.Root>, 'children'> & {
		/** The name over the picker. Without it, name the picker with `aria-label`. */
		label?: string;
		/** Colours to take with one press, under the field. */
		swatches?: string[];
		/** The button that takes a colour from the screen, where the browser has one. */
		eyeDropper?: boolean;
		/** The card: of its own, a soft grey, or none. */
		variant?: ColorPickerVariant;
		/** The look of the field the colour is typed in, as any field of the kit. */
		fieldVariant?: ColorPickerFieldVariant;
		/**
		 * Where the picker shows. `auto`, the default, draws it on the page. `popover`, `sheet` and
		 * `dialog` draw a field with the colour, which opens it under itself, from the bottom of the
		 * screen or in the middle of it.
		 */
		presentation?: PickerPresentation;
		/** The name of the sheet and of the dialog. The default is the picker's. */
		sheetTitle?: string;
		/** The CSS class names of the sheet and of the dialog. */
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/** The words of the button that closes the sheet and the dialog. */
		doneLabel?: string;
	};

	let {
		defaultValue,
		// The wrapper holds the value itself, starting from `defaultValue`: the primitive takes one
		// or the other, and a bound value would count as both.
		value = $bindable(defaultValue ?? '#4f46e5'),
		label,
		swatches,
		eyeDropper = true,
		variant = 'outline',
		fieldVariant = 'filled',
		alpha = false,
		invalid = false,
		presentation = 'auto',
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(colorPickerVariants({ variant, fieldVariant }));
	// In a panel the picker has no card of its own: the panel is its box.
	const panelStyles = $derived(colorPickerVariants({ variant: 'ghost', fieldVariant }));
	const iconButton = buttonVariants({ variant: 'ghost', size: 'icon-sm' });

	// The alpha as a share, beside the hex: the strip is where it is changed.
	const alphaPercent = $derived(Math.round((parseColor(value ?? '')?.a ?? 1) * 100));
</script>

{#snippet inside(styles: ReturnType<typeof colorPickerVariants>, inPanel = false)}
	<div class={styles.card()}>
		<ColorPickerPrimitive.Area class={cn(styles.area(), inPanel && 'touch:h-56 h-44')}>
			<ColorPickerPrimitive.AreaThumb class={styles.areaThumb()} />
		</ColorPickerPrimitive.Area>
		<div class={styles.body()}>
			<ColorPickerPrimitive.Slider
				channel="hue"
				class={cn(styles.strip(), styles.hue(), inPanel && 'touch:h-5')}
			>
				<ColorPickerPrimitive.SliderThumb class={styles.stripThumb()} />
			</ColorPickerPrimitive.Slider>
			{#if alpha}
				<ColorPickerPrimitive.Slider
					channel="alpha"
					class={cn(styles.strip(), styles.alpha(), inPanel && 'touch:h-5')}
				>
					<ColorPickerPrimitive.SliderThumb class={styles.stripThumb()} />
				</ColorPickerPrimitive.Slider>
			{/if}
			<div class={styles.row()}>
				<!-- A field's look reads read-only off the box, which here is the label. -->
				<label class={styles.field()} data-readonly={restProps.readonly || undefined}>
					<ColorPickerPrimitive.Preview class={styles.preview()}>
						<span class={styles.previewFill()}></span>
					</ColorPickerPrimitive.Preview>
					<ColorPickerPrimitive.HexField class={styles.hex()} aria-label={labels.hex} />
					{#if alpha}
						<span class={styles.percent()} aria-hidden="true">{alphaPercent}%</span>
					{/if}
				</label>
				{#if eyeDropper}
					<!-- A browser with no eye dropper gets no button: a control that does nothing is noise. -->
					<ColorPickerPrimitive.EyeDropper
						class={cn(iconButton, 'data-unsupported:hidden', restProps.readonly && 'hidden')}
						aria-label={labels.pickFromScreen}
					>
						<Pipette aria-hidden="true" />
					</ColorPickerPrimitive.EyeDropper>
				{/if}
			</div>
			{#if swatches?.length}
				<ColorPickerPrimitive.SwatchList class={styles.swatches()} aria-label={labels.swatches}>
					{#each swatches as color (color)}
						<ColorPickerPrimitive.Swatch {color} class={styles.swatch()} />
					{/each}
				</ColorPickerPrimitive.SwatchList>
			{/if}
		</div>
	</div>
{/snippet}

<ColorPickerPrimitive.Root
	bind:value
	{alpha}
	{invalid}
	class={styles.root({ class: cn(presentation !== 'auto' && 'w-56', className) })}
	{...restProps}
>
	{#if label}
		<ColorPickerPrimitive.Label class={fieldLabelVariants({ invalid })}>
			{label}
		</ColorPickerPrimitive.Label>
	{/if}
	{#if presentation === 'auto'}
		{@render inside(styles)}
	{:else}
		<ColorPickerContent
			{presentation}
			{sheetTitle}
			{sheetClass}
			{dialogClass}
			{backdrop}
			{doneLabel}
			{label}
			aria-label={restProps['aria-label']}
			value={value ?? ''}
			percent={alpha ? alphaPercent : undefined}
			{fieldVariant}
		>
			{#snippet card()}
				{@render inside(panelStyles, true)}
			{/snippet}
		</ColorPickerContent>
	{/if}
</ColorPickerPrimitive.Root>
