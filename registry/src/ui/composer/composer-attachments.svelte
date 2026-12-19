<script lang="ts">
	import { Composer as ComposerPrimitive, type ComposerAttachment } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import X from '@lucide/svelte/icons/x';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import * as Button from '@registry/ui/button';
	import { formatSize } from '@registry/ui/dropzone/dropzone-files-variants';
	import { useLabels } from '@registry/lib/labels';
	import { middleTruncate, splitMiddle } from '@registry/lib/middle-truncate';
	import { cn } from '@registry/lib/utils';
	import { getComposerStyle } from './composer-context';
	import { composerVariants } from './composer-variants';

	type Props = Omit<ComponentProps<typeof ComposerPrimitive.Attachments>, 'children'>;

	let {
		class: className,
		element = $bindable(null),
		'aria-label': ariaLabel,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const look = getComposerStyle();
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));

	function detail(file: ComposerAttachment) {
		if (file.status === 'error') return labels.uploadFailed;
		if (file.status === 'uploading') return `${Math.round(file.progress * 100)}%`;
		return formatSize(file.size);
	}
</script>

<!--
	The files of the message, a row of tiles under the text that scrolls sideways: the picture, the
	name cut in the middle so its extension shows, the size, and a cross. While a file uploads, its
	share sent fills a line along the tile's foot and stands in for the size; a failed one offers
	to try again.
-->
<ComposerPrimitive.Attachments
	bind:element
	class={styles.attachments({ class: className })}
	aria-label={ariaLabel ?? labels.attachments}
	role="list"
	{...restProps}
>
	{#snippet children({ attachments, remove, retry })}
		{#each attachments as file (file.id)}
			{@const { head, tail } = splitMiddle(file.name)}
			<div
				role="listitem"
				class={styles.attachment()}
				data-status={file.status}
				data-error={file.status === 'error' || undefined}
			>
				{#if file.previewUrl}
					<img src={file.previewUrl} alt="" class={styles.thumb()} draggable="false" />
				{:else}
					<span class={styles.thumb()} aria-hidden="true"></span>
				{/if}
				<span class={styles.meta()}>
					<span class={cn(middleTruncate.root, styles.name())} title={file.name}>
						<span class="sr-only">{file.name}</span>
						<span class={middleTruncate.visual} aria-hidden="true"
							><span class={middleTruncate.head}>{head}</span><span class={middleTruncate.tail}
								>{tail}</span
							></span
						>
					</span>
					<span class={styles.detail()} aria-live={file.status === 'error' ? 'polite' : undefined}
						>{detail(file)}</span
					>
				</span>
				{#if file.status === 'error'}
					<Button.Root
						variant="ghost"
						size="icon-xs"
						aria-label={labels.retryUpload(file.name)}
						onclick={() => retry(file.id)}
					>
						<RotateCw aria-hidden="true" />
					</Button.Root>
				{/if}
				<Button.Root
					variant="ghost"
					size="icon-xs"
					aria-label={labels.removeFile(file.name)}
					onclick={() => remove(file.id)}
				>
					<X aria-hidden="true" />
				</Button.Root>
				{#if file.status === 'uploading'}
					<span
						class={styles.progress()}
						style="scale: {file.progress} 1"
						role="progressbar"
						aria-label={labels.uploading(file.name)}
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={Math.round(file.progress * 100)}
					></span>
				{/if}
			</div>
		{/each}
	{/snippet}
</ComposerPrimitive.Attachments>
