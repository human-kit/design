<script lang="ts">
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Toolbar from '@registry/ui/toolbar';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { nav } from '$lib/nav';

	// The pages either side of this one, in the order of the sidebar: up is the one above.
	const flat = nav.flatMap((group) => group.items);
	const index = $derived(
		flat.findIndex((item) => item.href === page.url.pathname.replace(/\/$/, ''))
	);
	const previous = $derived(index > 0 ? flat[index - 1] : undefined);
	const next = $derived(index >= 0 ? flat[index + 1] : undefined);

	const button = `${buttonVariants({ variant: 'ghost', size: 'icon-sm' })} doc-plain`;
</script>

<!-- One box for the two, as high as the header's buttons on a phone. From `sm` up it sits beside
     the title, as tall as the title's line, so it centres on the words. Below that it takes its
     own row: a long one-word title has nowhere to wrap. -->
<div class="mb-2 flex items-center justify-end sm:absolute sm:top-0 sm:right-0 sm:mb-0 sm:h-12.75">
	<Toolbar.Root variant="outline" aria-label="Pages">
		{#each [{ item: previous, label: 'Previous', Icon: ChevronUp }, { item: next, label: 'Next', Icon: ChevronDown }] as { item, label, Icon } (label)}
			{#if item}
				<Button.Root
					href={resolve(item.href as '/docs/installation')}
					variant="ghost"
					size="icon-sm"
					class="doc-plain"
					aria-label="{label}: {item.title}"
					title="{label}: {item.title}"
				>
					<Icon />
				</Button.Root>
			{:else}
				<span class="{button} pointer-events-none opacity-40" aria-hidden="true"><Icon /></span>
			{/if}
		{/each}
	</Toolbar.Root>
</div>
