<script lang="ts">
	import {
		meterStatusClasses,
		meterValueText,
		type MeterStatus,
		type MeterTone
	} from './meter-variants';
	import { progressVariants, type ProgressSize } from '@registry/ui/progress';
	import { gaugeMotion } from './motion';
	import { meterCounter } from './format';
	import { progressPercent } from '@registry/ui/progress/progress-variants';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import { fromStore } from 'svelte/store';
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
		getValueText,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		format,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(progressVariants({ size, tone: tone ?? 'primary' }));
	// The parts carry no status without `low`, `high` or `optimum`: the plain fill stays then.
	const judged = $derived(tone === undefined);
	const statusClass = $derived(judged ? meterStatusClasses.bar : '');
	const stepCount = $derived(segments !== undefined && segments >= 2 ? Math.floor(segments) : 0);
	const step = $derived((max - min) / (stepCount || 1));

	const store = getLocaleContext()?.locale;
	const locale = store && fromStore(store);
	const fill = $derived(progressPercent(value, min, max) / 100);
	const count = $derived(meterCounter(value, min, max, locale?.current, format));

	function valueText(formatted: string, current: number, status: MeterStatus | undefined) {
		if (getValueText) return getValueText(formatted, current, status);
		return meterValueText(formatted, status, labels);
	}
</script>

<MeterPrimitive.Root
	bind:element
	bind:context
	{value}
	{min}
	{max}
	{format}
	getValueText={valueText}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#if label || showValue}
		<div class={styles.header()}>
			{#if label}
				<MeterPrimitive.Label class={styles.label()}>{label}</MeterPrimitive.Label>
			{/if}
			{#if showValue}
				<MeterPrimitive.Value class={styles.value()}>
					{#snippet children({ formattedValue })}
						<span data-meter-count="end">{formattedValue}</span>
					{/snippet}
				</MeterPrimitive.Value>
			{/if}
		</div>
	{/if}
	<div data-meter-gauge="" style:--meter-to={fill} {@attach gaugeMotion({ fill, count })}>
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
								class: [
									'w-full translate-x-[calc((clamp(0,var(--meter-n)*var(--meter-steps)-var(--meter-step),1)-1)*100%)] opacity-[min(1,clamp(0,var(--meter-n)*var(--meter-steps)-var(--meter-step),1)*60)] transition-colors duration-500 rtl:translate-x-[calc((1-clamp(0,var(--meter-n)*var(--meter-steps)-var(--meter-step),1))*100%)]',
									judged &&
										'in-data-[status=critical]:bg-danger-ink in-data-[status=optimum]:bg-success-ink in-data-[status=suboptimum]:bg-warning-ink'
								]
							})}
							style:--meter-steps={stepCount}
							style:--meter-step={index}
						></div>
					</MeterPrimitive.Segment>
				{/each}
			</div>
		{:else}
			<MeterPrimitive.Track class={styles.track({ class: 'overflow-hidden' })}>
				<!-- Full width and slid into view, so the leading end keeps its round cap. -->
				<MeterPrimitive.Indicator
					class={styles.indicator({
						class: [
							'w-full! translate-x-[calc((var(--meter-n)-1)*100%)] transition-colors duration-500 rtl:translate-x-[calc((1-var(--meter-n))*100%)]',
							statusClass
						]
					})}
				/>
			</MeterPrimitive.Track>
		{/if}
	</div>
</MeterPrimitive.Root>
