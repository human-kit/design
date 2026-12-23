<!-- eslint-disable svelte/no-navigation-without-resolve -- preview only, plain addresses -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Screen from '$lib/demos/scheduler/screen.svelte';
	import type { SchedulerView } from '@human-kit/ui/scheduler';

	let hydrated = $state(false);
	// `?view=month&date=2026-12-01` opens a given view, for trying and for the tests.
	let startView = $state<SchedulerView>();
	let startDate = $state<string>();
	onMount(() => {
		const query = new URLSearchParams(location.search);
		startView = (query.get('view') as SchedulerView) ?? undefined;
		startDate = query.get('date') ?? undefined;
		hydrated = true;
	});
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-3 p-3 sm:max-w-3xl lg:max-w-6xl"
	data-hydrated={hydrated || undefined}
>
	<p class="text-small text-ink-muted flex justify-between">
		<a class="py-2 pe-3" href="/lab/new">← All</a>
		<a class="py-2 ps-3" href="/docs/components/scheduler">Docs</a>
	</p>
	<Screen {startView} {startDate} />
</main>
