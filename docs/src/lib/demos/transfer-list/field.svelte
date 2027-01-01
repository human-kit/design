<script lang="ts">
	import * as Dialog from '@registry/ui/dialog';
	import * as Field from '@registry/ui/field';
	import * as TransferList from '@registry/ui/transfer-list';
	import { buttonVariants } from '@registry/ui/button';
	import { inputVariants } from '@registry/ui/input';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';

	const doctors = [
		{ id: 'ruiz', label: 'Ana Ruiz' },
		{ id: 'mora', label: 'Carlos Mora' },
		{ id: 'paz', label: 'Lucía Paz' },
		{ id: 'vega', label: 'Martín Vega' },
		{ id: 'soto', label: 'Paula Soto' },
		{ id: 'luna', label: 'Diego Luna' }
	];

	let chosen = $state(['ruiz', 'paz']);
</script>

<Field.Root label="Doctors on call" class="w-64">
	{#snippet children({ id, 'aria-labelledby': labelledby })}
		<Dialog.Root>
			<!-- Named by the label and then by what it holds, as a select is. -->
			<Dialog.Trigger
				{id}
				aria-labelledby="{labelledby} {id}-value"
				class={inputVariants({ class: 'flex cursor-pointer items-center justify-between gap-1.5' })}
			>
				<span id="{id}-value" class="truncate">
					{chosen.length ? `${chosen.length} selected` : 'Nobody yet'}
				</span>
				<ChevronsUpDown aria-hidden="true" class="text-ink-subtle size-3.5 shrink-0" />
			</Dialog.Trigger>
			<Dialog.Content size="lg">
				<Dialog.Header>
					<Dialog.Title>Doctors on call</Dialog.Title>
				</Dialog.Header>
				<Dialog.Body>
					<!-- Six names need no search. On a phone the lists are shorter, so both are seen. -->
					<TransferList.Root
						class="max-sm:[&_[role=listbox]]:h-36"
						searchable={false}
						aria-label="Doctors on call"
						items={doctors}
						bind:value={chosen}
						sourceLabel="Off call"
						targetLabel="On call"
					/>
				</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants()}>Done</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	{/snippet}
</Field.Root>
