<script lang="ts">
	import * as Drawer from '@registry/ui/drawer';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import { buttonVariants } from '@registry/ui/button';

	let open = $state(false);
</script>

<Drawer.Root side="bottom" bind:open>
	<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>New supplier</Drawer.Trigger>
	<Drawer.Content side="bottom" size="sm">
		<Drawer.Bar>
			{#snippet start()}<Drawer.Action close>Cancel</Drawer.Action>{/snippet}
			<Drawer.Title>New supplier</Drawer.Title>
			{#snippet end()}
				<Drawer.Action tone="confirm" type="submit" form="new-supplier">Save</Drawer.Action>
			{/snippet}
		</Drawer.Bar>
		<Drawer.Body>
			<Drawer.Description>It shows up in purchase orders right away.</Drawer.Description>
			<form
				id="new-supplier"
				class="touch:gap-4 flex flex-col gap-3"
				onsubmit={(event) => {
					event.preventDefault();
					open = false;
				}}
			>
				<Field.Root label="Legal name" required>
					{#snippet children(control)}
						<Input.Root {...control} placeholder="Andes Lab S.A.S." />
					{/snippet}
				</Field.Root>
				<Field.Root label="Email" description="Where purchase orders are sent.">
					{#snippet children(control)}<Input.Root {...control} type="email" />{/snippet}
				</Field.Root>
			</form>
		</Drawer.Body>
	</Drawer.Content>
</Drawer.Root>
