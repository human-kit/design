<script lang="ts">
	import * as Progress from '@registry/ui/progress';
</script>

<div class="flex w-72 flex-col gap-4">
	<Progress.Root label="Storage used" value={32} />
	<Progress.Root label="Records checked" value={100} tone="success" />
	<Progress.Root label="Monthly quota" value={86} tone="warning" />
	<Progress.Root label="Disk space" value={97} tone="danger" />
	<div class="flex items-center gap-5 pt-1">
		<Progress.Circle aria-label="Storage used" value={32} size="xl" />
		<Progress.Circle aria-label="Records checked" value={100} size="xl" tone="success" />
		<Progress.Circle aria-label="Monthly quota" value={86} size="xl" tone="warning" />
		<Progress.Circle aria-label="Disk space" value={97} size="xl" tone="danger" />
	</div>
</div>
