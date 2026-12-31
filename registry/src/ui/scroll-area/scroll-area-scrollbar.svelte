<script lang="ts">
	import { scrollAreaVariants } from './scroll-area-variants';
	import { thumbMotion } from './motion';
	import { ScrollArea as ScrollAreaPrimitive } from '@human-kit/ui/scroll-area';
	import type { ComponentProps } from 'svelte';

	// The kit's bar with its thumb, for any `ScrollArea` root of the primitive: the one here, or
	// one that follows another component's scroller, as a message list's.
	type Props = Omit<ComponentProps<typeof ScrollAreaPrimitive.Scrollbar>, 'children' | 'class'> & {
		class?: string;
	};

	let { class: className, ...restProps }: Props = $props();

	const styles = scrollAreaVariants();
</script>

<ScrollAreaPrimitive.Scrollbar
	class={styles.scrollbar({ class: className })}
	{...restProps}
	{@attach thumbMotion}
>
	<ScrollAreaPrimitive.Thumb class={styles.thumb()} />
</ScrollAreaPrimitive.Scrollbar>
