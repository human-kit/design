<script lang="ts">
	import * as Rating from '@registry/ui/rating';

	const doctors = [
		{ name: 'Dr. Laura Gómez', score: 4.5, reviews: 128 },
		{ name: 'Dr. Andrés Pérez', score: 4, reviews: 64 },
		{ name: 'Dr. Sofía Ríos', score: 3.5, reviews: 19 }
	];
</script>

<ul class="text-body flex w-80 flex-col gap-3">
	{#each doctors as doctor (doctor.name)}
		<li class="flex items-center justify-between gap-3">
			<span class="text-ink">{doctor.name}</span>
			<span class="text-ink-muted flex items-center gap-2 tabular-nums">
				<Rating.Root
					aria-label="Score of {doctor.name}"
					value={doctor.score}
					precision={0.5}
					size="sm"
					readonly
				/>
				{doctor.reviews}
			</span>
		</li>
	{/each}
</ul>
