<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import FileText from '@lucide/svelte/icons/file-text';
	import Mail from '@lucide/svelte/icons/mail';
	import Printer from '@lucide/svelte/icons/printer';
	import Sheet from '@lucide/svelte/icons/sheet';
	import * as Menu from '@registry/ui/menu';
</script>

<Menu.Root>
	<Menu.Trigger>Export <ChevronDown /></Menu.Trigger>
	<Menu.Content>
		<Menu.Group>
			<Menu.GroupLabel>Download</Menu.GroupLabel>
			<Menu.Item icon={FileText}>PDF</Menu.Item>
			<Menu.Item icon={Sheet}>Spreadsheet</Menu.Item>
		</Menu.Group>
		<Menu.Separator />
		<Menu.Group>
			<Menu.GroupLabel>Share</Menu.GroupLabel>
			<Menu.Item icon={Mail}>Email</Menu.Item>
			<Menu.Item icon={Printer}>Print</Menu.Item>
		</Menu.Group>
	</Menu.Content>
</Menu.Root>
