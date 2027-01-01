<script lang="ts" generics="T extends object = object">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { autocompleteStyles as styles } from './styles';
	import { markOverflow } from '@registry/lib/scroll-fade';

	let {
		selectionMode = 'single',
		// One row: pressing the chosen row again keeps it. Several: each press adds or takes away.
		selectionBehavior = selectionMode === 'multiple' ? 'toggle' : 'replace',
		'aria-label': ariaLabel,
		class: className,
		...restProps
	}: ComponentProps<typeof AutocompletePrimitive.List<T>> = $props();

	const labels = useLabels();
</script>

<AutocompletePrimitive.List
	{selectionMode}
	{selectionBehavior}
	aria-label={ariaLabel ?? labels.options}
	class={styles.list({
		// A virtual list scrolls a row flush with its edge: under the keyboard it would sit in the fade.
		class: [restProps.virtualizer && 'has-[[role=option][data-focus-visible]]:mask-none', className]
	})}
	{...restProps}
	{@attach markOverflow}
/>
