<script lang="ts">
	import * as Progress from '@registry/ui/progress';
</script>

<div class="flex w-72 flex-col gap-5">
	<Progress.Root label="Preparing the export" value={null} />
	<div class="flex items-center gap-6">
		<Progress.Circle aria-label="Preparing the export" value={null} size="sm" />
		<Progress.Circle aria-label="Preparing the export" value={null} />
		<Progress.Circle aria-label="Preparing the export" value={null} size="lg" />
		<Progress.Circle aria-label="Preparing the export" value={null} size="xl" />
	</div>
</div>
