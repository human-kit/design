<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Printer from '@lucide/svelte/icons/printer';
	import Trash from '@lucide/svelte/icons/trash-2';
	import * as Menu from '@registry/ui/menu';
</script>

<Menu.Root>
	<Menu.Trigger variant="ghost" size="icon" aria-label="Appointment actions">
		<Ellipsis />
	</Menu.Trigger>
	<Menu.Content>
		<Menu.Item icon={Pencil} shortcut="E">Edit</Menu.Item>
		<Menu.Item icon={Copy} shortcut="Ctrl D">Duplicate</Menu.Item>
		<Menu.Item icon={Printer} disabled>Print</Menu.Item>
		<Menu.Separator />
		<Menu.Item icon={Trash} intent="danger">Delete</Menu.Item>
	</Menu.Content>
</Menu.Root>
