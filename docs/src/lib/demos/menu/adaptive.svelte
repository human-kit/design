<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Send from '@lucide/svelte/icons/send';
	import Trash from '@lucide/svelte/icons/trash-2';
	import * as Menu from '@registry/ui/menu';
</script>

<div class="flex flex-wrap gap-2">
	<!-- On a phone an action sheet; under a mouse, a popover. -->
	<Menu.Root>
		<Menu.Trigger>Appointment</Menu.Trigger>
		<Menu.Content>
			<Menu.Group>
				<Menu.GroupLabel>Tuesday 10:30, Lucía Fernández</Menu.GroupLabel>
				<Menu.Item icon={Pencil}>Reschedule</Menu.Item>
				<Menu.Item icon={Copy}>Duplicate</Menu.Item>
			</Menu.Group>
			<Menu.SubmenuRoot>
				<Menu.SubmenuTrigger icon={Send}>Send to</Menu.SubmenuTrigger>
				<Menu.Content>
					<Menu.Item>Sede Palermo</Menu.Item>
					<Menu.Item>Sede Rosario</Menu.Item>
					<Menu.Item>Sede Córdoba</Menu.Item>
				</Menu.Content>
			</Menu.SubmenuRoot>
			<Menu.Separator />
			<Menu.Item icon={Trash} intent="danger">Cancel appointment</Menu.Item>
		</Menu.Content>
	</Menu.Root>

	<!-- A popover on every screen. -->
	<Menu.Root>
		<Menu.Trigger>Always a popover</Menu.Trigger>
		<Menu.Content presentation="popover">
			<Menu.Item icon={Pencil}>Reschedule</Menu.Item>
			<Menu.Item icon={Copy}>Duplicate</Menu.Item>
		</Menu.Content>
	</Menu.Root>
</div>
