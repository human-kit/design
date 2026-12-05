<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as CommandPalette from '@registry/ui/command-palette';
	import { type CommandPaletteItem } from '@registry/ui/command-palette';
	import User from '@lucide/svelte/icons/user';

	let open = $state(false);
	let last = $state('');

	const first = ['Ana', 'Lucía', 'Marta', 'Sofía', 'Valentina', 'Camila', 'Laura', 'Paula'];
	const surnames = ['Gómez', 'Pérez', 'Díaz', 'Romero', 'Ruiz', 'Vega', 'Luna', 'Castro'];

	// Five thousand patient records, the same on every load: one command opens each.
	const items: CommandPaletteItem[] = Array.from({ length: 5_000 }, (_, index) => {
		const record = `HC-${String(index + 1).padStart(5, '0')}`;
		const name = `${first[index % first.length]} ${surnames[(index * 3) % surnames.length]}`;
		return {
			id: record,
			label: `Open ${name} · ${record}`,
			icon: User,
			keywords: 'patient record',
			onSelect: () => (last = record)
		};
	});
</script>

<div class="flex items-center gap-3">
	<Button.Root variant="outline" onclick={() => (open = true)}>Find a record</Button.Root>
	{#if last}<span class="text-small text-ink-muted">Opened {last}</span>{/if}
</div>

<CommandPalette.Root bind:open {items} virtualized hotkey={false} placeholder="Search a patient…" />
