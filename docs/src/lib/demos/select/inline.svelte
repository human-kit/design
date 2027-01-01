<script lang="ts">
	import * as Select from '@registry/ui/select';

	const orders = [
		{ id: 'newest', label: 'Newest' },
		{ id: 'oldest', label: 'Oldest' },
		{ id: 'name', label: 'Name' }
	];
	let order = $state<string | number | null>('newest');

	const variants = ['filled', 'outline', 'ghost'] as const;
</script>

{#snippet options()}
	<Select.Content placement="bottom-end" class="w-44">
		{#each orders as option (option.id)}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/each}
	</Select.Content>
{/snippet}

<div class="text-body flex w-full max-w-80 flex-col gap-6">
	<!-- The value alone at the end of a line, named by the words before it. -->
	<div class="flex items-center justify-between gap-3">
		<span id="select-inline-label" class="text-ink">Sort patients</span>
		<Select.Root bind:value={order} items={orders} aria-labelledby="select-inline-label">
			<Select.Trigger look="inline" />
			{@render options()}
		</Select.Root>
	</div>

	<!-- The same variant, inside a sentence and as a button. -->
	<div class="flex flex-col gap-3">
		{#each variants as variant (variant)}
			<div class="flex items-center justify-between gap-3">
				<div class="text-ink">
					Sorted by
					<Select.Root
						class="inline-block"
						value="newest"
						items={orders}
						aria-label="Order, inline {variant}"
					>
						<Select.Trigger look="inline" {variant} />
						{@render options()}
					</Select.Root>
				</div>
				<Select.Root value="newest" items={orders} aria-label="Order, button {variant}">
					<Select.Trigger look="button" {variant} />
					{@render options()}
				</Select.Root>
			</div>
		{/each}
	</div>
</div>
