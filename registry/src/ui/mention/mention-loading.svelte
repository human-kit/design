<script lang="ts">
	import { Mention as MentionPrimitive } from '@human-kit/ui/mention';
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
	import { mentionPopupStyles as styles } from './mention-variants';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof MentionPrimitive.Loading> = $props();

	const labels = useLabels();
</script>

<!--
	The line of a search that has not answered yet, above the rows: a turning circle at the rows'
	icon size and the word. `error` takes its place when the search fails.
-->
<MentionPrimitive.Loading class={cn(styles.status(), className)} {...restProps}>
	<LoaderCircle class="animate-spin motion-reduce:animate-none" aria-hidden="true" />
	{#if children}{@render children()}{:else}{labels.loading}…{/if}
</MentionPrimitive.Loading>
