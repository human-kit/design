<script lang="ts">
	import { buttonVariants, type ButtonSize } from '@registry/ui/button';
	import { Menubar as MenubarPrimitive } from '@human-kit/ui/menubar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof MenubarPrimitive.Trigger>, 'class'> & {
		class?: string;
		size?: ButtonSize;
	};

	let {
		size = 'default',
		class: className,
		element = $bindable(null),
		...restProps
	}: Props = $props();
</script>

<!--
	A ghost button in full ink. While its menu is open the fill is the bar's pill, which travels
	from name to name. A finger drags from a name to a row, so the name keeps the gesture.
-->
<MenubarPrimitive.Trigger
	bind:element
	class={buttonVariants({
		variant: 'ghost',
		size,
		class: [
			'text-ink data-[state=open]:text-ink touch-none data-[state=open]:bg-transparent!',
			className
		]
	})}
	{...restProps}
/>
