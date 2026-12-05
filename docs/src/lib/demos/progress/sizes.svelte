<script lang="ts">
	import * as Progress from '@registry/ui/progress';
</script>

<div class="flex flex-col items-start gap-5">
	<div class="flex items-center gap-6">
		<Progress.Circle aria-label="Upload" value={62} size="sm" showValue={false} />
		<Progress.Circle aria-label="Upload" value={62} showValue={false} />
		<Progress.Circle aria-label="Upload" value={62} size="lg" showValue={false} />
		<Progress.Circle aria-label="Upload" value={62} size="xl" />
	</div>
	<div class="flex flex-col gap-3">
		<Progress.Circle label="Uploading scans" value={62} size="sm" />
		<Progress.Circle label="Uploading scans" value={62} />
		<Progress.Circle label="Syncing the agenda" value={8} max={12} size="xl" />
	</div>
</div>
