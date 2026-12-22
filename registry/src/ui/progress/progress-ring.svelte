<script lang="ts">
	// The drawing of the ring, shared by `Progress.Circle` and `Meter.Circle`.
	import {
		progressCircleVariants,
		GEOMETRY,
		type ProgressCircleSize
	} from './progress-circle-variants';

	type Props = {
		size: ProgressCircleSize;
		/** From 0 to 100. `null` turns a quarter of the ring, for a task of no known end. */
		percent: number | null;
		indicatorClass?: string;
		spinnerClass?: string;
	};

	let { size, percent, indicatorClass, spinnerClass }: Props = $props();

	const styles = progressCircleVariants();
	const geometry = $derived(GEOMETRY[size]);
	const center = $derived(geometry.box / 2);
	const radius = $derived((geometry.box - geometry.stroke) / 2);
	const circumference = $derived(2 * Math.PI * radius);
</script>

<svg
	class={styles.svg()}
	viewBox="0 0 {geometry.box} {geometry.box}"
	aria-hidden="true"
	focusable="false"
>
	<circle
		class={styles.track()}
		cx={center}
		cy={center}
		r={radius}
		stroke-width={geometry.stroke}
	/>
	{#if percent === null}
		<circle
			class={spinnerClass}
			cx={center}
			cy={center}
			r={radius}
			stroke-width={geometry.stroke}
			stroke-linecap="round"
			stroke-dasharray="{circumference / 4} {circumference}"
		/>
	{:else}
		<circle
			class={indicatorClass}
			cx={center}
			cy={center}
			r={radius}
			stroke-width={geometry.stroke}
			stroke-linecap="round"
			stroke-dasharray={circumference}
			style:stroke-dashoffset={circumference * (1 - percent / 100)}
			data-empty={percent === 0 || undefined}
		/>
	{/if}
</svg>
