<script lang="ts">
	import { navigationMenuVariants, type NavigationMenuVariant } from './navigation-menu-variants';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.Root>, 'class'> & {
		class?: string;
		variant?: NavigationMenuVariant;
		/** The CSS class names of the box that holds the panels. */
		viewportClass?: string;
	};

	let {
		variant = 'ghost',
		class: className,
		viewportClass,
		children,
		value = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = $derived(navigationMenuVariants({ variant }));
	// The panel stands off the bar's edge, not off the name inside it.
	const inset = $derived(
		value != null && variant === 'outline' && element
			? parseFloat(getComputedStyle(element).paddingTop) || 0
			: 0
	);
</script>

<NavigationMenuPrimitive.Root
	bind:value
	bind:element
	class={styles.root({ class: className })}
	{...restProps}
>
	{@render children?.()}
	<NavigationMenuPrimitive.Indicator class={styles.indicator()} />
	<NavigationMenuPrimitive.Viewport
		placement={restProps.orientation === 'vertical' ? undefined : 'bottom-start'}
		offset={6 + inset}
		class={styles.viewport({ class: viewportClass })}
	/>
</NavigationMenuPrimitive.Root>
