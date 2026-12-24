<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Popover from '@registry/ui/popover';
</script>

<div class="flex flex-wrap gap-2">
	<!-- On a phone a sheet from the bottom; under a mouse, a popover. -->
	<Popover.Root>
		<Popover.Trigger>Coverage</Popover.Trigger>
		<Popover.Content>
			<Popover.Header>
				<Popover.Title>OSDE 310</Popover.Title>
				<Popover.Description>Valid until 31/03/2027. The copay is waived.</Popover.Description>
			</Popover.Header>
			<Button.Root variant="outline">See the plan</Button.Root>
		</Popover.Content>
	</Popover.Root>

	<!-- A popover on every screen. -->
	<Popover.Root>
		<Popover.Trigger>Always a popover</Popover.Trigger>
		<Popover.Content presentation="popover">
			<Popover.Header>
				<Popover.Title>Swiss Medical SMG20</Popover.Title>
				<Popover.Description>Valid until 30/06/2027.</Popover.Description>
			</Popover.Header>
		</Popover.Content>
	</Popover.Root>
</div>
