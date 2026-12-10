<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import Check from '@lucide/svelte/icons/check';
	import type { Component, ComponentProps } from 'svelte';
	import { menuItemVariants } from './menu-item-variants';

	type Props = Omit<ComponentProps<typeof MenuPrimitive.Item>, 'onAction'> & {
		/** Whether the row is on. Bindable. */
		checked?: boolean;
		/** Called when the row is turned on or off, with its new state. */
		onCheckedChange?: (checked: boolean) => void;
		/** The icon before the label, after the check. */
		icon?: Component<Record<string, unknown>>;
		/** The keys that do the same: "Ctrl B". */
		shortcut?: string;
	};

	let {
		checked = $bindable(false),
		onCheckedChange,
		closeOnSelect = false,
		icon: Icon,
		shortcut,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = menuItemVariants({ checkable: true });

	function toggle() {
		checked = !checked;
		onCheckedChange?.(checked);
	}

	// The primitive draws a plain `menuitem`. Its attributes spread after its own, so these take
	// the role's place; its keyboard (Enter, Space, typeahead) works off `data-navigation-item`,
	// not the role, and stays the same.
	const checkable = $derived({
		role: 'menuitemcheckbox',
		'aria-checked': checked ? 'true' : 'false',
		'data-checked': checked || undefined
	} as Record<string, unknown>);
</script>

<!-- A row that turns a thing on or off, and stays open so several can be set in a row. -->
<MenuPrimitive.Item
	bind:element
	{closeOnSelect}
	onAction={toggle}
	class={styles.row({ class: className })}
	{...restProps}
	{...checkable}
>
	<span class={styles.indicator()} data-menu-indicator aria-hidden="true">
		{#if checked}<Check />{/if}
	</span>
	{#if Icon}<Icon />{/if}
	<span class={styles.label()}>{@render children?.()}</span>
	{#if shortcut}
		<span class={styles.shortcut()}>{shortcut}</span>
	{/if}
</MenuPrimitive.Item>
