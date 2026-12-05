<script lang="ts">
	import * as Separator from '@registry/ui/separator';
</script>

<div class="text-body flex w-64 flex-col gap-3">
	<p>Patient record</p>
	<Separator.Root />
	<div class="text-ink-muted flex h-5 items-center gap-3">
		<span>Notes</span>
		<Separator.Root orientation="vertical" />
		<span>Results</span>
		<Separator.Root orientation="vertical" />
		<span>Billing</span>
	</div>
</div>
