<script lang="ts" generics="T">
	import { Popover } from '@human-kit/ui/popover';
	import type { OverflowRowProps } from '@human-kit/ui/overflow-row';
	import { popoverPanel } from '@registry/ui/popover/popover-panel';
	import { cn } from '@registry/lib/utils';

	type Props = {
		/** The hidden items, the first of them at `start` in the whole list. */
		items: T[];
		start: number;
		getKey: OverflowRowProps<T>['getKey'];
		item: OverflowRowProps<T>['children'];
		/** Their names, joined: what the chip is called after the count. */
		names: string;
		moreLabel: string;
		class: string;
	};

	let { items, start, getKey, item, names, moreLabel, class: className }: Props = $props();

	const count = $derived(items.length);
</script>

<!-- A popover and no tooltip: a finger has no hover, and a tap has to show something. -->
<Popover.Root>
	<Popover.Trigger class={className} aria-label="{count} {moreLabel}: {names}">
		+{count}
	</Popover.Trigger>
	<Popover.Content
		offset={4}
		placement="bottom-end"
		aria-label="{count} {moreLabel}"
		class={cn(popoverPanel, 'w-max max-w-64 flex-row flex-wrap gap-1 p-2')}
	>
		{#each items as entry, index (getKey(entry, start + index))}
			{@render item({ item: entry, index: start + index })}
		{/each}
	</Popover.Content>
</Popover.Root>
