<script lang="ts">
	import * as Tree from '@registry/ui/tree';
	import Folder from '@lucide/svelte/icons/folder';
	import FileText from '@lucide/svelte/icons/file-text';
</script>

{#snippet folder()}<Folder />{/snippet}
{#snippet file()}<FileText />{/snippet}

<Tree.Root aria-label="Patient files" class="w-64" defaultExpandedKeys={['labs']}>
	<Tree.Item id="labs" title="Lab results" icon={folder}>
		<Tree.Item id="blood" title="Blood panel, March" icon={file} />
		<Tree.Item id="hormones" title="Hormone levels" icon={file} />
	</Tree.Item>
	<Tree.Item id="scans" title="Scans" icon={folder}>
		<Tree.Item id="ultrasound" title="Ultrasound, week 8" icon={file} />
	</Tree.Item>
	<Tree.Item id="consent" title="Consent form" icon={file} />
</Tree.Root>
