<script lang="ts">
	import {
		hasThresholds,
		meterStatusClasses,
		meterValueText,
		type MeterStatus,
		type MeterTone
	} from './meter-variants';
	import { progressVariants, type ProgressSize } from '@registry/ui/progress';
	import { useLabels } from '@registry/lib/labels';
	import { Meter as MeterPrimitive } from '@human-kit/ui/meter';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<
		ComponentProps<typeof MeterPrimitive.Root>,
		'children' | 'orientation' | 'class'
	> & {
		class?: string;
		/** What is measured ("Storage used"). Without it, name the meter with `aria-label`. */
		label?: string;
		/** Show the value at the end of the label's line. */
		showValue?: boolean;
		size?: ProgressSize;
		/** One colour whatever the value. Without it, the colour follows the status. */
		tone?: MeterTone;
		/** Split the track into this many equal steps. Two or more. */
		segments?: number;
	};

	let {
		label,
		showValue = true,
		size = 'default',
		tone,
		segments,
		value,
		min = 0,
		max = 100,
		low,
		high,
		optimum,
		getValueText,
		class: className,
		'aria-labelledby': labelledBy,
		element = $bindable(null),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(progressVariants({ size, tone: tone ?? 'primary' }));
	const judged = $derived(tone === undefined && hasThresholds({ low, high, optimum }));
	const statusClass = $derived(judged ? meterStatusClasses.bar : '');
	const stepCount = $derived(segments !== undefined && segments >= 2 ? Math.floor(segments) : 0);
	const step = $derived((max - min) / (stepCount || 1));

	// Workaround: the headless label registers after the root's attributes are written, so the
	// server's HTML would leave the meter without a name. The id is given from here instead.
	const labelId = $props.id();

	function valueText(formatted: string, current: number, status: MeterStatus) {
		if (getValueText) return getValueText(formatted, current, status);
		return hasThresholds({ low, high, optimum })
			? meterValueText(formatted, status, labels)
			: formatted;
	}
</script>

<MeterPrimitive.Root
	bind:element
	bind:context
	{value}
	{min}
	{max}
	{low}
	{high}
	{optimum}
	getValueText={valueText}
	aria-labelledby={labelledBy ?? (label ? labelId : undefined)}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#if label || showValue}
		<div class={styles.header()}>
			{#if label}
				<MeterPrimitive.Label id={labelId} class={styles.label()}>{label}</MeterPrimitive.Label>
			{/if}
			{#if showValue}
				<MeterPrimitive.Value class={styles.value()} />
			{/if}
		</div>
	{/if}
	{#if stepCount}
		<div class={styles.steps()} data-meter-steps="">
			{#each { length: stepCount }, index (index)}
				<MeterPrimitive.Segment
					from={min + step * index}
					to={index === stepCount - 1 ? max : min + step * (index + 1)}
					class={styles.step()}
				>
					<!-- The status travels on the segment; the fill takes its colour from it. -->
					<div
						class={styles.stepFill({
							class: judged
								? 'in-data-[status=critical]:bg-danger-ink in-data-[status=optimum]:bg-success-ink in-data-[status=suboptimum]:bg-warning-ink transition-[width,background-color]'
								: ''
						})}
						style:width="var(--meter-segment-percent)"
					></div>
				</MeterPrimitive.Segment>
			{/each}
		</div>
	{:else}
		<MeterPrimitive.Track class={styles.track()}>
			<MeterPrimitive.Indicator
				class={styles.indicator({
					class: ['transition-[width,background-color]', statusClass]
				})}
			/>
		</MeterPrimitive.Track>
	{/if}
</MeterPrimitive.Root>
