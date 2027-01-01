<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import * as ScrollArea from '@registry/ui/scroll-area';
	import CalendarIcon from '@lucide/svelte/icons/calendar-days';
	import InboxIcon from '@lucide/svelte/icons/inbox';
	import FilterIcon from '@lucide/svelte/icons/list-filter';
	import WriteIcon from '@lucide/svelte/icons/pencil-line';
	import SettingsIcon from '@lucide/svelte/icons/settings-2';
	import PeopleIcon from '@lucide/svelte/icons/users';

	/** A picture drawn in place of a file: a sky, a sun and two hills. */
	const picture = (sky: string, sun: string, hill: string) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice"><rect width="320" height="120" fill="${sky}"/><circle cx="232" cy="40" r="20" fill="${sun}"/><path d="M0 84Q72 38 152 82T320 66V120H0Z" fill="${hill}"/><path d="M0 108Q112 70 208 104T320 98V120H0Z" fill="#1f3d35"/></svg>`
		)}`;

	const messages = [
		{
			name: 'Martina Giménez',
			time: '9:41',
			subject: 'Thursday’s visit',
			preview: 'I can be in Palermo from ten.',
			unread: true
		},
		{
			name: 'Joaquín Ferreyra',
			time: '9:12',
			subject: 'Photos of the new room',
			preview: 'The light is much better now.',
			unread: true,
			photo: picture('#f6b26b', '#fff2cc', '#3d7a5f')
		},
		{
			name: 'Lucía Benítez',
			time: '8:50',
			subject: 'Lab results',
			preview: 'They came in this morning.'
		},
		{
			name: 'Tomás Acosta',
			time: '8:03',
			subject: 'Invoice 0042',
			preview: 'Paid by transfer, $ 148.500.'
		},
		{
			name: 'Valentina Sosa',
			time: 'Mon',
			subject: 'Trip to Córdoba',
			preview: 'Tickets are booked for the 14th.',
			photo: picture('#6fa8dc', '#ffffff', '#38761d')
		},
		{
			name: 'Santiago Molina',
			time: 'Mon',
			subject: 'Reschedule',
			preview: 'Could we move it to Friday?',
			unread: true
		},
		{
			name: 'Camila Herrera',
			time: 'Sun',
			subject: 'Notes from the call',
			preview: 'I wrote them up and shared them.'
		},
		{
			name: 'Mateo Ríos',
			time: 'Sun',
			subject: 'Rosario branch',
			preview: 'The keys are at the front desk.',
			photo: picture('#b4a7d6', '#ffe599', '#741b47')
		},
		{
			name: 'Julieta Paz',
			time: 'Sat',
			subject: 'Supplies',
			preview: 'The order arrives on Wednesday.'
		},
		{
			name: 'Nicolás Vega',
			time: 'Fri',
			subject: 'Door code',
			preview: 'It changes at the end of the month.'
		},
		{
			name: 'Agustina Luna',
			time: 'Fri',
			subject: 'Friday’s shift',
			preview: 'I can cover the afternoon.'
		},
		{
			name: 'Franco Medina',
			time: 'Thu',
			subject: 'Parking',
			preview: 'Use the lot on Calle Thames.'
		}
	];

	const tabs = [
		{ id: 'inbox', label: 'Inbox', icon: InboxIcon },
		{ id: 'agenda', label: 'Agenda', icon: CalendarIcon },
		{ id: 'people', label: 'People', icon: PeopleIcon },
		{ id: 'settings', label: 'Settings', icon: SettingsIcon }
	];
	let tab = $state('inbox');
</script>

<div class="bg-canvas w-full max-w-[22.5rem] overflow-hidden rounded-[2rem] shadow-md">
	<ScrollArea.Root label="Inbox" class="h-[36rem]">
		{#snippet header()}
			<div class="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
				<Button.Root variant="outline" size="icon-lg" class="rounded-full" aria-label="Filter">
					<FilterIcon />
				</Button.Root>
				<p class="text-emphasis touch:text-heading text-ink font-semibold">Inbox</p>
				<Button.Root variant="outline" size="icon-lg" class="rounded-full" aria-label="New message">
					<WriteIcon />
				</Button.Root>
			</div>
		{/snippet}

		{#snippet footer()}
			<div class="flex justify-center px-4 pt-3 pb-4">
				<!-- The buttons give way on the narrowest phones, where four do not fit whole. -->
				<nav aria-label="Sections" class="bg-surface flex min-w-0 gap-1 rounded-full p-1 shadow-lg">
					{#each tabs as item (item.id)}
						<Button.Root
							variant="ghost"
							size="icon-lg"
							class="touch:w-15 w-13 min-w-0 shrink rounded-full {tab === item.id
								? 'bg-hover text-ink'
								: ''}"
							aria-label={item.label}
							aria-current={tab === item.id ? 'page' : undefined}
							onclick={() => (tab = item.id)}
						>
							<item.icon />
						</Button.Root>
					{/each}
				</nav>
			</div>
		{/snippet}

		<ul>
			{#each messages as message (message.name)}
				<li class="flex gap-3 px-4 py-3">
					<Avatar.Root name={message.name} size="lg" decorative />
					<div class="text-body touch:text-emphasis min-w-0 flex-1">
						<div class="flex items-baseline gap-2">
							<span class="text-ink min-w-0 flex-1 truncate font-semibold">{message.name}</span>
							<span class="text-small text-ink-muted shrink-0">{message.time}</span>
						</div>
						<p class="text-ink flex items-center gap-1.5">
							{#if message.unread}
								<span class="bg-primary size-1.5 shrink-0 rounded-full">
									<span class="sr-only">Unread</span>
								</span>
							{/if}
							<span class="truncate">{message.subject}</span>
						</p>
						<p class="text-ink-muted truncate">{message.preview}</p>
						{#if message.photo}
							<img src={message.photo} alt="" class="mt-2 h-24 w-full rounded-lg object-cover" />
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</ScrollArea.Root>
</div>
