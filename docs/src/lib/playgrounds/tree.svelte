<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** A row of the sample tree, with the rows under it. */
	type Branch = { id: string; title: string; children?: Branch[] };

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['none', 'single', 'multiple'],
			default: 'single'
		}
	];
</script>

<script lang="ts">
	import * as Tree from '@registry/ui/tree';
	import { type TreeVariant } from '@registry/ui/tree';
	import FileText from '@lucide/svelte/icons/file-text';
	import Folder from '@lucide/svelte/icons/folder';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const nodes: Branch[] = [
		{
			id: 'labs',
			title: 'Lab results',
			children: [
				{ id: 'blood', title: 'Blood panel, March' },
				{ id: 'hormones', title: 'Hormone levels' }
			]
		},
		{
			id: 'scans',
			title: 'Scans',
			children: [{ id: 'ultrasound', title: 'Ultrasound, week 8' }]
		},
		{ id: 'consent', title: 'Consent form' }
	];

	function code(values: Values) {
		const write = (node: Branch, depth: number): string => {
			const tabs = '\t'.repeat(depth);
			const icon = node.children ? 'folder' : 'file';
			const open = `${tabs}<Tree.Item id="${node.id}" title="${node.title}" icon={${icon}}`;
			if (!node.children) return `${open} />`;
			const inner = node.children.map((child) => write(child, depth + 1)).join('\n');
			return `${open}>\n${inner}\n${tabs}</Tree.Item>`;
		};
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Tree from '$lib/components/ui/tree';
	import FileText from '@lucide/svelte/icons/file-text';
	import Folder from '@lucide/svelte/icons/folder';
</${'script'}>

{#snippet folder()}<Folder />{/snippet}
{#snippet file()}<FileText />{/snippet}

<Tree.Root aria-label="Patient files"${props(values, controls)} defaultExpandedKeys={['labs']}>
${nodes.map((node) => write(node, 1)).join('\n')}
</Tree.Root>`;
	}
</script>

{#snippet folder()}<Folder />{/snippet}
{#snippet file()}<FileText />{/snippet}

{#snippet item(node: Branch)}
	{@const icon = node.children ? folder : file}
	{#if node.children}
		<Tree.Item id={node.id} title={node.title} {icon}>
			{#each node.children as child (child.id)}
				{@render item(child)}
			{/each}
		</Tree.Item>
	{:else}
		<Tree.Item id={node.id} title={node.title} {icon} />
	{/if}
{/snippet}

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- The tree takes its press behaviour and its propagation from the mode once, as defaults,
			thus they are passed here, as the tree would pick them: a change of mode then needs no
			remount, and a branch's box follows its rows as in the copied code. -->
		<Tree.Root
			aria-label="Patient files"
			class="w-64"
			defaultExpandedKeys={['labs']}
			variant={values.variant as TreeVariant}
			selectionMode={values.selectionMode as 'none' | 'single' | 'multiple'}
			selectionBehavior={values.selectionMode === 'multiple' ? 'toggle' : 'replace'}
			selectionPropagation={values.selectionMode === 'multiple' ? 'descendants' : 'none'}
		>
			{#each nodes as node (node.id)}
				{@render item(node)}
			{/each}
		</Tree.Root>
	{/snippet}
</Playground>
