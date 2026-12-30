<script lang="ts">
	import * as PreviewCard from '@registry/ui/preview-card';
	import * as Avatar from '@registry/ui/avatar';

	type Person = { name: string; role: string; next: string };

	const lucia: Person = { name: 'Lucía Fernández', role: 'Gynaecologist', next: 'Thu 8:30' };
	const martin: Person = { name: 'Martín Sosa', role: 'Embryologist', next: 'Today 14:00' };
	const julieta: Person = { name: 'Julieta Acosta', role: 'Nurse coordinator', next: 'Fri 9:00' };
</script>

<PreviewCard.Root>
	<p class="text-body text-ink max-w-sm leading-6">
		<PreviewCard.Trigger href="#lucia" payload={lucia}>Lucía Fernández</PreviewCard.Trigger>
		placed the embryo that
		<PreviewCard.Trigger href="#martin" payload={martin}>Martín Sosa</PreviewCard.Trigger>
		had graded, and
		<PreviewCard.Trigger href="#julieta" payload={julieta}>Julieta Acosta</PreviewCard.Trigger>
		will call on Friday.
	</p>
	<PreviewCard.Content>
		{#snippet children({ payload }: { payload: Person })}
			<div class="flex items-center gap-3">
				<Avatar.Root name={payload.name} size="lg" decorative />
				<div class="min-w-0">
					<p class="truncate font-semibold">{payload.name}</p>
					<p class="text-ink-muted">{payload.role}</p>
				</div>
			</div>
			<p class="text-ink-muted">Next free slot: <span class="text-ink">{payload.next}</span></p>
		{/snippet}
	</PreviewCard.Content>
</PreviewCard.Root>
