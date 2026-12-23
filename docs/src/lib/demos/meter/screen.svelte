<script lang="ts">
	import * as Meter from '@registry/ui/meter';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import * as Input from '@registry/ui/input';

	const weeks = {
		last: {
			transfers: 41,
			tanks: [86, 34, 61],
			storage: 372,
			freezer: 64,
			incubator: 82
		},
		now: {
			transfers: 54,
			tanks: [92, 18, 55],
			storage: 431,
			freezer: 81,
			incubator: 47
		}
	};
	let week = $state<string[]>(['now']);
	const data = $derived(weeks[week[0] === 'last' ? 'last' : 'now']);
	const tanks = ['Tank A', 'Tank B', 'Tank C'];

	let password = $state('rosario-23');
	const score = $derived(
		[
			password.length >= 8,
			/[a-z]/.test(password),
			/\d/.test(password),
			/[^a-z\d]/i.test(password)
		].filter(Boolean).length
	);
	const words = ['Empty', 'Weak', 'Fair', 'Good', 'Strong'];
	const card = 'bg-surface rounded-2xl shadow-sm';
</script>

<div class="text-body text-ink flex w-full max-w-2xl flex-col gap-4 text-left">
	<header class="flex items-end justify-between gap-3">
		<div class="flex flex-col gap-1">
			<p class="text-title font-semibold tracking-tight">Rosario lab</p>
		</div>
		<ToggleGroup.Root
			selectionMode="single"
			disallowEmptySelection
			variant="outline"
			aria-label="Week"
			bind:value={week}
		>
			<ToggleGroup.Item value="last">Last week</ToggleGroup.Item>
			<ToggleGroup.Item value="now">This week</ToggleGroup.Item>
		</ToggleGroup.Root>
	</header>

	<div class="grid gap-4 sm:grid-cols-2">
		<section class="{card} flex items-center gap-5 p-5">
			<Meter.Circle
				aria-label="Transfers done of the monthly goal"
				value={data.transfers}
				max={60}
				size="2xl"
				tone="primary"
				format={{ maximumFractionDigits: 0 }}
			/>
			<div class="flex min-w-0 flex-col">
				<p class="font-medium">Transfers</p>
				<p class="text-ink-muted">Goal of 60 this month</p>
			</div>
		</section>

		<section class="{card} grid grid-cols-3 content-center gap-2 p-4" aria-label="Nitrogen">
			{#each tanks as tank, i (tank)}
				<div class="flex flex-col items-center gap-1.5">
					<Meter.Circle
						aria-label="{tank} nitrogen"
						value={data.tanks[i]}
						low={25}
						high={60}
						optimum={100}
						size="xl"
					/>
					<span class="text-small text-ink-muted">{tank}</span>
				</div>
			{/each}
		</section>
	</div>

	<section class="{card} flex flex-col gap-4 p-5">
		<Meter.Root
			label="Sample storage"
			value={data.storage}
			max={512}
			low={384}
			high={461}
			optimum={0}
			format={{ style: 'unit', unit: 'gigabyte' }}
		/>
		<Meter.Root label="Freezer B, straws" value={data.freezer} low={60} high={85} optimum={20} />
		<Meter.Root
			label="Incubator hours booked"
			value={data.incubator}
			low={60}
			high={85}
			optimum={20}
		/>
	</section>

	<section class="{card} flex flex-col gap-3 p-5">
		<p class="font-medium">Records password</p>
		<Input.Root bind:value={password} aria-label="Password" />
		<Meter.Root
			aria-label="Strength"
			value={score}
			max={4}
			low={2}
			high={3}
			optimum={4}
			segments={4}
			getValueText={() => words[score]}
			showValue={false}
		/>
		<span class="text-small text-ink-muted -mt-1.5">{words[score]}</span>
	</section>
</div>
