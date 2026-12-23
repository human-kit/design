<script lang="ts">
	import { isInPanel } from './context';
	import { navigationMenuName, navigationMenuVariants } from './navigation-menu-variants';
	import { buttonVariants, type ButtonSize } from '@registry/ui/button';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import type { Component, ComponentProps, Snippet } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.Link>, 'class' | 'media'> & {
		class?: string;
		/** A line under the name, in a panel: what is on that page. */
		description?: string;
		/** In a panel, the icon on a tile before the name. */
		icon?: Component<Record<string, unknown>>;
		/** In a panel, a card of its own, taller than a row: give it `media` to draw at its top. */
		featured?: boolean;
		media?: Snippet;
		/** The size of a name of the bar. */
		size?: ButtonSize;
	};

	let {
		size = 'default',
		class: className,
		description,
		icon: Icon,
		featured = false,
		media,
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
		? styles.row({ class: [featured && styles.featured(), className] })
		: buttonVariants({ variant: 'ghost', size, class: [navigationMenuName, className] })}
	{...restProps}
>
	{#if inPanel}
		{@render media?.()}
		{#if Icon}<span class={styles.icon()} aria-hidden="true"><Icon /></span>{/if}
		<span class={styles.text()}>
			{@render children?.()}
			{#if description}
				<span class={styles.description()}>{description}</span>
			{/if}
		</span>
	{:else}
		{@render children?.()}
	{/if}
</NavigationMenuPrimitive.Link>
