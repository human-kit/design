<script lang="ts">
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';

	let { class: className, ...restProps }: ComponentProps<typeof DrawerPrimitive.Description> =
		$props();
</script>

<DrawerPrimitive.Description
	class={cn(
		'text-ink-muted text-[length:var(--label-text,0.8125rem)] leading-[calc(var(--label-text,0.8125rem)+6px)]',
		className
	)}
	{...restProps}
/>
