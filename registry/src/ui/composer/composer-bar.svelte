<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { getComposerStyle, setComposerRow, type ComposerRow } from './composer-context';
	import { composerVariants } from './composer-variants';

	let {
		class: className,
		children,
		...restProps
	}: Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string } = $props();

	const look = getComposerStyle();
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));

	// The link editor of a button in this bar takes the whole row.
	const row = $state<ComposerRow>({ editor: null, open: false });
	setComposerRow(row);
</script>

<!--
	The row at the foot of a chat box: the toolbar takes the room and scrolls, `Composer.Actions`
	holds the attach and the send buttons at the end. While a link is edited, the address takes the
	row.
-->
<div
	data-composer-bar=""
	data-linking={row.open || undefined}
	class={styles.bar({ class: [styles.row(), className] })}
	{...restProps}
>
	{@render children?.()}
	{@render row.editor?.()}
</div>
