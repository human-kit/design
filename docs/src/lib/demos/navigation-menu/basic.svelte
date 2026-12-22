<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
</script>

<NavigationMenu.Root aria-label="Clinic">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#fiv" description="In vitro fertilisation"
					>FIV</NavigationMenu.Link
				>
				<NavigationMenu.Link href="#iui" description="Intrauterine insemination">
					Insemination
				</NavigationMenu.Link>
				<NavigationMenu.Link href="#eggs" description="Keep your eggs for later">
					Egg freezing
				</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
			<NavigationMenu.Content class="w-48">
				<NavigationMenu.Link href="#team">Team</NavigationMenu.Link>
				<NavigationMenu.Link href="#laboratory">Laboratory</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>
