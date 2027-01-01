<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import type { HTMLAttributes } from 'svelte/elements';
	import { sidebarVariants } from './sidebar-variants';

	type Props = Omit<HTMLAttributes<HTMLElement>, 'class'> & {
		class?: string;
		/** The landmark's name: a page can have more than one navigation. */
		label?: string;
	};

	let { label, class: className, children, ...restProps }: Props = $props();

	const labels = useLabels();

	const styles = sidebarVariants();
</script>

<nav
	aria-label={label ?? labels.mainNavigation}
	class={styles.nav({ class: className })}
	{...restProps}
>
	{@render children?.()}
</nav>
