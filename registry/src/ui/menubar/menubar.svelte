<script lang="ts">
	import { setMenubarKit } from './context';
	import { menubarVariants, type MenubarVariant } from './menubar-variants';
	import { Menubar as MenubarPrimitive } from '@human-kit/ui/menubar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof MenubarPrimitive.Root>, 'class'> & {
		class?: string;
		variant?: MenubarVariant;
	};

	let {
		variant = 'ghost',
		class: className,
		value = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();

	setMenubarKit({
		get element() {
			return element;
		}
	});
</script>

<MenubarPrimitive.Root
	bind:value
	bind:element
	class={menubarVariants({ variant, class: className })}
	{...restProps}
/>
