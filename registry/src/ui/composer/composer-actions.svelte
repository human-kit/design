<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { getComposerStyle } from './composer-context';
	import { composerVariants } from './composer-variants';

	let {
		class: className,
		children,
		...restProps
	}: Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string } = $props();

	const look = getComposerStyle();
	const styles = $derived(composerVariants({ size: look.size }));
</script>

<!-- The end of the bar: the buttons that act on the message, the send button last. -->
<div class={styles.end({ class: className })} {...restProps}>
	{@render children?.()}
</div>
