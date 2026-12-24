<script lang="ts">
	import { menuItemVariants } from './menu-item-variants';
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import type { Component, ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof MenuPrimitive.Item> & {
		/** The icon before the label. */
		icon?: Component<Record<string, unknown>>;
		/** The keys that do the same: "Ctrl D". */
		shortcut?: string;
		/** `danger` for an action that destroys or cannot be undone. */
		intent?: 'neutral' | 'danger';
	};

	let {
		icon: Icon,
		shortcut,
		intent = 'neutral',
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = $derived(menuItemVariants({ intent }));
</script>

<MenuPrimitive.Item
	bind:element
	class={styles.row({ class: className })}
	data-intent={intent}
	{...restProps}
>
	{#if Icon}<Icon />{/if}
	<span class={styles.label()}>{@render children?.()}</span>
	{#if shortcut}
		<span class={styles.shortcut()} data-menu-shortcut>{shortcut}</span>
	{/if}
</MenuPrimitive.Item>
