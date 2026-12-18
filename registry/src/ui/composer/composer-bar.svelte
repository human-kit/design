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
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));
</script>

<!--
	The row at the foot of a chat box: the toolbar takes the room and scrolls, `Composer.Actions`
	holds the attach and the send buttons at the end.
-->
<div data-composer-bar="" class={styles.bar({ class: className })} {...restProps}>
	{@render children?.()}
</div>
