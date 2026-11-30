<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import type { Component } from 'svelte';

	type Link = {
		label: string;
		href: string;
		icon: Component;
		iconName: string;
		count?: number;
		current?: boolean;
	};

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	// Folding is the one state the list itself answers to: the names go, the icons stay and a
	// tooltip gives the name back. The sidebar owns the prop, thus the code names it there.
	const controls: Control[] = [{ type: 'boolean', name: 'collapsed', default: false }];
</script>

<script lang="ts">
	import * as NavList from '@registry/ui/nav-list';
	import * as Sidebar from '@registry/ui/sidebar';
	import Calendar from '@lucide/svelte/icons/calendar';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Inbox from '@lucide/svelte/icons/inbox';
	import Microscope from '@lucide/svelte/icons/microscope';
	import Users from '@lucide/svelte/icons/users';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	const main: Link[] = [
		{ label: 'Inbox', href: '/inbox', icon: Inbox, iconName: 'Inbox', count: 4 },
		{ label: 'Calendar', href: '/calendar', icon: Calendar, iconName: 'Calendar', current: true },
		{ label: 'Patients', href: '/patients', icon: Users, iconName: 'Users' }
	];
	const lab: Link[] = [
		{
			label: 'Cultures',
			href: '/cultures',
			icon: FlaskConical,
			iconName: 'FlaskConical',
			count: 12
		},
		{ label: 'Embryology', href: '/embryology', icon: Microscope, iconName: 'Microscope' }
	];

	function code(values: Values) {
		const item = (link: Link) =>
			`<NavList.Item href="${link.href}" icon={${link.iconName}}${
				link.count !== undefined ? ` count={${link.count}}` : ''
			}${link.current ? ' current' : ''}>${link.label}</NavList.Item>`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as NavList from '$lib/components/ui/nav-list';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import Calendar from '@lucide/svelte/icons/calendar';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Inbox from '@lucide/svelte/icons/inbox';
	import Microscope from '@lucide/svelte/icons/microscope';
	import Users from '@lucide/svelte/icons/users';
</${'script'}>

<Sidebar.Root${values.collapsed ? ' collapsed' : ''}>
	<NavList.Root>
		<NavList.Group>
			${main.map(item).join('\n\t\t\t')}
		</NavList.Group>
		<NavList.Group heading="Laboratory">
			${lab.map(item).join('\n\t\t\t')}
		</NavList.Group>
	</NavList.Root>
</Sidebar.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- A slice of an app, as the Sidebar page draws it: the list is read where it lives. -->
		<div class="flex h-80 w-full max-w-md overflow-hidden rounded-xl shadow-sm">
			<Sidebar.Root
				bind:collapsed={
					() => values.collapsed as boolean, (folded) => (values.collapsed = folded ?? false)
				}
			>
				{#snippet brand()}Clínica Norte{/snippet}
				<NavList.Root>
					<NavList.Group>
						{#each main as link (link.href)}
							{@render row(link)}
						{/each}
					</NavList.Group>
					<NavList.Group heading="Laboratory">
						{#each lab as link (link.href)}
							{@render row(link)}
						{/each}
					</NavList.Group>
				</NavList.Root>
			</Sidebar.Root>
			<div class="bg-canvas text-body text-ink-muted min-w-0 flex-1 truncate p-4">Calendar</div>
		</div>
	{/snippet}
</Playground>

<!-- The links point at `#`, so a click in the preview does not leave the page. -->
{#snippet row(link: Link)}
	<NavList.Item
		href="#{link.href.slice(1)}"
		icon={link.icon}
		count={link.count}
		current={link.current}>{link.label}</NavList.Item
	>
{/snippet}
