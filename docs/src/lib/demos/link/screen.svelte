<script lang="ts">
	import * as Link from '@registry/ui/link';
	import * as Avatar from '@registry/ui/avatar';

	const card = 'bg-surface rounded-2xl p-5 shadow-sm';
</script>

<div class="text-body text-ink flex w-full max-w-md flex-col gap-4 text-left">
	<header class="flex flex-col gap-1">
		<p class="text-title font-semibold tracking-tight">Before Thursday</p>
	</header>

	<article class="{card} flex flex-col gap-3">
		<div class="flex items-center gap-3">
			<Avatar.Root name="Lucía Fernández" size="lg" decorative />
			<div>
				<p class="font-medium">Dr. Lucía Fernández</p>
				<p class="text-small text-ink-muted">Fertility clinic, Rosario · 09:30</p>
			</div>
		</div>
		<p class="leading-6">
			Camila, please read the <Link.Root href="#consent">consent form</Link.Root> before your visit and
			bring your <Link.Root href="#results">last hormone results</Link.Root>. If you want to read
			more, the <Link.Root href="https://www.samer.org.ar" external
				>SAMeR guidance on frozen transfers</Link.Root
			> is a good place to start.
		</p>
		<p class="text-small text-ink-muted">
			Sent from the patient portal ·
			<Link.Root href="#history" variant="muted">See history</Link.Root> ·
			<Link.Root href="#print" variant="muted">Print</Link.Root>
		</p>
	</article>

	<nav aria-label="Record" class="{card} flex flex-wrap items-center gap-x-5 gap-y-2">
		<Link.Root href="#summary" variant="muted" current>Summary</Link.Root>
		<Link.Root href="#visits" variant="muted">Visits</Link.Root>
		<Link.Root href="#studies" variant="muted">Studies</Link.Root>
		<Link.Root href="#closed" disabled>Closed cycle</Link.Root>
	</nav>

	<p class="text-caption text-ink-muted px-1">
		Your data is kept under Argentina's
		<Link.Root href="https://www.argentina.gob.ar/aaip" external variant="muted"
			>data protection law</Link.Root
		>. <Link.Root href="#privacy">Privacy notice</Link.Root>
	</p>
</div>
