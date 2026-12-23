<script lang="ts">
	import { messageListVariants } from './message-list-variants';
	import type { HTMLAttributes } from 'svelte/elements';

	// What floats over the foot of the list, a composer: the messages run under it, and the last
	// one still rests clear of it.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = messageListVariants();

	// The list makes room as tall as this stands, a line more in a composer too.
	function measure(node: HTMLElement) {
		const root = node.parentElement!;
		const sizes = new ResizeObserver(() =>
			root.style.setProperty('--message-list-footer', `${node.offsetHeight}px`)
		);
		sizes.observe(node);
		return () => sizes.disconnect();
	}
</script>

<div
	class={styles.footer({ class: className })}
	data-message-list-footer=""
	{@attach measure}
	{...restProps}
>
	{@render children?.()}
</div>
