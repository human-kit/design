<script lang="ts">
	import * as Link from '@registry/ui/link';
</script>

<div class="flex flex-col items-center gap-4">
	<nav aria-label="Clinic" class="text-body text-ink-muted flex gap-4">
		<Link.Root href="#agenda" variant="muted" current>Agenda</Link.Root>
		<Link.Root href="#patients" variant="muted">Patients</Link.Root>
		<Link.Root href="#billing" variant="muted" disabled>Billing</Link.Root>
	</nav>

	<p class="text-body text-ink-muted">
		Step 2 of 3: <Link.Root href="#history" current="step">medical history</Link.Root>. The
		<Link.Root href="#results" disabled>results</Link.Root> arrive on Friday.
	</p>
</div>
