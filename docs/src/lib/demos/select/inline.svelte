<script lang="ts">
	import * as Select from '@registry/ui/select';

	const orders = [
		{ id: 'newest', label: 'Newest first' },
		{ id: 'oldest', label: 'Oldest first' },
		{ id: 'name', label: 'Name' }
	];
	let order = $state<string | number | null>('newest');
</script>

<!-- The value alone at the end of a line, named by the words before it. -->
<div class="text-body flex w-full max-w-72 items-center justify-between gap-3">
	<span id="select-inline-label" class="text-ink">Sort patients</span>
	<Select.Root bind:value={order} items={orders} aria-labelledby="select-inline-label">
		<Select.Trigger look="inline" />
		<Select.Content placement="bottom-end" class="w-44">
			{#each orders as option (option.id)}
				<Select.Item id={option.id}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</div>
