<script lang="ts">
	import * as Scheduler from '@registry/ui/scheduler';
	import * as Button from '@registry/ui/button';
	import { events as initial } from './data';

	let events = $state.raw(initial);
</script>

{#snippet detail({ event, close }: { event: Scheduler.SchedulerEvent; close: () => void })}
	<div class="flex justify-end gap-2">
		<Button.Root
			variant="ghost"
			class="text-danger-ink"
			onclick={() => {
				events = events.filter((other) => other.id !== event.id);
				close();
			}}>Delete</Button.Root
		>
		<Button.Root variant="outline" onclick={close}>Close</Button.Root>
	</div>
{/snippet}

<Scheduler.Root
	bind:events
	view="agenda"
	date="2026-03-09"
	timeZone="America/Argentina/Buenos_Aires"
	{detail}
	class="w-full min-w-0"
>
	<Scheduler.Agenda class="max-h-80" />
</Scheduler.Root>
