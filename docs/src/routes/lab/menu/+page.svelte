<!--
	A fixture for the end-to-end tests, not a page of the docs: the checkable rows of a menu, with
	their state printed beside the trigger so a test can read it, and a long tooltip for the cap
	of a floating panel.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import * as Menu from '@registry/ui/menu';
	import * as Tooltip from '@registry/ui/tooltip';
	import Building2 from '@lucide/svelte/icons/building-2';
	import Hash from '@lucide/svelte/icons/hash';
	import Plus from '@lucide/svelte/icons/plus';
	import Shield from '@lucide/svelte/icons/shield-check';
	import SquarePlus from '@lucide/svelte/icons/square-plus';
	import Users from '@lucide/svelte/icons/users';

	let sort = $state('available');
	let photos = $state(true);
	let notes = $state(false);
	let reset = $state(0);
	let language = $state('es');
	let workspace = $state('acme');
	let tipAnchor = $state<HTMLButtonElement | null>(null);
	// The tests wait for it: a click before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-wrap gap-4 p-8" data-hydrated={hydrated || undefined}>
	<Menu.Root>
		<Menu.Trigger>Sort</Menu.Trigger>
		<Menu.Content aria-label="Sort">
			<Menu.RadioGroup bind:value={sort}>
				<Menu.GroupLabel>Sort by</Menu.GroupLabel>
				<Menu.RadioItem value="available">Available first</Menu.RadioItem>
				<Menu.RadioItem value="age-asc">Age: youngest first</Menu.RadioItem>
				<Menu.RadioItem value="age-desc">Age: oldest first</Menu.RadioItem>
			</Menu.RadioGroup>
		</Menu.Content>
	</Menu.Root>

	<Menu.Root>
		<Menu.Trigger>View</Menu.Trigger>
		<Menu.Content aria-label="View">
			<Menu.Group>
				<Menu.GroupLabel>Show</Menu.GroupLabel>
				<Menu.CheckboxItem bind:checked={photos} shortcut="Ctrl 1">Photos</Menu.CheckboxItem>
				<Menu.CheckboxItem bind:checked={notes} shortcut="Ctrl 2">Notes</Menu.CheckboxItem>
			</Menu.Group>
			<Menu.Separator />
			<Menu.Item onAction={() => reset++} shortcut="Ctrl 0">Reset the view</Menu.Item>
		</Menu.Content>
	</Menu.Root>

	<Menu.Root>
		<Menu.Trigger>Language</Menu.Trigger>
		<Menu.Content aria-label="Language">
			<Menu.RadioGroup bind:value={language} closeOnSelect={false}>
				<Menu.RadioItem value="es">Español</Menu.RadioItem>
				<Menu.RadioItem value="en">English</Menu.RadioItem>
			</Menu.RadioGroup>
		</Menu.Content>
	</Menu.Root>

	<Menu.Root>
		<Menu.Trigger>Actions</Menu.Trigger>
		<Menu.Content aria-label="Actions">
			<Menu.Item>Edit</Menu.Item>
			<Menu.Item>Duplicate</Menu.Item>
		</Menu.Content>
	</Menu.Root>

	<!-- HILO's workspace switcher: a one-row choice with an icon, then plain rows past separators. -->
	<Menu.Root>
		<Menu.Trigger>Workspace</Menu.Trigger>
		<Menu.Content aria-label="Workspace">
			<Menu.RadioGroup bind:value={workspace}>
				<Menu.GroupLabel>Workspaces</Menu.GroupLabel>
				<Menu.RadioItem value="acme" icon={Building2} shortcut="Ctrl 1">Acme</Menu.RadioItem>
			</Menu.RadioGroup>
			<Menu.Item icon={SquarePlus}>Create workspace</Menu.Item>
			<Menu.Separator />
			<Menu.Item icon={Users}>Invite people to Acme</Menu.Item>
			<Menu.Separator />
			<Menu.Group>
				<Menu.GroupLabel>Channels</Menu.GroupLabel>
				<Menu.Item icon={Plus}>Create a channel</Menu.Item>
				<Menu.Item icon={Hash}>Browse channels</Menu.Item>
			</Menu.Group>
			<Menu.Separator />
			<Menu.Item icon={Shield}>Administration</Menu.Item>
		</Menu.Content>
	</Menu.Root>

	<Button.Root variant="outline" bind:element={tipAnchor}>Long tip</Button.Root>
	<Tooltip.Root
		anchor={tipAnchor}
		text="A tooltip whose text is far longer than its cap of 256px, so it has to wrap onto more lines"
	/>

	<output data-testid="state">
		sort={sort} photos={photos} notes={notes} reset={reset} language={language}
	</output>
</main>
