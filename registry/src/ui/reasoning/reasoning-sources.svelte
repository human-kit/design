<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import SourcesContent from './reasoning-sources-content.svelte';
	import SourcesTrigger from './reasoning-sources-trigger.svelte';

	let {
		open = $bindable(),
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.Sources> = $props();
</script>

<!-- Without parts of its own: the row of chips, and the list it opens on. -->
<ReasoningPrimitive.Sources
	bind:open
	bind:element
	class={cn('flex min-w-0 flex-col', className)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<SourcesTrigger />
		<SourcesContent />
	{/if}
</ReasoningPrimitive.Sources>
