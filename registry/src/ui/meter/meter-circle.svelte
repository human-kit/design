<script lang="ts">
	import {
		hasThresholds,
		meterStatusClasses,
		meterValueText,
		type MeterStatus,
		type MeterTone
	} from './meter-variants';
	import {
		progressCircleVariants,
		type ProgressCircleSize
	} from '@registry/ui/progress/progress-circle-variants';
	import ProgressRing from '@registry/ui/progress/progress-ring.svelte';
	import { progressPercent } from '@registry/ui/progress/progress-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Meter as MeterPrimitive } from '@human-kit/ui/meter';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<
		ComponentProps<typeof MeterPrimitive.Root>,
		'children' | 'orientation' | 'class'
	> & {
		class?: string;
		/** What is measured, beside the ring. Without it, name the ring with `aria-label`. */
		label?: string;
		/** Show the value: inside the ring at `xl`, beside it at the other sizes. */
		showValue?: boolean;
		size?: ProgressCircleSize;
		/** One colour whatever the value. Without it, the colour follows the status. */
		tone?: MeterTone;
	};

	let {
		label,
		showValue = true,
		size = 'default',
		tone,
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
	const styles = $derived(progressCircleVariants({ size, tone: tone ?? 'primary' }));
	const judged = $derived(tone === undefined && hasThresholds({ low, high, optimum }));
	// Workaround: the root carries no percent, and the server has to draw the arc.
	const percent = $derived(progressPercent(value, min, max));
	const valueInside = $derived(showValue && size === 'xl');
	// Workaround: as in the bar, the label's id is given so the server's HTML has the name.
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
	class={styles.root({ class: ['group/meter', className] })}
	{...restProps}
>
	<span class={styles.ring()}>
		<ProgressRing
			{size}
			{percent}
			indicatorClass={styles.indicator({
				class: [
					'transition-[stroke-dashoffset,stroke,opacity]',
					judged && meterStatusClasses.ring
				]
			})}
		/>
		{#if valueInside}
			<MeterPrimitive.Value class={styles.center()} />
		{/if}
	</span>
	{#if label}
		<MeterPrimitive.Label id={labelId} class={styles.label()}>{label}</MeterPrimitive.Label>
	{/if}
	{#if showValue && !valueInside}
		<MeterPrimitive.Value class={styles.value()} />
	{/if}
</MeterPrimitive.Root>
