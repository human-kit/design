<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { getComposerStyle } from './composer-context';
	import { composerVariants } from './composer-variants';

	let {
		class: className,
		...restProps
	}: Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string } = $props();

	const look = getComposerStyle();
	const styles = $derived(composerVariants({ size: look.size }));
</script>

<!-- A rule between two groups of the toolbar: the marks, the blocks, the history. -->
<div
	role="separator"
	aria-orientation="vertical"
	class={styles.separator({ class: className })}
	{...restProps}
></div>
