<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import {
		getComposerRow,
		getComposerStyle,
		setComposerRow,
		type ComposerRow
	} from './composer-context';
	import { cutRow } from './composer-scroll';
	import { composerVariants } from './composer-variants';

	let {
		class: className,
		element = $bindable(null),
		'aria-label': ariaLabel,
		...restProps
	}: ComponentProps<typeof ComposerPrimitive.Toolbar> = $props();

	const labels = useLabels();
	const look = getComposerStyle();
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));

	// In a `Composer.Bar` the bar is the row the link editor takes; on its own, the toolbar is.
	const outer = getComposerRow();
	const bar = outer !== undefined && !outer.root;
	const row = $state<ComposerRow>({ editor: null, open: false });
	if (!bar) setComposerRow(row);

	$effect(() => {
		if (element) return cutRow(element);
	});
</script>

<!--
	One tab stop; the arrows, Home and End move between its buttons. Above the text for a comment,
	in the bar below it for a chat. It never wraps into a second row: past its width it scrolls.
	The link editor takes its place, outside it: its arrows are the address's own.
-->
{#snippet toolbar()}
	<ComposerPrimitive.Toolbar
		bind:element
		class={styles.toolbar({ class: className })}
		aria-label={ariaLabel ?? (restProps['aria-labelledby'] ? undefined : labels.formatting)}
		{...restProps}
	/>
{/snippet}

{#if bar}
	{@render toolbar()}
{:else}
	<div data-linking={row.open || undefined} class={styles.row({ class: 'flex shrink-0 flex-col' })}>
		{@render toolbar()}
		{@render row.editor?.()}
	</div>
{/if}
