<script lang="ts" generics="T extends object = object">
	import { treeVariants, type TreeVariant } from './tree-variants';
	import { Tree as TreePrimitive, collapseMotion } from '@human-kit/ui/tree';
	import type { TreeRootProps } from '@human-kit/ui/tree';

	type Props = TreeRootProps<T> & { variant?: TreeVariant };

	let {
		variant = 'outline',
		selectionMode = 'single',
		// One row: a press moves the choice, as in a file list. Several: each press adds or takes
		// away a row, so a plain click never wipes the rest.
		selectionBehavior = selectionMode === 'multiple' ? 'toggle' : 'replace',
		// Several rows draw a checkbox on each row, and a branch's box is read as "all of these":
		// checking it checks its rows, and it shows checked or mixed from them. Without this a
		// branch stayed empty over a checked row. `none` keeps each row on its own.
		selectionPropagation = selectionMode === 'multiple' ? 'descendants' : 'none',
		// Rows that open slide down and fade in, the accordion's motion and on its clock. With
		// reduced motion they are there at once: the transition is JavaScript's, so no CSS rule
		// stops it.
		itemTransition = (node) =>
			collapseMotion(node, {
				duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200
			}),
		selectedKeys = $bindable(),
		expandedKeys = $bindable(),
		class: className,
		...restProps
	}: Props = $props();
</script>

<TreePrimitive.Root
	bind:selectedKeys
	bind:expandedKeys
	{selectionMode}
	{selectionBehavior}
	{selectionPropagation}
	{itemTransition}
	class={treeVariants({ variant, class: className })}
	{...restProps}
/>
