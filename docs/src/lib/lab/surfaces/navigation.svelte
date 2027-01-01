<script lang="ts">
	import * as Link from '@registry/ui/link';
	import * as Menubar from '@registry/ui/menubar';
	import * as NavigationMenu from '@registry/ui/navigation-menu';
	import * as Stepper from '@registry/ui/stepper';
	import * as Tabs from '@registry/ui/tabs';
	import BreadcrumbsDemo from '$lib/demos/breadcrumbs/basic.svelte';
	import BreadcrumbsFolded from '$lib/demos/breadcrumbs/folded.svelte';
	import NavListDemo from '$lib/demos/nav-list/basic.svelte';
	import PaginationDemo from '$lib/demos/pagination/basic.svelte';
	import PaginationSummary from '$lib/demos/pagination/summary.svelte';
	import SidebarDemo from '$lib/demos/sidebar/basic.svelte';
	import Looks from './looks.svelte';
	import Piece from './piece.svelte';
	import State from './state.svelte';
	import { showFocus } from './show-focus';

	const steps = [{ label: 'Stimulation' }, { label: 'Retrieval' }, { label: 'Transfer' }];
	const bars = ['ghost', 'outline', 'filled'] as const;
</script>

<Piece id="tabs" title="Tabs">
	<Looks looks={['line', 'segment'] as const} min="18rem">
		{#snippet children(variant)}
			<State label="one chosen, one disabled">
				<Tabs.Root {variant} value="summary" class="w-full">
					<Tabs.List aria-label="Record, {variant}">
						<Tabs.Tab value="summary">Summary</Tabs.Tab>
						<Tabs.Tab value="treatments">Treatments</Tabs.Tab>
						<Tabs.Tab value="documents" disabled>Documents</Tabs.Tab>
					</Tabs.List>
					<Tabs.Panel value="summary">
						<p class="text-ink-muted">Last visit on 12 March, next one in two weeks.</p>
					</Tabs.Panel>
					<Tabs.Panel value="treatments">
						<p class="text-ink-muted">One frozen transfer planned.</p>
					</Tabs.Panel>
				</Tabs.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="breadcrumbs" title="Breadcrumbs">
	<BreadcrumbsDemo />
	<BreadcrumbsFolded />
</Piece>

<Piece id="pagination" title="Pagination">
	<PaginationDemo />
	<PaginationSummary />
</Piece>

<Piece id="stepper" title="Stepper">
	<Looks looks={['outline', 'filled'] as const} min="20rem">
		{#snippet children(variant)}
			<State label="the second step">
				<Stepper.Root {variant} {steps} current={1} aria-label="Cycle, {variant}" class="w-full" />
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="nav-list" title="Nav list">
	<NavListDemo />
</Piece>

<Piece id="sidebar" title="Sidebar">
	<div class="max-w-full overflow-x-auto">
		<SidebarDemo />
	</div>
</Piece>

<Piece id="navigation-menu" title="Navigation menu">
	<Looks looks={bars} min="18rem">
		{#snippet children(variant)}
			<NavigationMenu.Root {variant} aria-label="Clinic, {variant}">
				<NavigationMenu.List>
					<NavigationMenu.Item>
						<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
						<NavigationMenu.Content>
							<NavigationMenu.Link href="#navigation-menu" description="In vitro fertilisation">
								FIV
							</NavigationMenu.Link>
							<NavigationMenu.Link href="#navigation-menu">Egg freezing</NavigationMenu.Link>
						</NavigationMenu.Content>
					</NavigationMenu.Item>
					<NavigationMenu.Item>
						<NavigationMenu.Link href="#navigation-menu" active>Fees</NavigationMenu.Link>
					</NavigationMenu.Item>
				</NavigationMenu.List>
			</NavigationMenu.Root>
		{/snippet}
	</Looks>
</Piece>

<Piece id="menubar" title="Menubar">
	<Looks looks={bars}>
		{#snippet children(variant)}
			<Menubar.Root {variant} aria-label="Record, {variant}">
				<Menubar.Menu value="record">
					<Menubar.Trigger>Record</Menubar.Trigger>
					<Menubar.Content>
						<Menubar.Item shortcut="Ctrl N">New note</Menubar.Item>
						<Menubar.Item shortcut="Ctrl P">Print</Menubar.Item>
					</Menubar.Content>
				</Menubar.Menu>
				<Menubar.Menu value="patient">
					<Menubar.Trigger>Patient</Menubar.Trigger>
					<Menubar.Content>
						<Menubar.Item>Open the chart</Menubar.Item>
					</Menubar.Content>
				</Menubar.Menu>
			</Menubar.Root>
		{/snippet}
	</Looks>
</Piece>

<Piece id="link" title="Link">
	<Looks looks={['default', 'muted'] as const}>
		{#snippet children(variant)}
			<State label="rest and external">
				<Link.Root {variant} href="#link">Read the consent form</Link.Root>
				<Link.Root {variant} href="#link" external>SAMeR</Link.Root>
			</State>
			<State label="focused">
				<div class="contents" {@attach showFocus}>
					<Link.Root {variant} href="#link">Read the consent form</Link.Root>
				</div>
			</State>
			<State label="current and disabled">
				<Link.Root {variant} href="#link" current>Agenda</Link.Root>
				<Link.Root {variant} href="#link" disabled>Billing</Link.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>
