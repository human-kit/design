<script lang="ts">
	import {
		emptyStateVariants,
		type EmptyStateVariant,
		type EmptyStateSize
	} from './empty-state-variants';
	import Inbox from '@lucide/svelte/icons/inbox';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'class'> & {
		class?: string;
		variant?: EmptyStateVariant;
		size?: EmptyStateSize;
		title?: string;
		/** The line on why it is empty, or what will appear here. */
		children?: Snippet;
		/**
		 * The buttons that fill it: the main one `outline`, a second one `ghost`. No primary: an
		 * empty state invites, it does not shout over the page around it.
		 */
		actions?: Snippet;
		/** Your own mark in place of the tray. */
		icon?: Snippet;
	};

	let {
		variant = 'ghost',
		size = 'default',
		title,
		children,
		actions,
		icon,
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(emptyStateVariants({ variant, size }));
</script>

<div class={styles.root({ class: className })} {...restProps}>
	<span class={styles.icon()} aria-hidden="true">
		{#if icon}{@render icon()}{:else}<Inbox />{/if}
	</span>
	{#if title}<p class={styles.title()}>{title}</p>{/if}
	{#if children}<div class={styles.description()}>{@render children()}</div>{/if}
	{#if actions}<div class={styles.actions()}>{@render actions()}</div>{/if}
</div>
