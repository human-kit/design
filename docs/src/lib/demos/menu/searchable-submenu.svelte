<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Landmark from '@lucide/svelte/icons/landmark';
	import LogOut from '@lucide/svelte/icons/log-out';
	import User from '@lucide/svelte/icons/user';
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Menu from '@registry/ui/menu';

	const banks = [
		'Atlas Bank',
		'Banco Norte',
		'Cedar Credit Union',
		'Harbor Savings',
		'Meridian Trust',
		'Northwind Bank',
		'Pacific First',
		'Prosperity Bank',
		'Prudential Savings',
		'Summit Federal'
	];

	let bank = $state<(string | number)[]>(['Atlas Bank']);
</script>

<Menu.Root>
	<Menu.Trigger>{bank[0]} <ChevronDown /></Menu.Trigger>
	<Menu.Content>
		<Menu.Item icon={User}>Profile</Menu.Item>
		<Menu.SubmenuRoot>
			<Menu.SubmenuTrigger icon={Landmark}>Switch bank</Menu.SubmenuTrigger>
			<!-- The Autocomplete is inset already: `flush` keeps the panel from doubling the edge. -->
			<Menu.Content flush aria-label="Switch bank" class="w-64">
				<Autocomplete.Root>
					<Autocomplete.Input aria-label="Search banks" placeholder="Search banks…" />
					<Autocomplete.List
						aria-label="Banks"
						value={bank}
						onChange={(value) => (bank = Array.from(value))}
					>
						{#each banks as name (name)}
							<Autocomplete.Item id={name}>{name}</Autocomplete.Item>
						{/each}
						<Autocomplete.Empty>No banks match</Autocomplete.Empty>
					</Autocomplete.List>
				</Autocomplete.Root>
			</Menu.Content>
		</Menu.SubmenuRoot>
		<Menu.Separator />
		<Menu.Item icon={LogOut}>Sign out</Menu.Item>
	</Menu.Content>
</Menu.Root>
