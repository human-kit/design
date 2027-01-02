<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { sheetBarVariants } from '@registry/lib/sheet-bar';
	import { registerDrawerBar } from './drawer-bar-context';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'class'> & {
		class?: string;
		/** The action at the start: the way out, as `Cancel`. */
		start?: Snippet;
		/** The action at the end: the one the sheet is for, as `Save` or `Done`. */
		end?: Snippet;
		/** The title, in the middle: a `Drawer.Title`. */
		children?: Snippet;
	};

	let { class: className, start, end, children, ...restProps }: Props = $props();

	registerDrawerBar();
	const styles = sheetBarVariants();
</script>

<!-- Three columns, the outer two of one width, so the title stands in the middle of the panel
     whatever the length of the words beside it. -->
<div class={styles.root({ class: className })} data-drawer-bar data-overlay-header {...restProps}>
	<div class={styles.start()}>{@render start?.()}</div>
	<div class={styles.title()}>{@render children?.()}</div>
	<div class={styles.end()}>{@render end?.()}</div>
</div>
