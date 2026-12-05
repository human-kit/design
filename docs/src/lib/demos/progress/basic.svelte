<script lang="ts">
	import * as Progress from '@registry/ui/progress';
</script>

<div class="flex w-72 flex-col gap-4">
	<Progress.Root label="Exporting records" value={62} />
	<Progress.Root label="Uploading results" value={null} />
	<Progress.Root aria-label="Storage used" value={30} size="sm" showValue={false} />
</div>
