<script lang="ts">
	import {
		type ProgressTone,
		progressVariants,
		type ProgressSize,
		progressPercent,
		stepFill
	} from './progress-variants';
	import { Progress as ProgressPrimitive } from '@human-kit/ui/progress';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof ProgressPrimitive.Root>, 'children'> & {
		/** What is in progress ("Exporting records"). Without it, name the bar with `aria-label`. */
		label?: string;
		/** Show the value at the end of the label's line. Off with no label, or no known end. */
		showValue?: boolean;
		size?: ProgressSize;
		tone?: ProgressTone;
		/** Split the track into this many equal steps. Two or more; a task of no known end ignores it. */
		segments?: number;
	};

	let {
		label,
		showValue = true,
		size = 'default',
		tone = 'primary',
		segments,
		value,
		min = 0,
		max = 100,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const styles = $derived(progressVariants({ size, tone }));
	const valueShown = $derived(showValue && value !== null);
	// One sliding stretch says "no known end" better than steps that would each pretend to one.
	const stepCount = $derived(
		segments !== undefined && segments >= 2 && value !== null ? Math.floor(segments) : 0
	);
	const percent = $derived(progressPercent(value, min, max));
</script>

<ProgressPrimitive.Root
	bind:element
	bind:context
	{value}
	{min}
	{max}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#if label || valueShown}
		<div class={styles.header()}>
			{#if label}
				<ProgressPrimitive.Label class={styles.label()}>{label}</ProgressPrimitive.Label>
			{/if}
			{#if valueShown}
				<ProgressPrimitive.Value class={styles.value()} />
			{/if}
		</div>
	{/if}
	{#if stepCount}
		<div class={styles.steps()} data-progress-steps="">
			{#each { length: stepCount }, index (index)}
				<div class={styles.step()}>
					<div class={styles.stepFill()} style:width="{stepFill(percent, index, stepCount)}%"></div>
				</div>
			{/each}
		</div>
	{:else}
		<ProgressPrimitive.Track class={styles.track()}>
			<ProgressPrimitive.Indicator class={styles.indicator()} />
		</ProgressPrimitive.Track>
	{/if}
</ProgressPrimitive.Root>
