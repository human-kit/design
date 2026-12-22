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

<!-- A ghost button that stays on, filled and in full ink, while its menu is open. -->
<MenubarPrimitive.Trigger
	bind:element
	class={buttonVariants({
		variant: 'ghost',
		size,
		class: ['data-[state=open]:bg-hover data-[state=open]:text-ink', className]
	})}
	{...restProps}
/>
