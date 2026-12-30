<script lang="ts">
	import * as Menubar from '@registry/ui/menubar';

	let photos = $state(true);
	let summaries = $state(false);
	let order = $state('date');
</script>

<Menubar.Root aria-label="Notes">
	<Menubar.Menu value="view">
		<Menubar.Trigger>View</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.CheckboxItem bind:checked={photos}>Photos</Menubar.CheckboxItem>
			<Menubar.CheckboxItem bind:checked={summaries}>Summaries</Menubar.CheckboxItem>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu value="sort">
		<Menubar.Trigger>Sort</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.RadioGroup bind:value={order}>
				<Menubar.RadioItem value="date">By date</Menubar.RadioItem>
				<Menubar.RadioItem value="patient">By patient</Menubar.RadioItem>
				<Menubar.RadioItem value="doctor">By doctor</Menubar.RadioItem>
			</Menubar.RadioGroup>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>
