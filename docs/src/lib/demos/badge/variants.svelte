<script lang="ts">
	import * as Badge from '@registry/ui/badge';
</script>

<div class="flex flex-wrap items-center gap-3">
	<Badge.Root>Default</Badge.Root>
	<Badge.Root dot={false}>Without a dot</Badge.Root>
	<Badge.Root variant="outline">Outline</Badge.Root>
	<Badge.Root variant="outline" dot={false}>Plain</Badge.Root>
	<Badge.Root variant="text">Text</Badge.Root>
</div>
