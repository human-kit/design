<script lang="ts" generics="T">
	import { messageListVariants } from './message-list-variants';
	import { swipeTimes } from './motion';
	import { Scrollbar } from '@registry/ui/scroll-area';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { MessageListViewportProps } from '@human-kit/ui/message-list';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';

	type Props = Omit<MessageListViewportProps<T>, 'class'> & {
		class?: string;
		/** The messages blur away into an edge they go on past. */
		fade?: boolean;
		/** The surface the list stands on, which the edges wash into. */
		wash?: ScrollEdge.ScrollEdgeWash;
	};

	let {
		fade = true,
		wash = 'surface',
		class: className,
		contentClass,
		element = $bindable(),
		...restProps
	}: Props = $props();

	const styles = messageListVariants();
	// Not `element`: a prop that nothing binds loses its value when the parent's spread changes.
	let node = $state.raw<HTMLDivElement | null>(null);

	// The edges stand over the scroller, which counts from its end: the area says what is past them.
	let above = $state(false);
	let below = $state(false);
	function watchEdges(marker: HTMLElement) {
		const area = marker.parentElement!;
		const read = () => {
			above = area.hasAttribute('data-overflow-y-start');
			below = area.hasAttribute('data-overflow-y-end');
		};
		const changed = new MutationObserver(read);
		changed.observe(area, {
			attributeFilter: ['data-overflow-y-start', 'data-overflow-y-end']
		});
		read();
		return () => changed.disconnect();
	}
</script>

<ScrollAreaPrimitive.Root viewport={node} visibility="scroll" class={styles.area()}>
	<MessageListPrimitive.Viewport
		bind:element={() => node, (next) => (element = node = next ?? null)}
		class={styles.viewport({ class: [fade && styles.edged(), className] })}
		contentClass={styles.content({ class: contentClass })}
		{...restProps}
		{@attach swipeTimes}
	/>
	{#if fade}
		<span hidden {@attach watchEdges}></span>
		<ScrollEdge.Root side="top" more={above} {wash} blur={14} class={styles.edgeTop()} />
		<ScrollEdge.Root side="bottom" more={below} {wash} blur={14} class={styles.edgeBottom()} />
	{/if}
	<!-- A finger has no use for a bar at rest: it shows while the list scrolls, as on a phone. -->
	<Scrollbar class={styles.bar()} />
</ScrollAreaPrimitive.Root>
