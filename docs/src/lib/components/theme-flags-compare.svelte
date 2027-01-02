<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Input from '@registry/ui/input';
	import * as ToggleGroup from '@registry/ui/toggle-group';

	/**
	 * The same parts under each flag, side by side: each column sets the flags on itself, which is
	 * also how a subtree takes a flag of its own. The panel stands for a menu, drawn in place over a
	 * striped ground, so the glass has something to frost.
	 */
	const columns = [
		{ label: 'Default', flags: {} },
		{ label: 'Pill', flags: { 'data-shape': 'pill' } },
		{ label: 'Squircle', flags: { 'data-corners': 'squircle' } },
		{ label: 'Glass', flags: { 'data-material': 'glass' } },
		{
			label: 'All three',
			flags: { 'data-shape': 'pill', 'data-corners': 'squircle', 'data-material': 'glass' }
		}
	];
	const off = { 'data-shape': 'default', 'data-corners': 'default', 'data-material': 'default' };
	const rows = ['Edit visit', 'Duplicate', 'Print summary'];
</script>

<div class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3" data-flags-compare>
	{#each columns as column (column.label)}
		<div class="flex flex-col gap-3" {...off} {...column.flags}>
			<span class="text-small text-ink-muted">{column.label}</span>
			<div class="flex flex-wrap gap-2">
				<Button.Root size="sm">Save</Button.Root>
				<Button.Root size="sm" variant="outline">Cancel</Button.Root>
			</div>
			<Input.Root size="sm" aria-label="Patient ({column.label})" placeholder="Lucía Fernández" />
			<ToggleGroup.Root
				variant="segment"
				size="sm"
				selectionMode="single"
				disallowEmptySelection
				defaultValue={['day']}
				aria-label="View ({column.label})"
			>
				<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
				<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
			</ToggleGroup.Root>
			<div
				class="rounded-[var(--panel-radius,0.75rem)] bg-[repeating-linear-gradient(135deg,var(--color-primary)_0_10px,var(--color-tone-amber-solid)_10px_20px)] p-3"
			>
				<div
					class="glass bg-overlay text-body text-ink flex flex-col rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] shadow-lg"
				>
					{#each rows as row, index (row)}
						<div
							class="corner-control flex h-[var(--row-height,1.5rem)] items-center rounded-[var(--row-radius,0.5rem)] px-[var(--row-px,0.375rem)] {index ===
							0
								? 'bg-hover'
								: ''}"
						>
							{row}
						</div>
					{/each}
				</div>
			</div>
		</div>
	{/each}
</div>
