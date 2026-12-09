<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';
</script>

<Drawer.Root side="right">
	<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Review the order</Drawer.Trigger>
	<Drawer.Content side="right" size="sm">
		<Drawer.Header>
			<Drawer.Title>Lab order 4521</Drawer.Title>
			<Drawer.Description>Three tests for Laura Gómez, ordered today.</Drawer.Description>
		</Drawer.Header>
		<Drawer.Body>
			<p class="text-body text-ink-muted">
				A narrow panel has no room for a row of buttons. Stacked, each one is as wide as the panel.
			</p>
		</Drawer.Body>
		<Drawer.Footer orientation="vertical">
			<Drawer.Close class={buttonVariants({ variant: 'outline' })}>Send back</Drawer.Close>
			<Drawer.Close class={buttonVariants({})}>Approve</Drawer.Close>
		</Drawer.Footer>
	</Drawer.Content>
</Drawer.Root>
