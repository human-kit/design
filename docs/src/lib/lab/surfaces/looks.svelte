<script lang="ts" generics="Look extends string">
	import type { Snippet } from 'svelte';

	/** The looks of a component side by side, each one a column named after it. */
	let {
		looks,
		min = '14rem',
		children
	}: {
		looks: readonly Look[];
		/** The narrowest a column gets before the looks wrap. */
		min?: string;
		children: Snippet<[Look]>;
	} = $props();
</script>

<div
	class="grid items-start gap-x-5 gap-y-6"
	style:grid-template-columns="repeat(auto-fill, minmax(min({min}, 100%), 1fr))"
>
	{#each looks as look (look)}
		<div class="flex min-w-0 flex-col items-start gap-3" data-look={look}>
			<p class="text-caption text-ink-muted font-mono">{look}</p>
			{@render children(look)}
		</div>
	{/each}
</div>
