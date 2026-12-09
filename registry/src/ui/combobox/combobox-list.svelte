<!--
	The list of a combobox given `items`. The primitive's list draws the root's filtered items only
	when it is virtualized; without a virtualizer it drew its own `items`, none, and called the row
	snippet with nothing. This hands it the root's filtered items in both cases, so the filter and
	the empty line work with static rows too.
-->
<script lang="ts">
	import { ComboBox as ComboboxPrimitive, useComboBoxContext } from '@human-kit/ui/combobox';
	import type { ComponentProps } from 'svelte';

	let props: ComponentProps<typeof ComboboxPrimitive.List> = $props();

	const ctx = useComboBoxContext();
	const items = $derived(ctx.items === undefined ? undefined : ctx.filteredItems);
</script>

<ComboboxPrimitive.List {...props} items={props.virtualizer ? undefined : items} />
