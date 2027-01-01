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
		context = $bindable(),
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
	bind:context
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
	<!-- The field is as wide as its column, so the preview has to end where the stars do, not
	where the field does. A drag keeps its value wherever it goes. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class={styles.items()}
		onpointerleave={() => {
			if (!context?.isDragging) context?.setHoverValue(null);
		}}
	>
		{#each { length: count }, index (index)}
			<RatingPrimitive.Item {index} class={styles.item()}>
				<span class={['star', styles.star()]}>
					<Star class={styles.empty()} aria-hidden="true" />
					<Star class={styles.full()} aria-hidden="true" />
				</span>
			</RatingPrimitive.Item>
		{/each}
	</div>
	{#if description}
		<p id={descriptionId} class={fieldMessageVariants()}>{description}</p>
	{/if}
</RatingPrimitive.Root>

<style>
	/*
	 * A gate from 0 to 1 over the growth. It opens 150ms after the press, so a tap is over before
	 * any star grows; from then the scale has no transition and follows the finger at once.
	 */
	@property --rating-gate {
		syntax: '<number>';
		inherits: false;
		initial-value: 0;
	}

	.star {
		--rating-gate: 0;
		scale: calc(1 + var(--rating-item-proximity, 0) * 0.35 * var(--rating-gate));
		/* From the base, up and away from the finger that covers it. */
		transform-origin: bottom;
		transition:
			scale 100ms cubic-bezier(0.23, 1, 0.32, 1),
			--rating-gate 100ms;
	}

	:global([data-dragging]) > .star {
		--rating-gate: 1;
		transition: --rating-gate 150ms cubic-bezier(0.23, 1, 0.32, 1) 150ms;
	}

	@media (prefers-reduced-motion: reduce) {
		.star {
			scale: none;
		}
	}
</style>
