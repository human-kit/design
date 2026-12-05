<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Popover from '@registry/ui/popover';

	let open = $state(false);
	let dose = $state('150');
</script>

<Popover.Root bind:open>
	<Popover.Trigger>Adjust dose</Popover.Trigger>
	<Popover.Content>
		<Popover.Header>
			<Popover.Title>Daily dose</Popover.Title>
			<Popover.Description>From tomorrow on, for the rest of the cycle.</Popover.Description>
		</Popover.Header>
		<Field.Root label="Units">
			{#snippet children(control)}
				<Input.Root {...control} bind:value={dose} inputmode="numeric" />
			{/snippet}
		</Field.Root>
		<div class="flex justify-end gap-2">
			<Button.Root variant="ghost" onclick={() => (open = false)}>Cancel</Button.Root>
			<Button.Root onclick={() => (open = false)}>Save</Button.Root>
		</div>
	</Popover.Content>
</Popover.Root>
