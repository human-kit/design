<script lang="ts">
	import * as Switch from '@registry/ui/switch';
</script>

<div class="flex flex-col gap-3">
	<Switch.Root label="Remind the patient by email" checked />
	<Switch.Root
		label="Show the prices on the agenda"
		description="Everyone with access to the agenda sees them."
	/>
</div>
