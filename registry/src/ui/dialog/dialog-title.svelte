<script lang="ts">
	import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';

	let { class: className, ...restProps }: ComponentProps<typeof DialogPrimitive.Title> = $props();
</script>

<DialogPrimitive.Title
	class={cn(density.text.title, density.weight.title, 'text-ink', className)}
	{...restProps}
/>
