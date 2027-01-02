<!--
	A fixture for the end-to-end tests, not a page of the docs: a variant changed on the fly, as a
	playground or a breakpoint does.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import * as Tabs from '@registry/ui/tabs';
	import * as ToggleGroup from '@registry/ui/toggle-group';

	let segment = $state(false);
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<div data-hydrated={hydrated || undefined} class="flex w-80 flex-col items-start gap-4 p-6">
	<Button.Root onclick={() => (segment = !segment)}>Change variant</Button.Root>

	<Tabs.Root value="day" variant={segment ? 'segment' : 'line'} class="w-full">
		<Tabs.List aria-label="Range">
			<Tabs.Tab value="day">Day</Tabs.Tab>
			<Tabs.Tab value="week">Week</Tabs.Tab>
			<Tabs.Tab value="month">Month</Tabs.Tab>
		</Tabs.List>
		<Tabs.Panel value="day">One day.</Tabs.Panel>
		<Tabs.Panel value="week">One week.</Tabs.Panel>
		<Tabs.Panel value="month">One month.</Tabs.Panel>
	</Tabs.Root>

	<ToggleGroup.Root
		aria-label="View"
		variant={segment ? 'segment' : 'outline'}
		selectionMode="single"
		disallowEmptySelection
		value={['list']}
	>
		<ToggleGroup.Item value="list">List</ToggleGroup.Item>
		<ToggleGroup.Item value="grid">Grid</ToggleGroup.Item>
	</ToggleGroup.Root>
</div>
