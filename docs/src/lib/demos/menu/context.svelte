<script lang="ts">
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import Pencil from '@lucide/svelte/icons/pencil';
	import X from '@lucide/svelte/icons/x';
	import * as Menu from '@registry/ui/menu';
</script>

<Menu.Root>
	<Menu.ContextTrigger
		class="border-line text-body text-ink-muted focus-visible:shadow-focus flex h-24 w-72 flex-col justify-center rounded-xl border border-dashed px-4 outline-hidden"
	>
		<span class="text-ink font-medium">10:30 · Laura Gómez</span>
		<span>Right click, or press and hold, for the actions.</span>
	</Menu.ContextTrigger>
	<Menu.Content>
		<Menu.Item icon={Pencil}>Edit</Menu.Item>
		<Menu.Item icon={CalendarClock}>Reschedule</Menu.Item>
		<Menu.Separator />
		<Menu.Item icon={X} intent="danger">Cancel the appointment</Menu.Item>
	</Menu.Content>
</Menu.Root>
