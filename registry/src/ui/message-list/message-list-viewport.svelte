<script lang="ts" generics="T">
	import { createFreshTracker } from './fresh';
	import Fresh from './message-list-fresh.svelte';
	import { messageListVariants } from './message-list-variants';
	import { Scrollbar } from '@registry/ui/scroll-area';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { MessageKey, MessageListViewportProps } from '@human-kit/ui/message-list';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';

	type Props = Omit<MessageListViewportProps<T>, 'class'> & {
		class?: string;
		/** Thins the messages out at an edge they go on past. */
		fade?: boolean;
	};

	let {
		items,
		getItemKey,
		children: message,
		fade = false,
		class: className,
		contentClass,
		element = $bindable(),
		...restProps
	}: Props = $props();

	const styles = $derived(messageListVariants({ fade }));
	const keyOf = (item: T): MessageKey =>
		getItemKey ? getItemKey(item) : (item as { id: MessageKey }).id;

	const tracker = createFreshTracker();
	// A derived, so it has run before any row asks about its message.
	const tracked = $derived.by(() => {
		tracker.update(items.map(keyOf));
		return tracker;
	});

	// Not `element`: a prop that nothing binds loses its value when the parent's spread changes.
	let node = $state.raw<HTMLDivElement | null>(null);
</script>

<ScrollAreaPrimitive.Root viewport={node} visibility="auto" class={styles.area()}>
	<MessageListPrimitive.Viewport
		bind:element={() => node, (next) => (element = node = next ?? null)}
		{items}
		{getItemKey}
		class={styles.viewport({ class: className })}
		contentClass={styles.content({ class: contentClass })}
		{...restProps}
	>
		{#snippet children(item: T, index: number)}
			<Fresh fresh={tracked.take(keyOf(item))}>{@render message(item, index)}</Fresh>
		{/snippet}
	</MessageListPrimitive.Viewport>
	<Scrollbar />
</ScrollAreaPrimitive.Root>
