<script lang="ts">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { autocompleteStyles as styles } from './styles';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof AutocompletePrimitive.Empty> = $props();

	const labels = useLabels();
</script>

<!-- In the rows' place when the search leaves none; its text lines up with theirs. -->
<AutocompletePrimitive.Empty class={styles.empty({ class: className })} {...restProps}>
	{#if children}{@render children()}{:else}{labels.noResults}{/if}
</AutocompletePrimitive.Empty>
