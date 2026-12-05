<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';

	let lot = $state('');
	let expiry = $state('');
</script>

<!-- The labels share one column: the form sets its width once. -->
<div class="flex w-96 flex-col gap-4 [--field-label-width:6rem]">
	<Field.Root label="Lot" description="As printed on the vial." required orientation="horizontal">
		{#snippet children(control)}
			<Input.Root {...control} bind:value={lot} />
		{/snippet}
	</Field.Root>
	<Field.Root label="Expiry date" orientation="horizontal">
		{#snippet children(control)}
			<Input.Root {...control} placeholder="MM/YYYY" bind:value={expiry} />
		{/snippet}
	</Field.Root>
</div>
