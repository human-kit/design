<script lang="ts">
	import { progressCircleVariants, type ProgressCircleSize } from './progress-circle-variants';
	import ProgressRing from './progress-ring.svelte';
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
		<ProgressRing
			{size}
			percent={value === null ? null : percent}
			indicatorClass={styles.indicator()}
			spinnerClass={styles.spinner()}
		/>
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
