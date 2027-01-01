<script lang="ts">
	import {
		colorPickerVariants,
		type ColorPickerVariant,
		type ColorPickerFieldVariant
	} from './color-picker-variants';
	import { cn } from '@registry/lib/utils';
	import { useLabels } from '@registry/lib/labels';
	import { ColorPicker as ColorPickerPrimitive, parseColor } from '@human-kit/ui/color-picker';
	import Pipette from '@lucide/svelte/icons/pipette';
	import type { ComponentProps } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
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
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(colorPickerVariants({ variant, fieldVariant }));
	const iconButton = buttonVariants({ variant: 'ghost', size: 'icon-sm' });

	// The alpha as a share, beside the hex: the strip is where it is changed.
	const alphaPercent = $derived(Math.round((parseColor(value ?? '')?.a ?? 1) * 100));
</script>

<ColorPickerPrimitive.Root
	bind:value
	{alpha}
	{invalid}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#if label}
		<ColorPickerPrimitive.Label class={fieldLabelVariants({ invalid })}>
			{label}
		</ColorPickerPrimitive.Label>
	{/if}
	<div class={styles.card()}>
		<ColorPickerPrimitive.Area class={styles.area()}>
			<ColorPickerPrimitive.AreaThumb class={styles.areaThumb()} />
		</ColorPickerPrimitive.Area>
		<div class={styles.body()}>
			<ColorPickerPrimitive.Slider channel="hue" class={cn(styles.strip(), styles.hue())}>
				<ColorPickerPrimitive.SliderThumb class={styles.stripThumb()} />
			</ColorPickerPrimitive.Slider>
			{#if alpha}
				<ColorPickerPrimitive.Slider channel="alpha" class={cn(styles.strip(), styles.alpha())}>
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
</ColorPickerPrimitive.Root>
