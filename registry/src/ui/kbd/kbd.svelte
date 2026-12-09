<script lang="ts">
	import { kbdVariants, type KbdVariant } from './kbd-variants';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
		variant?: KbdVariant;
		/** The keys of a combination, each in its own chip: `['⌘', 'K']`. */
		keys?: string[];
		/** One key, in place of `keys`. */
		children?: Snippet;
		class?: string;
	};

	let { variant = 'outline', keys, children, class: className, ...restProps }: Props = $props();

	const styles = $derived(kbdVariants({ variant }));
</script>

{#if keys?.length}
	<kbd class={styles.group({ class: className })} {...restProps}>
		{#each keys as key, index (index)}
			<kbd class={styles.key()}>{key}</kbd>
		{/each}
	</kbd>
{:else}
	<kbd class={styles.key({ class: className })} {...restProps}>{@render children?.()}</kbd>
{/if}
