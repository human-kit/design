<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';

	let supplier = $state('');
</script>

<Field.Root label="Supplier" description="The legal name, as on the invoice." required class="w-64">
	{#snippet children(control)}
		<Input.Root {...control} bind:value={supplier} placeholder="Andes Lab S.A.S." />
	{/snippet}
</Field.Root>
