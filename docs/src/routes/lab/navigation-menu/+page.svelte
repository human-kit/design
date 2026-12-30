<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
	import { onMount } from 'svelte';

	const bars = ['ghost', 'outline'] as const;
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="flex flex-col gap-64 p-4" data-hydrated={hydrated || undefined}>
	{#each bars as variant (variant)}
		<div data-testid={variant}>
			<NavigationMenu.Root aria-label="Clinic {variant}" {variant}>
				<NavigationMenu.List>
					<NavigationMenu.Item value="treatments">
						<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
						<NavigationMenu.Content>
							<NavigationMenu.Link href="#fiv" description="In vitro fertilisation" active>
								FIV
							</NavigationMenu.Link>
							<NavigationMenu.Link href="#iui" description="Intrauterine insemination">
								Insemination
							</NavigationMenu.Link>
							<NavigationMenu.Link href="#eggs" description="Keep your eggs for later">
								Egg freezing
							</NavigationMenu.Link>
						</NavigationMenu.Content>
					</NavigationMenu.Item>
					<NavigationMenu.Item value="clinic">
						<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
						<NavigationMenu.Content class="w-48">
							<NavigationMenu.Link href="#team">Team</NavigationMenu.Link>
							<NavigationMenu.Link href="#lab">Laboratory</NavigationMenu.Link>
						</NavigationMenu.Content>
					</NavigationMenu.Item>
					<NavigationMenu.Item>
						<NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link>
					</NavigationMenu.Item>
				</NavigationMenu.List>
			</NavigationMenu.Root>
		</div>
	{/each}
	<div data-testid="vertical">
		<NavigationMenu.Root aria-label="Side" orientation="vertical">
			<NavigationMenu.List>
				<NavigationMenu.Item value="patients">
					<NavigationMenu.Trigger class="justify-between">Patients</NavigationMenu.Trigger>
					<NavigationMenu.Content class="w-44">
						<NavigationMenu.Link href="#all">All patients</NavigationMenu.Link>
						<NavigationMenu.Link href="#new">New patient</NavigationMenu.Link>
					</NavigationMenu.Content>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<NavigationMenu.Link href="#calendar" active>Calendar</NavigationMenu.Link>
				</NavigationMenu.Item>
			</NavigationMenu.List>
		</NavigationMenu.Root>
	</div>
</main>
