<script lang="ts">
	import {
		searchFieldVariants,
		type SearchFieldVariant,
		type SearchFieldSize
	} from './search-field-variants';
	import { SearchField as SearchFieldPrimitive } from '@human-kit/ui/search-field';
	import { useLabels } from '@registry/lib/labels';
	import Search from '@lucide/svelte/icons/search';
	import X from '@lucide/svelte/icons/x';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SearchFieldPrimitive.Root>, 'children'> & {
		variant?: SearchFieldVariant;
		size?: SearchFieldSize;
		placeholder?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		/** Names the clear button. Default: the `clearSearch` label. */
		clearLabel?: string;
	};

	let {
		value = $bindable(),
		variant = 'default',
		size = 'default',
		placeholder,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		clearLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(searchFieldVariants({ variant, size }));
</script>

<!--
	Name it with `aria-label="Search orders"`, or with a `Field`: the field's label names it through
	`aria-labelledby`. Its `id` goes on the box, the input's is that id plus `-input`.
-->
<SearchFieldPrimitive.Root bind:value class={styles.root({ class: className })} {...restProps}>
	<Search class={styles.icon()} aria-hidden="true" />
	<SearchFieldPrimitive.Input
		{placeholder}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		aria-describedby={describedBy}
		class={styles.input()}
	/>
	<SearchFieldPrimitive.Clear aria-label={clearLabel ?? labels.clearSearch} class={styles.clear()}
		><X /></SearchFieldPrimitive.Clear
	>
</SearchFieldPrimitive.Root>
