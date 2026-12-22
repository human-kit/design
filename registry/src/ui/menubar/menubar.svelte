<script lang="ts">
	import { setMenubarKit } from './context';
	import { menubarVariants, type MenubarVariant } from './menubar-variants';
	import { openPill, pressDrag } from './motion';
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
		children: menus,
		...restProps
	}: Props = $props();

	setMenubarKit({
		get element() {
			return element;
		}
	});

	$effect(() => {
		if (element) return pressDrag(element);
	});
</script>

<MenubarPrimitive.Root
	bind:value
	bind:element
	class={menubarVariants({ variant, class: className })}
	{...restProps}
>
	<span
		aria-hidden="true"
		data-menubar-pill
		class="bg-ink/7 pointer-events-none absolute top-0 left-0 rounded-[var(--control-radius,0.5rem)] opacity-0 transition-opacity duration-150"
		{@attach openPill}
	></span>
	{@render menus?.()}
</MenubarPrimitive.Root>
