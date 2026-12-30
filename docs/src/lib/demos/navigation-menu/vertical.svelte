<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
</script>

<NavigationMenu.Root aria-label="Patient portal" orientation="vertical" variant="outline">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>My treatment</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#plan">Plan and dates</NavigationMenu.Link>
				<NavigationMenu.Link href="#studies">Studies</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Payments</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#invoices">Invoices</NavigationMenu.Link>
				<NavigationMenu.Link href="#cover">Health insurance</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#help">Help</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>
