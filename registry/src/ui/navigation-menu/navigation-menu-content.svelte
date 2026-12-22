<script lang="ts">
	import { setInPanel } from './context';
	import { navigationMenuVariants } from './navigation-menu-variants';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.Content>, 'class'> & {
		class?: string;
	};

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	setInPanel();
	const styles = navigationMenuVariants();
</script>

<NavigationMenuPrimitive.Content
	bind:element
	class={styles.content({ class: className })}
	{...restProps}
/>
