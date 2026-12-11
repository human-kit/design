<script lang="ts">
	import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
	import type { ComponentProps } from 'svelte';
	import { cn } from '#lib/utils.ts';
	import { density } from '#lib/density.ts';

	let { class: className, ...restProps }: ComponentProps<typeof DialogPrimitive.Title> = $props();
</script>

<DialogPrimitive.Title
	class={cn(density.text.title, 'text-ink font-medium', className)}
	{...restProps}
/>
