<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'variants'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['line', 'segment'], default: 'line' },
		{
			type: 'choice',
			name: 'keyboardActivation',
			options: ['automatic', 'manual'],
			default: 'automatic'
		},
		{ type: 'boolean', name: 'icon', default: false },
		{ type: 'boolean', name: 'count', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Tabs from '@registry/ui/tabs';
	import { type TabsVariant } from '@registry/ui/tabs';
	import ClipboardList from '@lucide/svelte/icons/clipboard-list';
	import FileText from '@lucide/svelte/icons/file-text';
	import Pill from '@lucide/svelte/icons/pill';
	import type { Component } from 'svelte';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	type Tab = {
		value: string;
		label: string;
		text: string;
		count: number;
		icon: Component;
		/** The icon's name and file in code. */
		name: string;
		file: string;
	};

	const tabs: Tab[] = [
		{
			value: 'summary',
			label: 'Summary',
			text: 'Last visit on 12 March, next one in two weeks.',
			count: 0,
			icon: ClipboardList,
			name: 'ClipboardList',
			file: 'clipboard-list'
		},
		{
			value: 'treatments',
			label: 'Treatments',
			text: 'Three treatments, one of them in progress.',
			count: 3,
			icon: Pill,
			name: 'Pill',
			file: 'pill'
		},
		{
			value: 'documents',
			label: 'Documents',
			text: 'Twelve documents, all of them signed.',
			count: 12,
			icon: FileText,
			name: 'FileText',
			file: 'file-text'
		}
	];

	// `disabled` turns off the last tab alone: on the root it would turn off all of them.
	const isOff = (values: Values, index: number) =>
		Boolean(values.disabled) && index === tabs.length - 1;

	function code(values: Values) {
		const imports = values.icon
			? tabs
					.map((tab) => `\n\timport ${tab.name} from '@lucide/svelte/icons/${tab.file}';`)
					.join('')
			: '';
		const list = tabs
			.map((tab, index) => {
				const icon = values.icon ? ` icon={${tab.name}}` : '';
				const count = values.count && tab.count ? ` count={${tab.count}}` : '';
				const off = isOff(values, index) ? ' disabled' : '';
				return `\t\t<Tabs.Tab value="${tab.value}"${icon}${count}${off}>${tab.label}</Tabs.Tab>`;
			})
			.join('\n');
		const panels = tabs
			.map((tab) => `\t<Tabs.Panel value="${tab.value}">${tab.text}</Tabs.Panel>`)
			.join('\n');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Tabs from '$lib/components/ui/tabs';${imports}
</${'script'}>

<Tabs.Root value="summary"${props(values, controls, ['icon', 'count', 'disabled'])}>
	<Tabs.List aria-label="Patient record">
${list}
	</Tabs.List>
${panels}
</Tabs.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Tabs.Root
			value="summary"
			variant={values.variant as TabsVariant}
			keyboardActivation={values.keyboardActivation as 'automatic' | 'manual'}
			class="w-full max-w-md"
		>
			<Tabs.List aria-label="Patient record">
				{#each tabs as tab, index (tab.value)}
					<Tabs.Tab
						value={tab.value}
						icon={values.icon ? tab.icon : undefined}
						count={values.count ? tab.count : undefined}
						disabled={isOff(values, index)}
					>
						{tab.label}
					</Tabs.Tab>
				{/each}
			</Tabs.List>
			{#each tabs as tab (tab.value)}
				<Tabs.Panel value={tab.value}>
					<p class="text-body text-ink-muted">{tab.text}</p>
				</Tabs.Panel>
			{/each}
		</Tabs.Root>
	{/snippet}
</Playground>
