<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Progress from '@registry/ui/progress';
	import FileText from '@lucide/svelte/icons/file-text';

	const files = [
		{ name: 'Ultrasound, week 12.pdf', value: 100 },
		{ name: 'Blood panel, March.pdf', value: 62 },
		{ name: 'Consent form, signed.pdf', value: null }
	];
</script>

<div class="bg-surface w-80 rounded-[var(--panel-radius,0.75rem)] py-1 shadow-sm">
	<div class="flex h-8 items-center justify-between gap-2 ps-3 pe-1">
		<span class="text-small text-ink-muted font-medium">Uploading 3 files</span>
		<Button.Root variant="ghost" size="sm">Cancel</Button.Root>
	</div>
	{#each files as file (file.name)}
		<div class="text-body flex h-8 items-center gap-2 px-3">
			<FileText class="text-ink-subtle size-4 shrink-0" aria-hidden="true" />
			<span class="text-ink min-w-0 flex-1 truncate">{file.name}</span>
			<Progress.Circle
				aria-label={file.name}
				value={file.value}
				size="sm"
				tone={file.value === 100 ? 'success' : 'primary'}
			/>
		</div>
	{/each}
</div>
