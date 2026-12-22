<script lang="ts">
	import * as PreviewCard from '@registry/ui/preview-card';

	type Person = { name: string; role: string; next: string };

	const lucia: Person = {
		name: 'Lucía Fernández',
		role: 'Gynaecologist, Rosario',
		next: 'Next free slot on Thursday at 8:30.'
	};
	const martin: Person = {
		name: 'Martín Sosa',
		role: 'Embryologist, Córdoba',
		next: 'In the lab until 14:00.'
	};
</script>

<PreviewCard.Root>
	<p class="text-body text-ink-muted max-w-sm">
		The transfer was done by <PreviewCard.Trigger href="#lucia" payload={lucia}
			>Lucía Fernández</PreviewCard.Trigger
		> and the embryo was graded by <PreviewCard.Trigger href="#martin" payload={martin}
			>Martín Sosa</PreviewCard.Trigger
		>.
	</p>
	<PreviewCard.Content>
		{#snippet children({ payload }: { payload: Person })}
			{#key payload}
				<div class="animate-in fade-in flex flex-col gap-1 duration-200 motion-reduce:animate-none">
					<strong class="font-medium">{payload.name}</strong>
					<span class="text-ink-muted">{payload.role}</span>
					<span class="text-ink-muted">{payload.next}</span>
				</div>
			{/key}
		{/snippet}
	</PreviewCard.Content>
</PreviewCard.Root>
