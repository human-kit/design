<script lang="ts">
	import { listboxVariants, type ListboxVariant } from './listbox-variants';
	import { ListBox as ListboxPrimitive } from '@human-kit/ui/listbox';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof ListboxPrimitive.Root> & { variant?: ListboxVariant };

	let {
		variant = 'outline',
		selectionMode = 'single',
		// One row: pressing the chosen row again keeps it, as a select does. Several: each press
		// adds or takes away a row, so a plain click never wipes the rest.
		selectionBehavior = selectionMode === 'multiple' ? 'toggle' : 'replace',
		value = $bindable(),
		class: className,
		...restProps
	}: Props = $props();
</script>

<!-- The rows come as children, or from `items` with a row snippet. -->
<ListboxPrimitive.Root
	bind:value
	{selectionMode}
	{selectionBehavior}
	class={listboxVariants({ variant, class: className })}
	{...restProps}
/>
