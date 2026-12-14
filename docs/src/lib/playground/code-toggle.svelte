<script lang="ts">
	import * as Button from '@registry/ui/button';
	import CodeIcon from '@lucide/svelte/icons/code';
	import CodeOffIcon from '$lib/components/code-off-icon.svelte';
	import CopyButton from '$lib/components/copy-button.svelte';
	import { loadHighlighter } from '$lib/lazy-highlight.svelte';
	import { swapIn } from '$lib/motion';

	let {
		expanded = $bindable(false),
		controls,
		source
	}: { expanded?: boolean; controls: string; source: string } = $props();
</script>

<!-- The top right corner of a preview: copy the code, and show it under the preview. 4px in, so
     the buttons' 8px corners run parallel to the frame's 12px one. -->
<div class="absolute top-1 right-1 z-10 flex items-center gap-1">
	<CopyButton text={source} />
	<!-- A hover or a focus fetches the highlighter, which the page does not load up front: by the
	     click it is usually there, and the code opens coloured. -->
	<!-- The kit's Button, not a bare button with its classes: the hover and press styles follow the
	     data attributes that only the component sets. An icon like the copy one beside it. Open, it
	     keeps the hover grey and full ink, the kit's neutral on state; aria-expanded says it. -->
	<Button.Root
		variant="ghost"
		size="icon-sm"
		class={expanded ? 'bg-hover text-ink' : ''}
		aria-label="Code"
		aria-expanded={expanded}
		aria-controls={controls}
		onclick={() => (expanded = !expanded)}
		onpointerenter={loadHighlighter}
		onfocus={loadHighlighter}
	>
		<!-- Open, the slashed icon: a click hides the code. It grows in like the copy one's check. -->
		{#key expanded}
			<span class="flex" in:swapIn>
				{#if expanded}<CodeOffIcon />{:else}<CodeIcon />{/if}
			</span>
		{/key}
	</Button.Root>
</div>
