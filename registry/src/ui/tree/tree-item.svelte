<script lang="ts">
	import { treeItemVariants } from './tree-item-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Tree as TreePrimitive, getTreeContext } from '@human-kit/ui/tree';
	import type { TreeItemProps } from '@human-kit/ui/tree';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Check from '@lucide/svelte/icons/check';
	import Minus from '@lucide/svelte/icons/minus';
	import type { Snippet } from 'svelte';
	import { checkboxVariants } from '@registry/ui/checkbox';

	type Props = Omit<TreeItemProps, 'children'> & {
		/** The row's text. */
		title: string;
		/** A small icon before the text: a folder, a file. */
		icon?: Snippet;
		/** The rows under this one. Giving them is what makes the row open and close. */
		children?: Snippet;
	};

	let { title, icon, children, class: className, ...restProps }: Props = $props();

	const labels = useLabels();

	const tree = getTreeContext();
	// Several rows at once get a box each, which also says when only part of a branch is chosen.
	const withCheckbox = $derived(tree?.selectionMode === 'multiple');

	const styles = treeItemVariants();
	const box = checkboxVariants();
</script>

<TreePrimitive.Item {title} class={styles.row({ class: className })} {...restProps}>
	{#if children}
		<TreePrimitive.Trigger class={styles.trigger()} aria-label={labels.openBranch(title)}>
			<ChevronRight class={styles.chevron()} aria-hidden="true" />
		</TreePrimitive.Trigger>
	{:else}
		<!-- Plain markup goes in ItemContent: on the server, while hydrating and on open branches the
		     item also renders in a hidden pass that registers the nodes, which must not hold a copy. -->
		<TreePrimitive.ItemContent>
			<span class={styles.spacer()} aria-hidden="true"></span>
		</TreePrimitive.ItemContent>
	{/if}
	{#if withCheckbox}
		<TreePrimitive.Checkbox class={box.root({ class: styles.checkbox() })}>
			<TreePrimitive.CheckboxIndicator>
				<Check class={box.check()} />
				<Minus class={box.dash()} />
			</TreePrimitive.CheckboxIndicator>
		</TreePrimitive.Checkbox>
	{/if}
	{#if icon}
		<TreePrimitive.ItemContent>
			<span class={styles.icon()} aria-hidden="true">{@render icon()}</span>
		</TreePrimitive.ItemContent>
	{/if}
	<TreePrimitive.Label class={styles.label()}>{title}</TreePrimitive.Label>
	{#if children}
		<TreePrimitive.Children>{@render children()}</TreePrimitive.Children>
	{/if}
</TreePrimitive.Item>
