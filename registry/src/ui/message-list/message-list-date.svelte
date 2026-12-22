<script lang="ts">
	import { messageListVariants } from './message-list-variants';
	import type { HTMLAttributes } from 'svelte/elements';

	// The day, between two rules. Put it before the item, in the same snippet: it stays with its
	// message while the list is virtualized.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = messageListVariants();
</script>

<div class={styles.date({ class: className })} data-message-list-date="" {...restProps}>
	{@render children?.()}
</div>
