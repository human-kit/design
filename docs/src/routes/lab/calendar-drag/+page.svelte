<!--
	A fixture for the end-to-end tests, not a page of the docs: months to swipe and ranges whose ends
	are dragged, with their dates written out so that no test hangs on today's.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Calendar from '@registry/ui/calendar';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';

	const forms = ['popover', 'sheet', 'dialog'] as const;
	const stay = { start: '2027-03-09', end: '2027-03-12' };

	// Every change reported, to check that a drag reports once.
	let reported = $state<string[]>([]);
	const report = (name: string) => (value: unknown) =>
		reported.push(`${name}:${JSON.stringify(value)}`);
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col items-start gap-4 p-6" data-hydrated={hydrated || undefined}>
	<h1 class="sr-only">Months and ranges under a finger</h1>

	<div data-testid="bounded">
		<Calendar.Root
			aria-label="Bounded"
			defaultValue="2027-03-10"
			minValue="2027-02-15"
			maxValue="2027-04-20"
			firstDayOfWeek="mon"
		/>
	</div>

	<div data-testid="range">
		<Calendar.Root
			aria-label="Range"
			selectionMode="range"
			defaultValue={stay}
			firstDayOfWeek="mon"
			isDateUnavailable={(date) => date === '2027-03-18'}
			onChange={report('range')}
		/>
	</div>

	{#each forms as form (form)}
		<DateRangePicker.Root
			class="w-72"
			aria-label="Stay {form}"
			presentation={form}
			defaultValue={stay}
			firstDayOfWeek="mon"
			onChange={report(form)}
		/>
	{/each}

	{#each forms as form (form)}
		<DatePicker.Root
			class="w-44"
			aria-label="Day {form}"
			presentation={form}
			defaultValue="2027-03-10"
			onChange={report(`day-${form}`)}
		/>
	{/each}

	<!-- Last: what grows here moves nothing above it. -->
	<p data-testid="reported" class="text-caption w-full break-all">{reported.join(' ')}</p>
</main>
