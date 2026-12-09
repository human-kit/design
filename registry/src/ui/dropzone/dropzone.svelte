<script lang="ts">
	import { dropzoneVariants, type DropzoneVariant } from './dropzone-variants';
	import { cn } from '@registry/lib/utils';
	import { Dropzone as DropzonePrimitive } from '@human-kit/ui/dropzone';
	import FileUp from '@lucide/svelte/icons/file-up';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof DropzonePrimitive> & {
		variant?: DropzoneVariant;
		/** The line that says what to do. */
		title?: string;
		/** A quieter line under it: the kinds of file, the size it takes. */
		hint?: string;
	};

	let {
		variant = 'outline',
		title = 'Drop files here, or click to choose',
		hint,
		class: className,
		children: content,
		...restProps
	}: Props = $props();

	const styles = $derived(dropzoneVariants({ variant }));
</script>

<!-- Give it `children` to draw your own content; the snippet gets `dragging` and the rest. -->
<DropzonePrimitive class={cn(styles.root(), className)} {...restProps}>
	{#snippet children(state)}
		{#if content}
			{@render content(state)}
		{:else}
			<span class={styles.tile()} aria-hidden="true"><FileUp class={styles.icon()} /></span>
			<span class={styles.text()}>
				<span class={styles.title()}>{title}</span>
				{#if hint}
					<span class={styles.hint()}>{hint}</span>
				{/if}
			</span>
		{/if}
	{/snippet}
</DropzonePrimitive>
