<script lang="ts">
	import * as Menubar from '@registry/ui/menubar';
	import NotePen from '@lucide/svelte/icons/square-pen';
	import Share from '@lucide/svelte/icons/share';
	import Mail from '@lucide/svelte/icons/mail';
	import LinkIcon from '@lucide/svelte/icons/link';
	import Trash from '@lucide/svelte/icons/trash-2';
</script>

<Menubar.Root aria-label="Report">
	<Menubar.Menu value="record">
		<Menubar.Trigger>Record</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item icon={NotePen} shortcut="Ctrl N">New note</Menubar.Item>
			<Menubar.SubmenuRoot>
				<Menubar.SubmenuTrigger icon={Share}>Share</Menubar.SubmenuTrigger>
				<Menubar.Content>
					<Menubar.Item icon={Mail}>By email</Menubar.Item>
					<Menubar.Item icon={LinkIcon}>Copy the link</Menubar.Item>
				</Menubar.Content>
			</Menubar.SubmenuRoot>
			<Menubar.Separator />
			<Menubar.Item icon={Trash} intent="danger">Delete</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu value="edit">
		<Menubar.Trigger>Edit</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item shortcut="Ctrl Z">Undo</Menubar.Item>
			<Menubar.Item shortcut="Ctrl Y">Redo</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>
