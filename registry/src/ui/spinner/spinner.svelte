<script lang="ts">
	import { spinnerVariants, type SpinnerSize } from './spinner-variants';
	import { useLabels } from '@registry/lib/labels';
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> & {
		class?: string;
		size?: SpinnerSize;
		/** What is loading, shown beside the circle. */
		label?: string;
		/** Read aloud when there is no `label`. */
		srLabel?: string;
	};

	let { size = 'default', label, srLabel, class: className, ...restProps }: Props = $props();

	const labels = useLabels();

	const styles = $derived(spinnerVariants({ size }));
</script>

<!-- A status, so its words are read once when it appears, without taking the user away. -->
<span role="status" class={styles.root({ class: className })} {...restProps}>
	<LoaderCircle class={styles.icon()} aria-hidden="true" />
	{#if label}
		<span class={styles.label()}>{label}</span>
	{:else}
		<span class="sr-only">{srLabel ?? labels.loading}</span>
	{/if}
</span>
