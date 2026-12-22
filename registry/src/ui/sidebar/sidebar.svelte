<script lang="ts">
	import { sidebarVariants } from './sidebar-variants';
	import { useLabels } from '@registry/lib/labels';
	import PanelLeft from '@lucide/svelte/icons/panel-left';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import * as Button from '@registry/ui/button';
	import * as ScrollArea from '@registry/ui/scroll-area';
	import { setSidebarContext } from './context';

	type Props = Omit<HTMLAttributes<HTMLElement>, 'class'> & {
		class?: string;
		/** Folded to a rail of icons. */
		collapsed?: boolean;
		/** The product or the clinic, at the head. Hidden while folded. */
		brand?: Snippet;
		/** The account, at the foot. */
		footer?: Snippet;
		/** The fold button's names, read aloud. */
		collapseLabel?: string;
		expandLabel?: string;
		onCollapsedChange?: (collapsed: boolean) => void;
	};

	let {
		collapsed = $bindable(false),
		brand,
		footer,
		collapseLabel,
		expandLabel,
		onCollapsedChange,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = sidebarVariants();
	setSidebarContext({
		get collapsed() {
			return collapsed;
		}
	});
	const contentId = $props.id();

	function toggle() {
		collapsed = !collapsed;
		onCollapsedChange?.(collapsed);
	}
</script>

<aside data-collapsed={collapsed} class={styles.root({ class: className })} {...restProps}>
	<div class={styles.header()}>
		{#if brand}<div class={styles.brand()}>{@render brand()}</div>{/if}
		<Button.Root
			variant="ghost"
			size="icon-sm"
			class="ms-auto shrink-0 group-data-[collapsed=true]/sidebar:mx-auto"
			aria-label={collapsed
				? (expandLabel ?? labels.expandSidebar)
				: (collapseLabel ?? labels.collapseSidebar)}
			aria-expanded={!collapsed}
			aria-controls={contentId}
			onclick={toggle}
		>
			<PanelLeft aria-hidden="true" class="rtl:-scale-x-100" />
		</Button.Root>
	</div>
	<ScrollArea.Root
		id={contentId}
		class={styles.content()}
		contentClass={styles.contentInner()}
		fade
	>
		{@render children?.()}
	</ScrollArea.Root>
	{#if footer}<div class={styles.footer()}>{@render footer()}</div>{/if}
</aside>
