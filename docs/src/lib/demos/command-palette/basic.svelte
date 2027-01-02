<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as CommandPalette from '@registry/ui/command-palette';
	import { type CommandPaletteItem } from '@registry/ui/command-palette';
	import * as Kbd from '@registry/ui/kbd';
	import Calendar from '@lucide/svelte/icons/calendar';
	import FileText from '@lucide/svelte/icons/file-text';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Plus from '@lucide/svelte/icons/plus';
	import Receipt from '@lucide/svelte/icons/receipt';
	import Settings from '@lucide/svelte/icons/settings';
	import Users from '@lucide/svelte/icons/users';

	let open = $state(false);
	let last = $state('');

	const items: CommandPaletteItem[] = [
		{
			id: 'new',
			label: 'New appointment',
			icon: Plus,
			group: 'Actions',
			shortcut: ['Ctrl', 'N'],
			keywords: 'visit book',
			onSelect: () => (last = 'New appointment')
		},
		{
			id: 'calendar',
			label: 'Open the calendar',
			icon: Calendar,
			group: 'Go to',
			description: 'Today and the week',
			onSelect: () => (last = 'Calendar')
		},
		{
			id: 'patients',
			label: 'Find a patient',
			icon: Users,
			group: 'Go to',
			keywords: 'search record',
			onSelect: () => (last = 'Patients')
		},
		{
			id: 'lab',
			label: 'Laboratory cultures',
			icon: FlaskConical,
			group: 'Go to',
			description: '3 to read',
			onSelect: () => (last = 'Cultures')
		},
		{
			id: 'invoice',
			label: 'Issue an invoice',
			icon: Receipt,
			group: 'Actions',
			onSelect: () => (last = 'Invoice')
		},
		{
			id: 'report',
			label: 'Write a report',
			icon: FileText,
			group: 'Actions',
			onSelect: () => (last = 'Report')
		},
		{
			id: 'settings',
			label: 'Settings',
			icon: Settings,
			group: 'Go to',
			shortcut: ['Ctrl', ','],
			onSelect: () => (last = 'Settings')
		}
	];
</script>

<div class="text-body text-ink-muted flex items-center gap-3">
	<Button.Root variant="outline" onclick={() => (open = true)}>Open the palette</Button.Root>
	<span>or press <Kbd.Root keys={['Ctrl', 'K']} /></span>
	{#if last}<span>Ran: {last}</span>{/if}
</div>
<CommandPalette.Root bind:open {items} suggested={['new', 'calendar']} />
