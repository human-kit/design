<script lang="ts">
	import * as ToggleGroup from '@registry/ui/toggle-group';
</script>

<ToggleGroup.Root
	selectionMode="single"
	disallowEmptySelection
	variant="outline"
	defaultValue={['all']}
	aria-label="Show"
>
	<ToggleGroup.Item value="all">All</ToggleGroup.Item>
	<ToggleGroup.Item value="mine">Mine</ToggleGroup.Item>
	<ToggleGroup.Item value="unread">Unread</ToggleGroup.Item>
</ToggleGroup.Root>
