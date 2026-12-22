<script lang="ts">
	import { onMount } from 'svelte';
	import * as Menubar from '@registry/ui/menubar';

	let photos = $state(true);
	let notes = $state(false);
	let order = $state('date');

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Menubar</h1>
	</header>
	<p class="text-small text-ink-muted">Open a menu, then move along the row to the others.</p>
	<Menubar.Root variant="outline" aria-label="Medical record">
		<Menubar.Menu value="record">
			<Menubar.Trigger>Record</Menubar.Trigger>
			<Menubar.Content>
				<Menubar.Item shortcut="Ctrl N">New note</Menubar.Item>
				<Menubar.Item shortcut="Ctrl P">Print</Menubar.Item>
				<Menubar.SubmenuRoot>
					<Menubar.SubmenuTrigger>Share</Menubar.SubmenuTrigger>
					<Menubar.Content>
						<Menubar.Item>By email</Menubar.Item>
						<Menubar.Item>Copy the link</Menubar.Item>
					</Menubar.Content>
				</Menubar.SubmenuRoot>
				<Menubar.Separator />
				<Menubar.Item intent="danger">Delete</Menubar.Item>
			</Menubar.Content>
		</Menubar.Menu>
		<Menubar.Menu value="view">
			<Menubar.Trigger>View</Menubar.Trigger>
			<Menubar.Content>
				<Menubar.CheckboxItem bind:checked={photos}>Photos</Menubar.CheckboxItem>
				<Menubar.CheckboxItem bind:checked={notes}>Notes</Menubar.CheckboxItem>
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
</main>
