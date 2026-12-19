<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import Check from '@lucide/svelte/icons/check';
	import type { Component, ComponentProps } from 'svelte';
	import { menuItemVariants } from './menu-item-variants';

	type Props = ComponentProps<typeof MenuPrimitive.RadioItem> & {
		/** The icon before the label. */
		icon?: Component<Record<string, unknown>>;
		/** The keys that do the same: "Ctrl 1". */
		shortcut?: string;
	};

	let {
		icon: Icon,
		shortcut,
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = menuItemVariants({ checkable: true });
</script>

<!-- One of the rows of a `Menu.RadioGroup`: choosing it turns the others off. Its check sits at
     the far end, after the shortcut. -->
<MenuPrimitive.RadioItem bind:element class={styles.row({ class: className })} {...restProps}>
	{#if Icon}<Icon />{/if}
	<span class={styles.label()}>{@render children?.()}</span>
	{#if shortcut}
		<span class={styles.shortcut()} data-menu-shortcut>{shortcut}</span>
	{/if}
	<span class={styles.indicator()} data-menu-indicator>
		<MenuPrimitive.ItemIndicator class="flex"><Check /></MenuPrimitive.ItemIndicator>
	</span>
</MenuPrimitive.RadioItem>
