import { rx, lucide, sv, svIcon } from './_compare.mjs';
import { icon, ns } from './_hk.mjs';

export default {
	copies: 5,
	interaction: {
		type: 'click',
		target: { css: 'button' },
		result: { mutation: '[data-bench]' }
	},
	hk: {
		imports: [ns('NavList', 'nav-list'), ns('Sidebar', 'sidebar'), icon('Calendar', 'calendar'), icon('Inbox', 'inbox'), icon('Users', 'users')],
		script: `let collapsed = $state(false);`,
		markup: `<div class="flex h-96 overflow-hidden rounded-2xl shadow-sm">
	<Sidebar.Root bind:collapsed>
		{#snippet brand()}Clínica Norte {tick}{/snippet}
		<NavList.Root>
			<NavList.Group>
				<NavList.Item href="#inbox" icon={Inbox} count={4}>Inbox</NavList.Item>
				<NavList.Item href="#calendar" icon={Calendar} current>Calendar</NavList.Item>
				<NavList.Item href="#patients" icon={Users}>Patients</NavList.Item>
			</NavList.Group>
		</NavList.Root>
	</Sidebar.Root>
	<div class="bg-canvas flex-1 p-4">The page.</div>
</div>`
	},
	'shadcn-svelte': {
		imports: [sv('Sidebar', 'sidebar'), svIcon('Calendar', 'calendar'), svIcon('Inbox', 'inbox'), svIcon('Users', 'users')],
		script: `const rows = [{ label: 'Inbox', icon: Inbox }, { label: 'Calendar', icon: Calendar }, { label: 'Patients', icon: Users }];`,
		markup: `<Sidebar.Provider class="h-96 min-h-0">
	<Sidebar.Root collapsible="icon">
		<Sidebar.Header>Clínica Norte {tick}</Sidebar.Header>
		<Sidebar.Content>
			<Sidebar.Group>
				<Sidebar.Menu>
					{#each rows as row (row.label)}
						<Sidebar.MenuItem>
							<Sidebar.MenuButton>
								{#snippet child({ props })}
									<a href="#{row.label}" {...props}><row.icon /><span>{row.label}</span></a>
								{/snippet}
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					{/each}
				</Sidebar.Menu>
			</Sidebar.Group>
		</Sidebar.Content>
	</Sidebar.Root>
	<Sidebar.Inset><Sidebar.Trigger /><p class="p-4">The page.</p></Sidebar.Inset>
</Sidebar.Provider>`,
		interaction: { type: 'click', target: { role: 'button', name: 'Toggle Sidebar' }, result: { mutation: '[data-bench]' } }
	},
	'shadcn-react': {
		imports: [rx('Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger', 'sidebar'), rx('TooltipProvider', 'tooltip'), lucide('Calendar, Inbox, Users')],
		module: `const rows = [{ label: 'Inbox', icon: Inbox }, { label: 'Calendar', icon: Calendar }, { label: 'Patients', icon: Users }];`,
		markup: `<TooltipProvider>
	<SidebarProvider className="h-96 min-h-0">
		<Sidebar collapsible="icon">
			<SidebarHeader>Clínica Norte {tick}</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarMenu>
						{rows.map((row) => (
							<SidebarMenuItem key={row.label}>
								<SidebarMenuButton asChild>
									<a href={\`#\${row.label}\`}><row.icon /><span>{row.label}</span></a>
								</SidebarMenuButton>
							</SidebarMenuItem>
						))}
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
		<SidebarInset><SidebarTrigger /><p className="p-4">The page.</p></SidebarInset>
	</SidebarProvider>
</TooltipProvider>`,
		interaction: { type: 'click', target: { role: 'button', name: 'Toggle Sidebar' }, result: { mutation: '[data-bench]' } }
	},
	mui: { na: 'MUI ships no sidebar; its docs compose one from Drawer and List.' }
};
