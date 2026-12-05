<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';
</script>

<div class="flex flex-col gap-3">
	<Checkbox.Root label="Signed by the doctor" checked disabled />
	<Checkbox.Root label="Sent to the insurer" disabled description="Set when the invoice is sent." />
</div>
