<!--
	The list of a combobox given `items`. The primitive's list draws the root's filtered items only
	when it is virtualized; without a virtualizer it drew its own `items`, none, and called the row
	snippet with nothing. This hands it the root's filtered items in both cases, so the filter and
	the empty line work with static rows too.

	`items` also serves static `Combobox.Item` rows, so the input can name a value set before the
	list opens. Those rows are not a snippet of one row: handed the items, the list drew all of them
	once per item, every copy with the same ids, and the focused row lit in each copy. Svelte gives
	no way to tell the two snippets apart before they draw, thus the list looks once it has: rows
	that repeat an id mean static rows, and the list then draws them once, filtering on their own.
-->
<script lang="ts">
	import { ComboBox as ComboboxPrimitive, useComboBoxContext } from '@human-kit/ui/combobox';
	import type { ComponentProps } from 'svelte';
	import { markFits } from '@registry/lib/mark-fits';

	let props: ComponentProps<typeof ComboboxPrimitive.List> = $props();

	const ctx = useComboBoxContext();
	let staticRows = $state(false);
	const items = $derived(ctx.items === undefined || staticRows ? undefined : ctx.filteredItems);

	$effect(() => {
		if (staticRows || props.virtualizer || items === undefined || items.length < 2) return;
		const list = ctx.listboxRef;
		if (!list) return;
		const ids = Array.from(list.querySelectorAll('[role="option"][id]'), (option) => option.id);
		if (new Set(ids).size < ids.length) staticRows = true;
	});
</script>

<ComboboxPrimitive.List
	{@attach markFits}
	{...props}
	items={props.virtualizer ? undefined : items}
/>
