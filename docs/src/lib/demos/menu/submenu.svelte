<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Copy from '@lucide/svelte/icons/copy';
	import FolderInput from '@lucide/svelte/icons/folder-input';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Send from '@lucide/svelte/icons/send';
	import * as Menu from '@registry/ui/menu';
</script>

<Menu.Root>
	<Menu.Trigger>Record <ChevronDown /></Menu.Trigger>
	<Menu.Content>
		<Menu.Item icon={Pencil}>Edit</Menu.Item>
		<Menu.Item icon={Copy}>Duplicate</Menu.Item>
		<Menu.SubmenuRoot>
			<Menu.SubmenuTrigger icon={Send}>Send to</Menu.SubmenuTrigger>
			<Menu.Content>
				<Menu.Item>The patient</Menu.Item>
				<Menu.Item>The insurer</Menu.Item>
				<Menu.Item>The doctor</Menu.Item>
			</Menu.Content>
		</Menu.SubmenuRoot>
		<Menu.SubmenuRoot>
			<Menu.SubmenuTrigger icon={FolderInput}>Move to</Menu.SubmenuTrigger>
			<Menu.Content>
				<Menu.Item>Active cycles</Menu.Item>
				<Menu.Item>On hold</Menu.Item>
				<Menu.Separator />
				<Menu.Item>Archive</Menu.Item>
			</Menu.Content>
		</Menu.SubmenuRoot>
	</Menu.Content>
</Menu.Root>
