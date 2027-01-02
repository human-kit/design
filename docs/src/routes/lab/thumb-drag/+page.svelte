<!--
	A fixture for the end-to-end tests, not a page of the docs: every thumb that can be dragged.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Switch from '@registry/ui/switch';
	import * as Tabs from '@registry/ui/tabs';
	import * as ToggleGroup from '@registry/ui/toggle-group';

	let wifi = $state(false);
	let changes = $state(0);
	let view = $state('day');
	let picks = $state(0);
	let align = $state<string[]>(['left']);
	let ward = $state<string[]>(['Overview']);
	// The tests wait for it: a pointer before hydration drags nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});

	const views = ['day', 'week', 'month', 'year'];
	const sides = ['left', 'center', 'right'];
	const reports = ['Overview', 'Admissions', 'Discharges', 'Referrals', 'Billing', 'Inventory'];
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col items-start gap-6 p-6" data-hydrated={hydrated || undefined}>
	<div class="flex flex-col gap-3">
		<Switch.Root label="Wi-Fi" bind:checked={wifi} onCheckedChange={() => changes++} />
		<Switch.Root label="Small" size="sm" />
		<Switch.Root label="Large" size="lg" />
		<Switch.Root label="Locked" disabled />
		<Switch.Root label="Read only" readonly checked />
		<!-- A parent that refuses: it never sends the new value down. -->
		<Switch.Root label="Refused" controlledChecked checked={false} />
		<div dir="rtl"><Switch.Root label="From the right" size="lg" /></div>
	</div>
	<p data-testid="switch-state">{wifi ? 'on' : 'off'}, {changes} changes</p>

	<Tabs.Root variant="segment" bind:value={view} onChange={() => picks++}>
		<Tabs.List aria-label="View">
			{#each views as value (value)}
				<Tabs.Tab {value} disabled={value === 'month'}>{value}</Tabs.Tab>
			{/each}
		</Tabs.List>
	</Tabs.Root>
	<p data-testid="tabs-state">{view}, {picks} changes</p>

	<ToggleGroup.Root
		variant="segment"
		selectionMode="single"
		aria-label="Alignment"
		bind:value={align}
	>
		{#each sides as value (value)}
			<ToggleGroup.Item {value}>{value}</ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>
	<p data-testid="group-state">{align.join(',')}</p>

	<Tabs.Root variant="segment" class="w-72" defaultValue="Overview">
		<Tabs.List aria-label="Reports">
			{#each reports as value (value)}
				<Tabs.Tab {value}>{value}</Tabs.Tab>
			{/each}
		</Tabs.List>
	</Tabs.Root>

	<div class="w-72">
		<ToggleGroup.Root variant="segment" selectionMode="single" aria-label="Wards" bind:value={ward}>
			{#each reports as value (value)}
				<ToggleGroup.Item {value}>{value}</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	</div>

	<div class="h-[200vh]"></div>
</main>
