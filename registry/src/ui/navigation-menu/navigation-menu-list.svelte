<script lang="ts">
	import { navigationMenuVariants } from './navigation-menu-variants';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.List>, 'class'> & {
		class?: string;
	};

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const styles = navigationMenuVariants();
</script>

<NavigationMenuPrimitive.List
	bind:element
	class={styles.list({ class: className })}
	{...restProps}
/>
