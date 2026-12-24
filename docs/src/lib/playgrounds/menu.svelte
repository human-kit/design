<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { buttonVariantNames } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: buttonVariantNames,
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'placement',
			options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'],
			default: 'bottom-start'
		},
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'popover', 'sheet'],
			default: 'auto'
		},
		{ type: 'boolean', name: 'closeOnSelect', default: true }
	];
</script>

<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Printer from '@lucide/svelte/icons/printer';
	import Trash from '@lucide/svelte/icons/trash-2';
	import type { ButtonVariant } from '@registry/ui/button';
	import * as Menu from '@registry/ui/menu';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';
	import type { Component } from 'svelte';

	type Row = { label: string; icon: Component; iconName: string; shortcut?: string };

	const rows: Row[] = [
		{ label: 'Edit', icon: Pencil, iconName: 'Pencil', shortcut: 'E' },
		{ label: 'Duplicate', icon: Copy, iconName: 'Copy', shortcut: 'Ctrl D' },
		{ label: 'Print', icon: Printer, iconName: 'Printer', shortcut: 'Ctrl P' }
	];

	function code(values: Values) {
		const item = (label: string, iconName: string, extra = '') =>
			`<Menu.Item icon={${iconName}}${extra}>${label}</Menu.Item>`;
		const items = rows
			.map((row) =>
				item(row.label, row.iconName, row.shortcut ? ` shortcut="${row.shortcut}"` : '')
			)
			.join('\n\t\t');
		// Each prop goes on the part that takes it.
		const root = props(values, controls, ['variant', 'placement', 'presentation']);
		const trigger = props(values, controls, ['placement', 'closeOnSelect', 'presentation']);
		const content = props(values, controls, ['variant', 'closeOnSelect']);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Menu from '$lib/components/ui/menu';
	import Copy from '@lucide/svelte/icons/copy';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Printer from '@lucide/svelte/icons/printer';
	import Trash from '@lucide/svelte/icons/trash-2';
</${'script'}>

<Menu.Root${root}>
	<Menu.Trigger${trigger}>Actions</Menu.Trigger>
	<Menu.Content${content}>
		${items}
		<Menu.Separator />
		${item('Delete', 'Trash', ' intent="danger"')}
	</Menu.Content>
</Menu.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Menu.Root closeOnSelect={values.closeOnSelect as boolean}>
			<Menu.Trigger variant={values.variant as ButtonVariant}>Actions</Menu.Trigger>
			<Menu.Content
				placement={values.placement as 'bottom-start'}
				presentation={values.presentation as 'auto' | 'popover' | 'sheet'}
			>
				{#each rows as row (row.label)}
					<Menu.Item icon={row.icon} shortcut={row.shortcut}>{row.label}</Menu.Item>
				{/each}
				<Menu.Separator />
				<Menu.Item icon={Trash} intent="danger">Delete</Menu.Item>
			</Menu.Content>
		</Menu.Root>
	{/snippet}
</Playground>
