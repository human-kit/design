import { rx, lucide, sv, svn, svIcon } from './_compare.mjs';
import { icon, ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'A placeholder; its actions are Buttons.' },
	hk: {
		imports: [ns('Button', 'button'), ns('EmptyState', 'empty-state'), icon('CalendarClock', 'calendar-clock'), icon('Plus', 'plus')],
		markup: `<EmptyState.Root title="No transfers scheduled {tick}" class="max-w-md">
	Frozen embryo transfers for this patient will appear here once a date is set.
	{#snippet icon()}<CalendarClock />{/snippet}
	{#snippet actions()}
		<Button.Root variant="outline" icon={Plus}>Schedule a transfer</Button.Root>
		<Button.Root variant="ghost">Import from file</Button.Root>
	{/snippet}
</EmptyState.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Empty', 'empty'), svn('Button', 'button'), svIcon('CalendarClock', 'calendar-clock')],
		markup: `<Empty.Root class="max-w-md">
	<Empty.Header>
		<Empty.Media variant="icon"><CalendarClock /></Empty.Media>
		<Empty.Title>No transfers scheduled {tick}</Empty.Title>
		<Empty.Description>Frozen embryo transfers for this patient will appear here once a date is set.</Empty.Description>
	</Empty.Header>
	<Empty.Content>
		<Button variant="outline">Schedule a transfer</Button>
		<Button variant="ghost">Import from file</Button>
	</Empty.Content>
</Empty.Root>`
	},
	'shadcn-react': {
		imports: [rx('Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle', 'empty'), rx('Button', 'button'), lucide('CalendarClock')],
		markup: `<Empty className="max-w-md">
	<EmptyHeader>
		<EmptyMedia variant="icon"><CalendarClock /></EmptyMedia>
		<EmptyTitle>No transfers scheduled {tick}</EmptyTitle>
		<EmptyDescription>Frozen embryo transfers for this patient will appear here once a date is set.</EmptyDescription>
	</EmptyHeader>
	<EmptyContent>
		<Button variant="outline">Schedule a transfer</Button>
		<Button variant="ghost">Import from file</Button>
	</EmptyContent>
</Empty>`
	},
	mui: { na: 'MUI ships no empty state.' }
};
