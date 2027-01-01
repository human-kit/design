<script lang="ts">
	import * as Accordion from '@registry/ui/accordion';
	import * as Badge from '@registry/ui/badge';
	import * as Collapsible from '@registry/ui/collapsible';
	import * as Listbox from '@registry/ui/listbox';
	import * as Checkbox from '@registry/ui/checkbox';
	import * as MessageList from '@registry/ui/message-list';
	import * as SettingsList from '@registry/ui/settings-list';
	import * as Table from '@registry/ui/table';
	import * as Timeline from '@registry/ui/timeline';
	import * as Tree from '@registry/ui/tree';
	import AvatarDemo from '$lib/demos/avatar/basic.svelte';
	import AvatarGroups from '$lib/demos/avatar/groups.svelte';
	import CarouselDemo from '$lib/demos/carousel/basic.svelte';
	import CarouselCards from '$lib/demos/carousel/cards.svelte';
	import DescriptionDemo from '$lib/demos/description-list/basic.svelte';
	import KanbanDemo from '$lib/demos/kanban/basic.svelte';
	import MessagesDemo from '$lib/demos/message-list/basic.svelte';
	import MeterDemo from '$lib/demos/meter/tones.svelte';
	import ProgressDemo from '$lib/demos/progress/basic.svelte';
	import ResizableDemo from '$lib/demos/resizable/basic.svelte';
	import ScrollAreaDemo from '$lib/demos/scroll-area/basic.svelte';
	import ScrollEdgeDemo from '$lib/demos/scroll-edge/inbox.svelte';
	import SeparatorDemo from '$lib/demos/separator/basic.svelte';
	import SettingsDemo from '$lib/demos/settings-list/basic.svelte';
	import SortableDemo from '$lib/demos/sortable/basic.svelte';
	import TableDemo from '$lib/demos/table/basic.svelte';
	import FileText from '@lucide/svelte/icons/file-text';
	import Folder from '@lucide/svelte/icons/folder';
	import Looks from './looks.svelte';
	import Piece from './piece.svelte';
	import State from './state.svelte';

	const boxes = ['ghost', 'outline', 'filled'] as const;
	const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza'];
	const rows = [
		{ id: 'ana', name: 'Ana Gómez', day: 12 },
		{ id: 'lucia', name: 'Lucía Pérez', day: 3 },
		{ id: 'marta', name: 'Marta Díaz', day: 21 }
	];
	const messages = [
		{ id: 1, variant: 'plain', own: false, text: 'Plain: no box, for a long answer.' },
		{ id: 2, variant: 'outline', own: false, text: 'Outline: another person.' },
		{ id: 3, variant: 'filled', own: true, text: 'Filled: your own message.' },
		{ id: 4, variant: 'accent', own: true, text: 'Accent: sent just now.' }
	] as const;
	const badges = ['default', 'outline', 'text'] as const;
</script>

{#snippet folder()}<Folder />{/snippet}
{#snippet file()}<FileText />{/snippet}

<Piece id="table" title="Table">
	<Looks looks={['outline', 'filled', 'ghost'] as const} min="18rem">
		{#snippet children(variant)}
			<State label="one row chosen">
				<Table.Root
					{variant}
					aria-label="Patients, {variant}"
					selectionMode="multiple"
					selectedKeys={new Set(['lucia'])}
					frameClass="w-full"
				>
					<Table.Header>
						<Table.Row>
							<Table.Head id="name" rowHeader>Patient</Table.Head>
							<Table.Head id="day">Day</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each rows as row (row.id)}
							<Table.Row id={row.id}>
								<Table.Cell>{row.name}</Table.Cell>
								<Table.Cell>{row.day}</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</State>
		{/snippet}
	</Looks>
	<div class="min-w-0 overflow-x-auto"><TableDemo /></div>
</Piece>

<Piece id="tree" title="Tree">
	<Looks looks={boxes}>
		{#snippet children(variant)}
			<State label="open, one chosen">
				<Tree.Root
					{variant}
					aria-label="Patient files, {variant}"
					class="w-full"
					selectionMode="single"
					defaultSelectedKeys={['blood']}
					defaultExpandedKeys={['labs']}
				>
					<Tree.Item id="labs" title="Lab results" icon={folder}>
						<Tree.Item id="blood" title="Blood panel" icon={file} />
						<Tree.Item id="hormones" title="Hormone levels" icon={file} />
					</Tree.Item>
					<Tree.Item id="consent" title="Consent form" icon={file} />
				</Tree.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="listbox" title="Listbox">
	<Looks looks={boxes}>
		{#snippet children(variant)}
			<State label="one chosen, one disabled">
				<Listbox.Root
					{variant}
					aria-label="Clinic, {variant}"
					defaultValue={['Córdoba']}
					class="w-full"
				>
					{#each clinics as clinic (clinic)}
						<Listbox.Item id={clinic} disabled={clinic === 'Mendoza'}>{clinic}</Listbox.Item>
					{/each}
				</Listbox.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="description-list" title="Description list">
	<DescriptionDemo />
</Piece>

<Piece id="settings-list" title="Settings list">
	<Looks looks={['outline', 'separated', 'filled', 'ghost'] as const}>
		{#snippet children(variant)}
			<SettingsList.Root {variant} class="w-full">
				<SettingsList.Section title="Clinic">
					<SettingsList.Row label="Name">
						<SettingsList.Value>Clínica Palermo</SettingsList.Value>
					</SettingsList.Row>
					<SettingsList.Row label="Hours" href="#settings-list">
						<SettingsList.Value>8:00 to 18:00</SettingsList.Value>
					</SettingsList.Row>
					<SettingsList.Row label="HIV screening" leading>
						{#snippet children(control)}<Checkbox.Root {...control} checked />{/snippet}
					</SettingsList.Row>
				</SettingsList.Section>
			</SettingsList.Root>
		{/snippet}
	</Looks>
	<SettingsDemo />
</Piece>

<Piece id="kanban" title="Kanban">
	<div class="min-w-0 overflow-x-auto"><KanbanDemo /></div>
</Piece>

<Piece id="sortable" title="Sortable">
	<SortableDemo />
</Piece>

<Piece id="timeline" title="Timeline">
	<Looks looks={boxes}>
		{#snippet children(variant)}
			<Timeline.Root {variant} class="w-full">
				<Timeline.Item title="Transfer" time="26 Nov" datetime="2026-11-26" tone="green">
					Day 5, 4AA.
				</Timeline.Item>
				<Timeline.Item title="Thaw" time="26 Nov" datetime="2026-11-26" tone="blue" />
				<Timeline.Item title="Consent" time="20 Nov" datetime="2026-11-20" />
			</Timeline.Root>
		{/snippet}
	</Looks>
</Piece>

<Piece id="message-list" title="Message list">
	<div
		class="bg-surface flex h-64 w-full max-w-sm flex-col rounded-[var(--panel-radius,0.75rem)] shadow-sm"
	>
		<MessageList.Root class="flex-1">
			<MessageList.Viewport
				items={[...messages]}
				isOwn={(message) => message.own}
				aria-label="Variants"
			>
				{#snippet children(message)}
					<MessageList.Item own={message.own} variant={message.variant}>
						{message.text}
					</MessageList.Item>
				{/snippet}
			</MessageList.Viewport>
		</MessageList.Root>
	</div>
	<MessagesDemo />
</Piece>

<Piece id="badge" title="Badge">
	<Looks looks={badges}>
		{#snippet children(variant)}
			<State label="tones">
				<Badge.Root {variant}>Stimulation</Badge.Root>
				<Badge.Root {variant} tone="green">Pregnant</Badge.Root>
				<Badge.Root {variant} tone="amber">Pending</Badge.Root>
				<Badge.Root {variant} tone="red">Cancelled</Badge.Root>
				<Badge.Root {variant} tone="gray">On hold</Badge.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="avatar" title="Avatar">
	<AvatarDemo />
	<AvatarGroups />
</Piece>

<Piece id="meter" title="Meter">
	<MeterDemo />
</Piece>

<Piece id="progress" title="Progress">
	<ProgressDemo />
</Piece>

<Piece id="carousel" title="Carousel">
	<CarouselDemo />
	<CarouselCards />
</Piece>

<Piece id="scroll-area" title="Scroll area">
	<ScrollAreaDemo />
</Piece>

<Piece id="scroll-edge" title="Scroll edge">
	<ScrollEdgeDemo />
</Piece>

<Piece id="resizable" title="Resizable">
	<ResizableDemo />
</Piece>

<Piece id="separator" title="Separator">
	<SeparatorDemo />
</Piece>

<Piece id="accordion" title="Accordion">
	<Looks looks={boxes}>
		{#snippet children(variant)}
			<State label="one open, one disabled">
				<Accordion.Root {variant} defaultValue={['fees']} class="w-full">
					<Accordion.Item value="fees">
						<Accordion.Trigger>What does the fee cover?</Accordion.Trigger>
						<Accordion.Panel>The visits, the scans and the procedure.</Accordion.Panel>
					</Accordion.Item>
					<Accordion.Item value="cancel">
						<Accordion.Trigger>Can I cancel a cycle?</Accordion.Trigger>
						<Accordion.Panel>Up to the first injection, at no cost.</Accordion.Panel>
					</Accordion.Item>
					<Accordion.Item value="pay" disabled>
						<Accordion.Trigger>Paying in parts</Accordion.Trigger>
						<Accordion.Panel>Ask at the desk.</Accordion.Panel>
					</Accordion.Item>
				</Accordion.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="collapsible" title="Collapsible">
	<Looks looks={boxes}>
		{#snippet children(variant)}
			<State label="open and closed">
				<Collapsible.Root {variant} defaultOpen class="w-full">
					<Collapsible.Trigger>Previous cycles</Collapsible.Trigger>
					<Collapsible.Panel>Two stimulation cycles in 2025, one transfer.</Collapsible.Panel>
				</Collapsible.Root>
				<Collapsible.Root {variant} class="w-full">
					<Collapsible.Trigger>Allergies</Collapsible.Trigger>
					<Collapsible.Panel>Penicillin.</Collapsible.Panel>
				</Collapsible.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>
