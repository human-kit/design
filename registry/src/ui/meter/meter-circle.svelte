<script lang="ts">
	import {
		METER_RINGS,
		meterStatusClasses,
		meterValueText,
		type MeterRingSize,
		type MeterStatus,
		type MeterTone
	} from './meter-variants';
	import { gaugeMotion } from './motion';
	import { meterCounter } from './format';
	import { progressCircleVariants } from '@registry/ui/progress/progress-circle-variants';
	import { progressPercent } from '@registry/ui/progress/progress-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Meter as MeterPrimitive } from '@human-kit/ui/meter';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import { fromStore } from 'svelte/store';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<
		ComponentProps<typeof MeterPrimitive.Root>,
		'children' | 'orientation' | 'class'
	> & {
		class?: string;
		/** What is measured, beside the ring. Without it, name the ring with `aria-label`. */
		label?: string;
		/** Show the value: inside the ring at `xl` and `2xl`, beside it at the other sizes. */
		showValue?: boolean;
		size?: MeterRingSize;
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
		format,
		getValueText,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(
		progressCircleVariants({ size: size === '2xl' ? 'xl' : size, tone: tone ?? 'primary' })
	);
	// The parts carry no status without `low`, `high` or `optimum`: the plain tone stays then.
	const judged = $derived(tone === undefined);
	const ring = $derived(METER_RINGS[size]);
	const radius = $derived((ring.box - ring.stroke) / 2);
	const circumference = $derived(2 * Math.PI * radius);
	const valueInside = $derived(showValue && (size === 'xl' || size === '2xl'));

	const store = getLocaleContext()?.locale;
	const locale = store && fromStore(store);
	// The ring is drawn from a number: the root's `--meter-percent` cannot do that sum in CSS.
	const fill = $derived(progressPercent(value, min, max) / 100);
	const count = $derived(meterCounter(value, min, max, locale?.current, format));

	const tones = {
		primary: 'text-primary-ink',
		success: 'text-success-ink',
		warning: 'text-warning-ink',
		danger: 'text-danger-ink'
	};

	function valueText(formatted: string, current: number, status: MeterStatus | undefined) {
		if (getValueText) return getValueText(formatted, current, status);
		return meterValueText(formatted, status, labels);
	}
</script>

{#snippet number(className: string)}
	<MeterPrimitive.Value class={className}>
		{#snippet children({ formattedValue })}
			<span data-meter-count="">{formattedValue}</span>
		{/snippet}
	</MeterPrimitive.Value>
{/snippet}

<MeterPrimitive.Root
	bind:element
	bind:context
	{value}
	{min}
	{max}
	{format}
	getValueText={valueText}
	class={styles.root({ class: ['group/meter', className] })}
	{...restProps}
>
	<span
		class={styles.ring({ class: size === '2xl' ? 'size-28' : '' })}
		data-meter-gauge=""
		style:--meter-to={fill}
		{@attach gaugeMotion({ fill, count })}
	>
		<svg
			class={styles.svg({
				class: [
					'transition-colors duration-500',
					tones[tone ?? 'primary'],
					judged && meterStatusClasses.ring
				]
			})}
			viewBox="0 0 {ring.box} {ring.box}"
			aria-hidden="true"
			focusable="false"
		>
			<circle
				class="fill-none stroke-current opacity-18"
				cx={ring.box / 2}
				cy={ring.box / 2}
				r={radius}
				stroke-width={ring.stroke}
			/>
			<!-- The round cap of an empty arc would still draw a dot, so it fades in with the value. -->
			<circle
				class="fill-none stroke-current opacity-[min(1,var(--meter-n)*60)] [stroke-dashoffset:calc(var(--meter-ring)*(1-var(--meter-n)))]"
				cx={ring.box / 2}
				cy={ring.box / 2}
				r={radius}
				stroke-width={ring.stroke}
				stroke-linecap="round"
				stroke-dasharray={circumference}
				style:--meter-ring="{circumference}px"
				data-meter-arc=""
			/>
		</svg>
		{#if valueInside}
			{@render number(
				styles.center({ class: size === '2xl' ? 'text-title font-semibold tracking-tight' : '' })
			)}
		{/if}
	</span>
	{#if label}
		<MeterPrimitive.Label class={styles.label()}>{label}</MeterPrimitive.Label>
	{/if}
	{#if showValue && !valueInside}
		{@render number(styles.value())}
	{/if}
</MeterPrimitive.Root>
