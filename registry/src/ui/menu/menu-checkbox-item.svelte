<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import Check from '@lucide/svelte/icons/check';
	import type { Component, ComponentProps } from 'svelte';
	import { menuItemVariants } from './menu-item-variants';

	type Props = ComponentProps<typeof MenuPrimitive.CheckboxItem> & {
		/** The icon before the label. */
		icon?: Component<Record<string, unknown>>;
		/** The keys that do the same: "Ctrl B". */
		shortcut?: string;
	};

	let {
		checked = $bindable(),
		icon: Icon,
		shortcut,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = menuItemVariants({ checkable: true });
</script>

<!--
	A row that turns a thing on or off, and stays open so several can be set in a row. The check
	sits at the far end, after the shortcut, its slot kept while the row is off, so the text starts
	at the row's edge and the shortcuts line up.
-->
<MenuPrimitive.CheckboxItem
	bind:checked
	bind:element
	class={styles.row({ class: className })}
	{...restProps}
>
	{#if Icon}<Icon />{/if}
	<span class={styles.label()}>{@render children?.()}</span>
	{#if shortcut}
		<span class={styles.shortcut()} data-menu-shortcut>{shortcut}</span>
	{/if}
	<span class={styles.indicator()} data-menu-indicator>
		<MenuPrimitive.ItemIndicator class="flex"><Check /></MenuPrimitive.ItemIndicator>
	</span>
</MenuPrimitive.CheckboxItem>
