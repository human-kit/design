<script lang="ts">
	import { ratingVariants, type RatingSize } from './rating-variants';
	import { Rating as RatingPrimitive } from '@human-kit/ui/rating';
	import RatingOutput from './rating-output.svelte';
	import Star from '@lucide/svelte/icons/star';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { fieldLabelVariants, fieldMessageVariants } from '@registry/ui/field/recipes';

	type Props = Omit<ComponentProps<typeof RatingPrimitive.Root>, 'children'> & {
		size?: RatingSize;
		/** The name over the stars. Without it, name the rating with `aria-label`. */
		label?: string;
		/** A line under the stars. */
		description?: string;
		/** Show the value at the end of the label's line. */
		showValue?: boolean;
	};

	let {
		defaultValue,
		// The wrapper holds the value itself, starting from `defaultValue`: the primitive takes one
		// or the other, and a bound value would count as both.
		value = $bindable(defaultValue ?? 0),
		size = 'default',
		count = 5,
		label,
		description,
		showValue = false,
		invalid = false,
		class: className,
		element = $bindable(null),
		'aria-describedby': describedBy,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	const descriptionId = `rating-${uid}-description`;

	const styles = $derived(ratingVariants({ size }));
</script>

<RatingPrimitive.Root
	bind:value
	bind:element
	{count}
	{invalid}
	aria-describedby={cn(description && descriptionId, describedBy) || undefined}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#if label || showValue}
		<div class={styles.header()}>
			{#if label}
				<RatingPrimitive.Label class={fieldLabelVariants({ invalid })}
					>{label}</RatingPrimitive.Label
				>
			{/if}
			{#if showValue}
				<RatingOutput
					class={styles.output()}
					sizerClass={styles.outputSizer()}
					textClass={styles.outputText()}
				/>
			{/if}
		</div>
	{/if}
	<div class={styles.items()}>
		{#each { length: count }, index (index)}
			<RatingPrimitive.Item {index} class={styles.item()}>
				<Star class={styles.empty()} aria-hidden="true" />
				<Star class={styles.full()} aria-hidden="true" />
			</RatingPrimitive.Item>
		{/each}
	</div>
	{#if description}
		<p id={descriptionId} class={fieldMessageVariants()}>{description}</p>
	{/if}
</RatingPrimitive.Root>
