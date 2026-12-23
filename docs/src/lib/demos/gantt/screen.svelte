<script lang="ts">
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import { onMount } from 'svelte';
	import * as Gantt from '@registry/ui/gantt';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import { dependencies, tasks as initial } from './data';

	// The server and the first paint draw the plan as written, so they agree. After that it moves
	// to have started two weeks ago, and today's line crosses it.
	const DAY = 864e5;
	let shift = $state(0);
	const moved = (date: unknown) =>
		new Date(Date.parse(date as string) + shift).toISOString().slice(0, 10);
	let tasks = $state.raw(initial);
	onMount(() => {
		shift = Math.round((Date.now() - Date.parse('2026-03-02')) / (7 * DAY)) * 7 * DAY - 14 * DAY;
		tasks = initial.map((task) =>
			task.start ? { ...task, start: moved(task.start), end: moved(task.end ?? task.start) } : task
		);
	});
	let scale = $state<'day' | 'week' | 'month'>('week');
</script>

<div class="text-body text-ink flex w-full max-w-6xl flex-col gap-4 text-left">
	<LocaleProvider locale="en-US">
		<!-- Where the chart opens is read once, so a moved plan is a new chart. -->
		{#key shift}
			<Gantt.Root
				defaultDate={moved('2026-03-02')}
				bind:tasks
				{scale}
				{dependencies}
				scales={['day', 'week', 'month']}
				onScaleChange={(next) => (scale = next as typeof scale)}
				firstDayOfWeek="mon"
				class="w-full"
			>
				<Gantt.Header>
					<span class="me-auto min-w-0 truncate ps-2 font-medium">Embryology lab</span>
					<ToggleGroup.Root
						variant="segment"
						size="sm"
						selectionMode="single"
						aria-label="Scale"
						value={[scale]}
						onChange={(value) => value[0] && (scale = value[0] as typeof scale)}
					>
						{#each ['day', 'week', 'month'] as const as name (name)}
							<ToggleGroup.Item value={name} class="capitalize" aria-label={name}>
								<span class="@max-md/toolbar:hidden">{name}</span>
								<span class="hidden min-w-4 @max-md/toolbar:inline">{name[0]}</span>
							</ToggleGroup.Item>
						{/each}
					</ToggleGroup.Root>
					<Gantt.TriggerToday class="@max-md/toolbar:hidden" />
					<Gantt.TriggerZoomOut class="@max-md/toolbar:hidden" />
					<Gantt.TriggerZoomIn class="@max-md/toolbar:hidden" />
					<span class="hidden @max-md/toolbar:contents"><Gantt.TriggerMore /></span>
				</Gantt.Header>
				<Gantt.Chart nowLabel />
			</Gantt.Root>
		{/key}
	</LocaleProvider>
</div>
