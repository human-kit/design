<script lang="ts">
	import { clockVariants, type ClockVariant } from './clock-variants';
	import { Clock as ClockPrimitive } from '@human-kit/ui/clock';
	import type { ClockRootProps } from '@human-kit/ui/clock';
	import { onMount } from 'svelte';
	import { fieldLabelVariants } from '@registry/ui/field/recipes';

	type Props = ClockRootProps & {
		variant?: ClockVariant;
		/** The name over the clock. Without it, name the clock with `aria-label`. */
		label?: string;
	};

	let {
		value = $bindable(),
		variant = 'outline',
		label,
		disabled = false,
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(clockVariants({ variant }));
	const labelId = $props.id();

	// The wheels center their time a frame after they mount: shown the frame after that.
	let settled = $state(false);
	onMount(() => {
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => (settled = true));
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<div
	class={styles.root({ class: className })}
	data-disabled={disabled || undefined}
	data-settled={settled || undefined}
>
	{#if label}
		<span id={labelId} class={fieldLabelVariants()}>{label}</span>
	{/if}
	<div class={styles.frame()}>
		<ClockPrimitive.Root
			bind:value
			{disabled}
			aria-labelledby={label ? labelId : undefined}
			class={styles.clock()}
			{...restProps}
		>
			{#snippet column(col)}
				{#if col.type === 'minute' || col.type === 'second'}
					<span class={styles.separator()} aria-hidden="true">:</span>
				{/if}
				<ClockPrimitive.WheelColumn type={col.type} class={styles.column()}>
					{#snippet children(option, selected)}
						<ClockPrimitive.WheelItem type={col.type} {option} {selected} class={styles.item()} />
					{/snippet}
				</ClockPrimitive.WheelColumn>
			{/snippet}
			<ClockPrimitive.Axis class={styles.band()} />
		</ClockPrimitive.Root>
	</div>
</div>
