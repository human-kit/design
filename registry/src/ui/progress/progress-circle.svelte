<script lang="ts">
	import {
		progressCircleVariants,
		type ProgressCircleSize,
		GEOMETRY
	} from './progress-circle-variants';
	import { Progress as ProgressPrimitive } from '@human-kit/ui/progress';
	import type { ComponentProps } from 'svelte';
	import { progressPercent, type ProgressTone } from './progress-variants';

	type Props = Omit<ComponentProps<typeof ProgressPrimitive.Root>, 'children' | 'orientation'> & {
		/** What is in progress, beside the ring. Without it, name the ring with `aria-label`. */
		label?: string;
		/** Show the value: inside the ring at `xl`, beside it at the other sizes. */
		showValue?: boolean;
		size?: ProgressCircleSize;
		tone?: ProgressTone;
	};

	let {
		label,
		showValue = true,
		size = 'default',
		tone = 'primary',
		value,
		min = 0,
		max = 100,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const styles = $derived(progressCircleVariants({ size, tone }));
	const geometry = $derived(GEOMETRY[size]);
	const radius = $derived((geometry.box - geometry.stroke) / 2);
	const circumference = $derived(2 * Math.PI * radius);
	// From the props, not the context: the server draws the arc, so the ring shows without script.
	const percent = $derived(progressPercent(value, min, max));
	const valueShown = $derived(showValue && value !== null);
	const valueInside = $derived(valueShown && size === 'xl');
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
	<span class={styles.ring()}>
		<svg
			class={styles.svg()}
			viewBox="0 0 {geometry.box} {geometry.box}"
			aria-hidden="true"
			focusable="false"
		>
			<circle
				class={styles.track()}
				cx={geometry.box / 2}
				cy={geometry.box / 2}
				r={radius}
				stroke-width={geometry.stroke}
			/>
			{#if value === null}
				<circle
					class={styles.spinner()}
					cx={geometry.box / 2}
					cy={geometry.box / 2}
					r={radius}
					stroke-width={geometry.stroke}
					stroke-linecap="round"
					stroke-dasharray="{circumference / 4} {circumference}"
				/>
			{:else}
				<circle
					class={styles.indicator()}
					cx={geometry.box / 2}
					cy={geometry.box / 2}
					r={radius}
					stroke-width={geometry.stroke}
					stroke-linecap="round"
					stroke-dasharray={circumference}
					style:stroke-dashoffset={circumference * (1 - percent / 100)}
					data-empty={percent === 0 || undefined}
				/>
			{/if}
		</svg>
		{#if valueInside}
			<ProgressPrimitive.Value class={styles.center()} />
		{/if}
	</span>
	{#if label}
		<ProgressPrimitive.Label class={styles.label()}>{label}</ProgressPrimitive.Label>
	{/if}
	{#if valueShown && !valueInside}
		<ProgressPrimitive.Value class={styles.value()} />
	{/if}
</ProgressPrimitive.Root>
