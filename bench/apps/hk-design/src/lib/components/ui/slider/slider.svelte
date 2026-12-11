<script lang="ts">
	import { sliderVariants } from './slider-variants';
	import { Slider as SliderPrimitive } from '@human-kit/ui/slider';
	import type { ComponentProps } from 'svelte';
	import { cn } from '#lib/utils.ts';
	import { fieldLabelVariants, fieldMessageVariants } from '#lib/components/ui/field/recipes.ts';

	type Props = Omit<ComponentProps<typeof SliderPrimitive.Root>, 'children'> & {
		/** The name over the track. Without it, name the slider with `aria-label`. */
		label?: string;
		/** A line under the track. */
		description?: string;
		/** Show the value at the end of the label's line. */
		showValue?: boolean;
		/** One name per thumb, for a range: ["Lowest", "Highest"]. */
		thumbLabels?: string[];
		/** A dot at each step, for a scale of a few values where each one counts. */
		marks?: boolean;
	};

	let {
		defaultValue,
		// The wrapper holds the value itself, starting from `defaultValue`: the primitive takes one
		// or the other, and a bound value would count as both.
		value = $bindable(defaultValue),
		label,
		description,
		showValue = true,
		thumbLabels,
		marks = false,
		min = 0,
		max = 100,
		step = 1,
		disabled = false,
		invalid = false,
		orientation = 'horizontal',
		class: className,
		element = $bindable(null),
		'aria-describedby': describedBy,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	const descriptionId = `slider-${uid}-description`;

	const styles = sliderVariants();
	// One thumb for a number, one per number for a range.
	const thumbs = $derived.by(() => {
		return Array.isArray(value) ? value.length : 1;
	});

	// The values between the ends, each a step apart: the thumb at an end covers the end's own. Past
	// fifty they would run into a line, so none are drawn.
	const stops = $derived.by(() => {
		if (!marks || step <= 0) return [];
		const count = Math.floor((max - min) / step);
		if (count > 50) return [];
		return Array.from({ length: Math.max(count - 1, 0) }, (_, i) => min + (i + 1) * step);
	});
	const filled = (stop: number) => {
		const values = Array.isArray(value) ? value : [value ?? min];
		const low = values.length > 1 ? Math.min(...values) : min;
		return stop >= low && stop <= Math.max(...values);
	};
</script>

<SliderPrimitive.Root
	bind:value
	bind:element
	{min}
	{max}
	{step}
	{disabled}
	{invalid}
	{orientation}
	aria-describedby={cn(description && descriptionId, describedBy) || undefined}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#if label || showValue}
		<div class={styles.header()}>
			{#if label}
				<SliderPrimitive.Label class={fieldLabelVariants({ invalid })}
					>{label}</SliderPrimitive.Label
				>
			{/if}
			{#if showValue}
				<SliderPrimitive.Output class={styles.output()} />
			{/if}
		</div>
	{/if}
	<SliderPrimitive.Track class={styles.track()}>
		<SliderPrimitive.Fill class={styles.fill()} />
		{#each stops as stop (stop)}
			{@const at = `${((stop - min) / (max - min)) * 100}%`}
			<span
				class={styles.mark()}
				aria-hidden="true"
				data-orientation={orientation}
				data-filled={filled(stop) || undefined}
				style:left={orientation === 'horizontal' ? at : undefined}
				style:bottom={orientation === 'vertical' ? at : undefined}
			></span>
		{/each}
		{#each { length: thumbs }, index (index)}
			<SliderPrimitive.Thumb {index} aria-label={thumbLabels?.[index]} class={styles.thumb()} />
		{/each}
	</SliderPrimitive.Track>
	{#if description}
		<p id={descriptionId} class={fieldMessageVariants()}>{description}</p>
	{/if}
</SliderPrimitive.Root>
