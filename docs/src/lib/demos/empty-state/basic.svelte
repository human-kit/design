<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import Plus from '@lucide/svelte/icons/plus';
</script>

<EmptyState.Root title="No transfers scheduled" class="max-w-md">
	Frozen embryo transfers for this patient will appear here once a date is set.
	{#snippet icon()}<CalendarClock />{/snippet}
	{#snippet actions()}
		<Button.Root variant="outline" icon={Plus}>Schedule a transfer</Button.Root>
		<Button.Root variant="ghost">Import from file</Button.Root>
	{/snippet}
</EmptyState.Root>
