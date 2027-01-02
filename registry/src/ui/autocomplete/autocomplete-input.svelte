<script lang="ts">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import Search from '@lucide/svelte/icons/search';
	import type { ComponentProps } from 'svelte';
	import { autocompleteVariants, type AutocompleteVariant } from './styles';

	type Props = ComponentProps<typeof AutocompletePrimitive.Input> & {
		/** The look of the search box, as a field's: `filled` when none is given. */
		variant?: AutocompleteVariant;
	};

	let { variant = 'filled', class: className, ...restProps }: Props = $props();

	const styles = $derived(autocompleteVariants({ variant }));
</script>

<!-- A label, so a press anywhere on the row lands in the input. -->
<label class={styles.search()}>
	<Search class={styles.icon()} aria-hidden="true" />
	<AutocompletePrimitive.Input class={styles.input({ class: className })} {...restProps} />
</label>
