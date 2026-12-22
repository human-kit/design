<script lang="ts">
	import { isInPanel } from './context';
	import { navigationMenuName, navigationMenuVariants } from './navigation-menu-variants';
	import { buttonVariants, type ButtonSize } from '@registry/ui/button';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.Link>, 'class'> & {
		class?: string;
		/** A line under the name, in a panel: what is on that page. */
		description?: string;
		/** The size of a name of the bar. */
		size?: ButtonSize;
	};

	let {
		size = 'default',
		class: className,
		description,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const inPanel = isInPanel();
	const styles = navigationMenuVariants();
</script>

<NavigationMenuPrimitive.Link
	bind:element
	class={inPanel
		? styles.row({ class: className })
		: buttonVariants({ variant: 'ghost', size, class: [navigationMenuName, className] })}
	{...restProps}
>
	{@render children?.()}
	{#if inPanel && description}
		<span class={styles.description()}>{description}</span>
	{/if}
</NavigationMenuPrimitive.Link>
