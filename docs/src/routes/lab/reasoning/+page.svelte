<!--
	A fixture for the end-to-end tests of Reasoning, not a page of the docs: a content over the
	page's own scroll. `?max=` is its `maxHeight`, `?root=` the height of the Root, which a
	percentage needs, and `?lines=` the lines of text it starts with. `?long` adds words with no
	space in them and code wider than a phone; `?jump` adds the pill that goes to the latest.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Reasoning from '@registry/ui/reasoning';

	let max = $state<string>();
	let rootHeight = $state<string>();
	let lines = $state(3);
	let streaming = $state(false);
	let long = $state(false);
	let jump = $state(false);
	const word = 'turno-20931-'.repeat(8);
	const code = `{ "appointment": "${word}" }`;
	const sources = [
		{ title: word, url: `https://example.org/${word}/` },
		{ title: 'Agenda', url: 'https://appointments-and-calendar-of-the-clinic.example.org/a' }
	];
	onMount(() => {
		const query = new URLSearchParams(location.search);
		max = query.get('max') ?? undefined;
		rootHeight = query.get('root') ?? undefined;
		lines = Number(query.get('lines') ?? lines);
		long = query.has('long');
		jump = query.has('jump');
	});
</script>

<svelte:head>
	<title>Reasoning lab</title>
</svelte:head>

<main class="p-4">
	<button type="button" onclick={() => (lines += 1)}>Add a line</button>
	<button type="button" onclick={() => (streaming = !streaming)}>Stream</button>
	<Reasoning.Root
		class="w-full max-w-md"
		style={rootHeight ? `height: ${rootHeight}` : undefined}
		{streaming}
	>
		<Reasoning.Trigger />
		<Reasoning.Content maxHeight={max}>
			{#each { length: lines }, index}
				<p>Line {index + 1} of the text.</p>
			{/each}
			{#if long}
				<p data-long>{word}</p>
				<pre data-own-code>{code}</pre>
			{/if}
			<Reasoning.Steps aria-label="Steps">
				<Reasoning.Step kind="search" label="Searching the agenda" duration={2400}>
					<Reasoning.StepTrigger />
					<Reasoning.StepContent>
						<p>Two free slots next week.</p>
						<p>Monday at 9:30 and Wednesday at 16:00.</p>
					</Reasoning.StepContent>
				</Reasoning.Step>
				{#if long}
					<Reasoning.Step kind="tool" label={word} status={streaming ? 'running' : 'done'}>
						<Reasoning.StepTrigger />
						<Reasoning.StepContent>
							<p data-long>{word}</p>
							<Reasoning.StepInput label={word} value={code} open />
							<Reasoning.Sources {sources} />
						</Reasoning.StepContent>
					</Reasoning.Step>
				{/if}
			</Reasoning.Steps>
			{#if jump}<Reasoning.JumpToLatest />{/if}
		</Reasoning.Content>
	</Reasoning.Root>
	<div class="h-[150vh]"></div>
</main>
