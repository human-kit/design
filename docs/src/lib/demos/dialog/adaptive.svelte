<script lang="ts">
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';

	let open = $state(false);
	let name = $state('');
</script>

<div class="flex flex-wrap gap-2">
	<!-- On a phone a sheet from the bottom; under a mouse, centred. -->
	<Dialog.Root bind:open>
		<Dialog.Trigger class={buttonVariants({})}>New patient</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>New patient</Dialog.Title>
				<Dialog.Description>It shows up on the waiting list right away.</Dialog.Description>
			</Dialog.Header>
			<Dialog.Body>
				<Field.Root label="Full name">
					{#snippet children(control)}
						<Input.Root {...control} bind:value={name} placeholder="Lucía Fernández" />
					{/snippet}
				</Field.Root>
			</Dialog.Body>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
				<Button.Root onclick={() => (open = false)}>Save patient</Button.Root>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>

	<!-- Centred on every screen. -->
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Always centred</Dialog.Trigger>
		<Dialog.Content presentation="dialog">
			<Dialog.Header>
				<Dialog.Title>Centred on every screen</Dialog.Title>
				<Dialog.Description
					>A sheet is what a phone expects; keep this for a reason.</Dialog.Description
				>
			</Dialog.Header>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({})}>Done</Dialog.Close>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</div>
