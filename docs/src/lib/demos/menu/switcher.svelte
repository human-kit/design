<script lang="ts">
	import Building2 from '@lucide/svelte/icons/building-2';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import Hash from '@lucide/svelte/icons/hash';
	import Plus from '@lucide/svelte/icons/plus';
	import SquarePlus from '@lucide/svelte/icons/square-plus';
	import Users from '@lucide/svelte/icons/users';
	import * as Menu from '@registry/ui/menu';

	let workspace = $state('acme');
</script>

<Menu.Root>
	<Menu.Trigger variant="ghost"><Building2 /> Acme <ChevronsUpDown /></Menu.Trigger>
	<Menu.Content>
		<Menu.RadioGroup bind:value={workspace}>
			<Menu.GroupLabel>Workspaces</Menu.GroupLabel>
			<Menu.RadioItem value="acme" icon={Building2} shortcut="Ctrl 1">Acme</Menu.RadioItem>
		</Menu.RadioGroup>
		<Menu.Item icon={SquarePlus}>Create workspace</Menu.Item>
		<Menu.Separator />
		<Menu.Item icon={Users}>Invite people to Acme</Menu.Item>
		<Menu.Separator />
		<Menu.Item icon={Plus}>Create a channel</Menu.Item>
		<Menu.Item icon={Hash}>Browse channels</Menu.Item>
	</Menu.Content>
</Menu.Root>
