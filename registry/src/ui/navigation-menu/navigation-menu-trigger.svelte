<script lang="ts">
	import { navigationMenuName, navigationMenuVariants } from './navigation-menu-variants';
	import { buttonVariants, type ButtonSize } from '@registry/ui/button';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.Trigger>, 'class'> & {
		class?: string;
		size?: ButtonSize;
	};

	let {
		size = 'default',
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = navigationMenuVariants();
</script>

<NavigationMenuPrimitive.Trigger
	bind:element
	class={buttonVariants({ variant: 'ghost', size, class: [navigationMenuName, className] })}
	{...restProps}
>
	{@render children?.()}
	<ChevronDown class={styles.chevron()} aria-hidden="true" />
</NavigationMenuPrimitive.Trigger>
