<script lang="ts">
	import {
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
		getValueText,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(progressCircleVariants({ size, tone: tone ?? 'primary' }));
	// The parts carry no status without `low`, `high` or `optimum`: the plain fill stays then.
	const judged = $derived(tone === undefined);
	// The ring is drawn from a number: the root's `--meter-percent` cannot do that sum in CSS.
	const percent = $derived(progressPercent(value, min, max));
	const valueInside = $derived(showValue && size === 'xl');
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
	getValueText={valueText}
	class={styles.root({ class: ['group/meter', className] })}
	{...restProps}
>
	<span class={styles.ring()}>
		<ProgressRing
			{size}
			{percent}
			indicatorClass={styles.indicator({
				class: ['transition-[stroke-dashoffset,stroke,opacity]', judged && meterStatusClasses.ring]
			})}
		/>
		{#if valueInside}
			<MeterPrimitive.Value class={styles.center()} />
		{/if}
	</span>
	{#if label}
		<MeterPrimitive.Label class={styles.label()}>{label}</MeterPrimitive.Label>
	{/if}
	{#if showValue && !valueInside}
		<MeterPrimitive.Value class={styles.value()} />
	{/if}
</MeterPrimitive.Root>
