<script lang="ts">
	import { onMount } from 'svelte';
	import * as NavigationMenu from '@registry/ui/navigation-menu';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Navigation Menu</h1>
	</header>
	<p class="text-small text-ink-muted">Open a panel, then move to the next one.</p>
	<NavigationMenu.Root aria-label="Clinic" variant="outline">
		<NavigationMenu.List>
			<NavigationMenu.Item>
				<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
				<NavigationMenu.Content>
					<NavigationMenu.Link href="#fiv" description="In vitro fertilisation"
						>FIV</NavigationMenu.Link
					>
					<NavigationMenu.Link href="#iui" description="Intrauterine insemination"
						>Insemination</NavigationMenu.Link
					>
					<NavigationMenu.Link href="#eggs" description="Keep your eggs for later"
						>Egg freezing</NavigationMenu.Link
					>
				</NavigationMenu.Content>
			</NavigationMenu.Item>
			<NavigationMenu.Item>
				<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
				<NavigationMenu.Content class="w-48">
					<NavigationMenu.Link href="#team">Team</NavigationMenu.Link>
					<NavigationMenu.Link href="#laboratory">Laboratory</NavigationMenu.Link>
				</NavigationMenu.Content>
			</NavigationMenu.Item>
			<NavigationMenu.Item
				><NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link></NavigationMenu.Item
			>
		</NavigationMenu.List>
	</NavigationMenu.Root>
</main>
