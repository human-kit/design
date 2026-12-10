<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import Check from '@lucide/svelte/icons/check';
	import type { Component, ComponentProps } from 'svelte';
	import { menuItemVariants } from './menu-item-variants';
	import { getMenuRadioGroup } from './menu-radio-context';

	type Props = Omit<ComponentProps<typeof MenuPrimitive.Item>, 'value' | 'onAction'> & {
		/** The value the group takes when this row is chosen. */
		value: string;
		/** The icon before the label, after the check. */
		icon?: Component<Record<string, unknown>>;
		/** The keys that do the same: "Ctrl 1". */
		shortcut?: string;
	};

	let {
		value,
		closeOnSelect,
		disabled = false,
		icon: Icon,
		shortcut,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const group = getMenuRadioGroup();
	const styles = menuItemVariants({ checkable: true });

	const checked = $derived(group.value === value);

	// See Menu.CheckboxItem: these spread after the primitive's own role.
	const checkable = $derived({
		role: 'menuitemradio',
		'aria-checked': checked ? 'true' : 'false',
		'data-checked': checked || undefined
	} as Record<string, unknown>);
</script>

<!--
	One of the rows of a `Menu.RadioGroup`: choosing it turns the others off. The value is not the
	row's id for the menu's keyboard, which makes its own, so two groups can share values.
-->
<MenuPrimitive.Item
	bind:element
	closeOnSelect={closeOnSelect ?? group.closeOnSelect}
	disabled={disabled || group.disabled}
	onAction={() => group.select(value)}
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
