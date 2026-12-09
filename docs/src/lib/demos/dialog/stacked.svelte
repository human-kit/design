<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
</script>

<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Leave the form</Dialog.Trigger>
	<Dialog.Content size="sm">
		<Dialog.Header>
			<Dialog.Title>Save the changes?</Dialog.Title>
			<Dialog.Description>The visit has changes that are not saved yet.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer orientation="vertical">
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Keep editing</Dialog.Close>
			<Dialog.Close class={buttonVariants({ variant: 'outline', intent: 'danger' })}>
				Leave without saving
			</Dialog.Close>
			<Dialog.Close class={buttonVariants({})}>Save and leave</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
