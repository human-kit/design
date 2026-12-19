<script lang="ts">
	import * as Mention from '@registry/ui/mention';
	import CalendarPlus from '@lucide/svelte/icons/calendar-plus';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import UserPlus from '@lucide/svelte/icons/user-plus';
	import Flag from '@lucide/svelte/icons/flag';
	import type { Component } from 'svelte';

	type Command = { id: string; label: string; hint: string; icon: Component };

	const commands: Command[] = [
		{ id: 'assign', label: 'assign', hint: 'Give it to someone', icon: UserPlus },
		{ id: 'due', label: 'due', hint: 'Set a due date', icon: CalendarPlus },
		{ id: 'priority', label: 'priority', hint: 'Mark how urgent it is', icon: Flag },
		{ id: 'done', label: 'done', hint: 'Close the task', icon: CircleCheck }
	];
</script>

<!--
	A command counts only at the start of a line, and its token is drawn in the neutral tone, apart
	from people and tags.
-->
<Mention.Root
	triggers={[
		{
			char: '/',
			items: commands,
			tone: 'gray',
			boundary: (charBefore) => charBefore === '\n'
		}
	]}
>
	<Mention.Textarea
		boxClass="max-w-md"
		aria-label="Task update"
		placeholder="Type / at the start of a line for a command"
		minRows={2}
	/>
	<Mention.Popup>
		<Mention.Empty />
		<Mention.List aria-label="Commands">
			{#snippet children(command)}
				<Mention.Item item={command} description={command.hint}>
					{#snippet icon()}<command.icon />{/snippet}
					/{command.label}
				</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>
