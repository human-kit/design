<script lang="ts">
	import {
		Composer as ComposerPrimitive,
		getComposerContext,
		type ComposerAttachment
	} from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import X from '@lucide/svelte/icons/x';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import * as Button from '@registry/ui/button';
	import { formatSize } from '@registry/ui/dropzone/dropzone-files-variants';
	import { useLabels } from '@registry/lib/labels';
	import { fitMiddle, middleTruncate, splitMiddle } from '@registry/lib/middle-truncate';
	import { cn } from '@registry/lib/utils';
	import { getComposerStyle } from './composer-context';
	import { cutRow } from './composer-scroll';
	import { getSendBlock } from './composer-send-block';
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
	const composer = getComposerContext();

	$effect(() => {
		if (element) return cutRow(element);
	});

	$effect(() => {
		if (element && !element.closest('[data-composer-fallback]')) return look.showFiles?.();
	});

	// A failure is said at once; an upload only once it has taken a moment, so a quick one does
	// not make the box jump.
	const block = $derived(getSendBlock(composer));
	const uploading = $derived(block === 'uploading');
	let slow = $state(false);
	$effect(() => {
		if (!uploading) return;
		const timer = setTimeout(() => (slow = true), 400);
		return () => {
			clearTimeout(timer);
			slow = false;
		};
	});
	const note = $derived(
		block === 'failed' ? labels.sendNeedsRetry : slow ? labels.sendAfterUpload : undefined
	);

	// The button pressed leaves with its tile (a retry with the failure): the focus it had, from
	// the keyboard, moves first to a button that stays, or to the text.
	function leave(event: Event, tile: 'own' | 'other') {
		const item = (event.currentTarget as Element).closest('[role=listitem]');
		if (!item?.contains(document.activeElement)) return;
		const next = tile === 'own' ? item : (item.nextElementSibling ?? item.previousElementSibling);
		const button = next?.querySelector<HTMLElement>('[data-composer-remove]');
		if (button) button.focus();
		else composer.focus();
	}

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
						<span
							class={middleTruncate.visual}
							dir="auto"
							aria-hidden="true"
							{@attach fitMiddle(file.name)}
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
						onclick={(event: MouseEvent) => {
							leave(event, 'own');
							retry(file.id);
						}}
					>
						<RotateCw aria-hidden="true" />
					</Button.Root>
				{/if}
				<Button.Root
					variant="ghost"
					size="icon-xs"
					aria-label={labels.removeFile(file.name)}
					data-composer-remove=""
					onclick={(event: MouseEvent) => {
						leave(event, 'other');
						remove(file.id);
					}}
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
<!-- Always there, so a screen reader hears what appears in it. -->
<p
	id={look.noteId}
	role="status"
	class={note ? styles.note() : 'sr-only'}
	data-composer-note=""
	data-failed={block === 'failed' || undefined}
>
	{note}
</p>
<!-- Not a live region: the composer has announced it. -->
{#if look.refused?.length}
	<p class={styles.note()} data-composer-refused="" data-failed="">{look.refused.join(' ')}</p>
{/if}
