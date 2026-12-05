<script lang="ts">
	import * as Tooltip from '@registry/ui/tooltip';

	type Props = {
		count: number;
		/** The names of the hidden items, joined: the tooltip's text. */
		hidden: string;
		moreLabel: string;
		class: string;
	};

	let { count, hidden, moreLabel, class: className }: Props = $props();

	// Each chip keeps its own anchor: before the first measure the row holds a copy per count.
	let chip = $state<HTMLButtonElement | null>(null);
</script>

<button type="button" bind:this={chip} class={className} aria-label="{count} {moreLabel}: {hidden}">
	+{count}
</button>
<Tooltip.Root anchor={chip} text={hidden} />
