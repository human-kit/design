<script lang="ts">
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';

	let { class: className, ...restProps }: ComponentProps<typeof DrawerPrimitive.Title> = $props();
</script>

<DrawerPrimitive.Title
	class={cn(density.text.title, density.weight.title, 'text-ink', className)}
	{...restProps}
/>
