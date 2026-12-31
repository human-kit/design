<script lang="ts">
	import * as Menubar from '@registry/ui/menubar';
</script>

<Menubar.Root aria-label="Medical record">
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
			<Menubar.Item>Send a message</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu value="help">
		<Menubar.Trigger>Help</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>Keyboard shortcuts</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>
