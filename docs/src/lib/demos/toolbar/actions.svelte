<script lang="ts">
	import * as Toolbar from '@registry/ui/toolbar';
	import Printer from '@lucide/svelte/icons/printer';
	import Download from '@lucide/svelte/icons/download';
	import Share from '@lucide/svelte/icons/share';
	import Copy from '@lucide/svelte/icons/copy';
	import Archive from '@lucide/svelte/icons/archive';
	import Trash from '@lucide/svelte/icons/trash-2';

	const actions: Toolbar.ToolbarAction[] = [
		{ label: 'Print', icon: Printer },
		{ label: 'Download', icon: Download },
		{ label: 'Share', icon: Share },
		{ label: 'Duplicate', icon: Copy },
		{ label: 'Archive', icon: Archive },
		{ label: 'Delete', icon: Trash, intent: 'danger' }
	];
</script>

<!-- Drag the corner: what stops fitting moves into the menu. -->
<div class="w-48 max-w-full resize-x overflow-hidden p-3">
	<Toolbar.Root variant="outline" aria-label="Report">
		<Toolbar.Actions {actions} />
	</Toolbar.Root>
</div>
