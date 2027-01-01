<script lang="ts">
	import type { Snippet } from 'svelte';
	import CopyButton from './copy-button.svelte';

	/**
	 * Code with its copy button in a row of its own above it, as the CLI block has its chips.
	 * Laid over the code, the button covered the end of the first line, and every letter that a
	 * sideways scroll slid under it: on a phone, a word of the first comment was gone.
	 */
	let {
		copy,
		class: className = '',
		children
	}: { copy: string; class?: string; children: Snippet } = $props();
</script>

<div class={className}>
	<!-- 4px from the edges, so the button's corners run parallel to those of a panel's frame. -->
	<div class="flex justify-end px-1 pt-1" data-code-bar>
		<CopyButton text={copy} />
	</div>
	{@render children()}
</div>
