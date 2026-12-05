<script lang="ts">
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import List from '@lucide/svelte/icons/list';
	import * as Tabs from '@registry/ui/tabs';
</script>

<Tabs.Root variant="segment" value="list" class="w-full max-w-md">
	<Tabs.List aria-label="View">
		<Tabs.Tab value="list" icon={List}>List</Tabs.Tab>
		<Tabs.Tab value="calendar" icon={CalendarDays}>Calendar</Tabs.Tab>
	</Tabs.List>
	<Tabs.Panel value="list">
		<p class="text-body text-ink-muted">Today's appointments, one per row.</p>
	</Tabs.Panel>
	<Tabs.Panel value="calendar">
		<p class="text-body text-ink-muted">The week, with the appointments on each day.</p>
	</Tabs.Panel>
</Tabs.Root>
