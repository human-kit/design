<script lang="ts" generics="T">
	import { messageListVariants } from './message-list-variants';
	import { swipeTimes } from './motion';
	import { Scrollbar } from '@registry/ui/scroll-area';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { MessageListViewportProps } from '@human-kit/ui/message-list';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';

	type Props = Omit<MessageListViewportProps<T>, 'class'> & {
		class?: string;
		/** Thins the messages out at an edge they go on past. */
		fade?: boolean;
	};

	let {
		fade = false,
		class: className,
		contentClass,
		element = $bindable(),
		...restProps
	}: Props = $props();

	const styles = $derived(messageListVariants({ fade }));
	// Not `element`: a prop that nothing binds loses its value when the parent's spread changes.
	let node = $state.raw<HTMLDivElement | null>(null);
</script>

<ScrollAreaPrimitive.Root viewport={node} visibility="auto" class={styles.area()}>
	<MessageListPrimitive.Viewport
		bind:element={() => node, (next) => (element = node = next ?? null)}
		class={styles.viewport({ class: className })}
		contentClass={styles.content({ class: contentClass })}
		{...restProps}
		{@attach swipeTimes}
	/>
	<!-- A finger has no use for a bar at rest: it shows while the list scrolls, as on a phone. -->
	<Scrollbar
		class="touch:opacity-0 touch:delay-500 touch:data-scrolling:opacity-100 touch:data-scrolling:delay-0"
	/>
</ScrollAreaPrimitive.Root>
