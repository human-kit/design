<script lang="ts">
	import { Rating as RatingPrimitive, useRatingContext } from '@human-kit/ui/rating';

	/**
	 * The value beside the label, as wide as the widest text it can take: every one sits unseen in
	 * the same cell, so the row keeps its width while the pointer moves over the stars. Read from
	 * the rating's own context, which the server has too: its first paint is already that wide.
	 */
	let {
		class: className,
		sizerClass,
		textClass
	}: {
		class?: string;
		sizerClass?: string;
		textClass?: string;
	} = $props();

	const context = useRatingContext('RatingOutput');

	/** Every value the rating can show, from 0 to the count, one precision step apart. */
	const steps = $derived(
		Array.from(
			{ length: Math.round(context.count / context.precision) + 1 },
			(_, i) => i * context.precision
		)
	);
</script>

<RatingPrimitive.Output class={className}>
	{#snippet children({ text })}
		{#each steps as step (step)}
			<span class={sizerClass} aria-hidden="true">{context.getValueText(step)}</span>
		{/each}
		<span class={textClass}>{text}</span>
	{/snippet}
</RatingPrimitive.Output>
