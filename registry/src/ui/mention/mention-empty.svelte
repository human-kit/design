<script lang="ts">
	import { Mention as MentionPrimitive } from '@human-kit/ui/mention';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
	import { mentionPopupStyles as styles } from './mention-variants';

	let {
		class: className,
		children: content,
		...restProps
	}: ComponentProps<typeof MentionPrimitive.Empty> = $props();

	const labels = useLabels();
</script>

<!-- In the rows' place when nothing matches the query; it gets the query, to say it back. -->
<MentionPrimitive.Empty class={cn(styles.status(), className)} {...restProps}>
	{#snippet children(query)}
		{#if content}{@render content(query)}{:else}{labels.noResults}{/if}
	{/snippet}
</MentionPrimitive.Empty>
