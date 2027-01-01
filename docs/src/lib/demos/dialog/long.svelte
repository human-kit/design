<script lang="ts">
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';

	const fields = [
		'Full name',
		'Document',
		'Date of birth',
		'Phone',
		'Email',
		'Address',
		'City',
		'Insurer',
		'Plan',
		'Referred by',
		'Emergency contact',
		'Emergency phone'
	];
	const dialogs = [
		{ trigger: 'Patient record', scrollUnder: true },
		{ trigger: 'With the parts apart', scrollUnder: false }
	];
</script>

<div class="flex flex-wrap gap-2">
	{#each dialogs as { trigger, scrollUnder } (trigger)}
		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>{trigger}</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Header>
					<Dialog.Title>Patient record</Dialog.Title>
					<Dialog.Description>What the visit needs on file.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Body {scrollUnder}>
					{#each fields as label (label)}
						<Field.Root {label}>
							{#snippet children(control)}
								<Input.Root {...control} />
							{/snippet}
						</Field.Root>
					{/each}
				</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
					<Button.Root>Save record</Button.Root>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	{/each}
</div>
