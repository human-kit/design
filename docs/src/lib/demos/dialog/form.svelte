<script lang="ts">
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';

	let open = $state(false);
	let name = $state('');
	let email = $state('');
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger class={buttonVariants({})}>New supplier</Dialog.Trigger>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>New supplier</Dialog.Title>
			<Dialog.Description>It shows up in purchase orders right away.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Body>
			<Field.Root label="Legal name" required>
				{#snippet children(control)}
					<Input.Root {...control} bind:value={name} placeholder="Andes Lab S.A.S." />
				{/snippet}
			</Field.Root>
			<Field.Root label="Email" description="Where purchase orders are sent.">
				{#snippet children(control)}
					<Input.Root {...control} bind:value={email} type="email" />
				{/snippet}
			</Field.Root>
		</Dialog.Body>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Button.Root onclick={() => (open = false)}>Save supplier</Button.Root>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
