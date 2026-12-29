<script lang="ts">
	import {
		Composer as ComposerPrimitive,
		type ComposerAttachment,
		type ComposerContext,
		type ComposerFileRejection,
		type ComposerValue
	} from '@human-kit/ui/composer';
	import { untrack, type ComponentProps } from 'svelte';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { getMentionStyle } from '@registry/ui/mention/mention-context';
	import Attachments from './composer-attachments.svelte';
	import { setComposerRow, setComposerStyle, type ComposerRow } from './composer-context';
	import { createKitSchema } from './composer-schema';
	import { getSendBlock } from './composer-send-block';
	import { composerVariants, type ComposerSize, type ComposerVariant } from './composer-variants';

	type Props = ComponentProps<typeof ComposerPrimitive.Root> & {
		variant?: ComposerVariant;
		size?: ComposerSize;
		/** Marks the value as refused: a red ring, and `aria-invalid` on the text. */
		invalid?: boolean;
		/**
		 * Docked at the foot of a phone's screen: while the text has the focus, the composer rides
		 * up above the on-screen keyboard, and its text never grows past 40% of what is left.
		 */
		docked?: boolean;
		/**
		 * Nodes and marks to leave out of the kit's schema, as `['image', 'codeBlock']`. Read once.
		 * Give `schema` instead for a schema of your own; its mention chips then draw bare.
		 */
		exclude?: string[];
	};

	let {
		variant = 'default',
		size = 'default',
		invalid = false,
		docked = false,
		exclude,
		schema,
		value = $bindable(),
		context = $bindable(),
		submitOn,
		onSubmit,
		onReject,
		onAttachmentsChange,
		onValueChange,
		element = $bindable(null),
		class: className,
		children: parts,
		...restProps
	}: Props = $props();

	// The kit's schema: every format, and a mention chip drawn with the Mention's own token, in the
	// tone its trigger has on the nearest `Mention.Root`. The chip carries its look in the markup the
	// schema writes, thus the server's paint and the editor's are the same.
	const mentionStyle = getMentionStyle();
	const kitSchema = untrack(
		() => schema ?? createKitSchema({ exclude, toneOf: (trigger) => mentionStyle.toneOf(trigger) })
	);

	let linking = $state(false);

	// The composer announces a file that it does not take, but shows nothing: the kit's line does,
	// until the text or the files change.
	let refused = $state<string[]>([]);
	let fileCount = 0;

	function reject(rejections: ComposerFileRejection[]) {
		// The files that it takes from the same paste or drop come right after this call.
		queueMicrotask(() => (refused = rejections.slice(0, 3).map(({ message }) => message)));
		onReject?.(rejections);
	}

	function filesChange(attachments: ComposerAttachment[]) {
		if (attachments.length > fileCount || attachments.length === 0) refused = [];
		fileCount = attachments.length;
		onAttachmentsChange?.(attachments);
	}

	function valueChange(next: ComposerValue) {
		refused = [];
		onValueChange?.(next);
	}

	const noteId = $props.id();
	// The `Composer.Attachments` among the parts.
	let fileRows = $state(0);

	setComposerStyle({
		noteId,
		showFiles() {
			untrack(() => fileRows++);
			return () => untrack(() => fileRows--);
		},
		get variant() {
			return variant;
		},
		get size() {
			return size;
		},
		get invalid() {
			return invalid;
		},
		openLink: null,
		get refused() {
			return refused;
		},
		get linking() {
			return linking;
		},
		set linking(value) {
			linking = value;
		}
	});

	const styles = $derived(composerVariants({ variant, size }));

	// Workaround for @human-kit/ui: `submit()` calls `onSubmit` for a blank text and while a file
	// uploads or has failed, and clearing then loses the file. Both the button and the key stop here.
	const send = $derived(
		onSubmit &&
			((detail: Parameters<typeof onSubmit>[0]) => {
				if (context && !getSendBlock(context as ComposerContext)) onSubmit(detail);
			})
	);

	// A phone's keyboard has no Shift+Enter, so there Enter starts a line and the button sends.
	let coarse = $state(false);
	$effect(() => {
		const query = matchMedia('(pointer: coarse)');
		const read = () => (coarse = query.matches);
		read();
		query.addEventListener('change', read);
		return () => query.removeEventListener('change', read);
	});

	// What is pressed between the buttons and on the files: not a place for the focus to go.
	const GAPS = [
		'[data-composer-root]',
		'[data-composer-bar]',
		'[data-composer-bar] > *',
		'[data-composer-attachments]',
		'[data-composer-attachments] *',
		'[data-composer-note]',
		'[data-composer-refused]',
		'[role=toolbar]',
		'[role=toolbar] > *'
	].join(', ');

	function keepFocus(event: MouseEvent) {
		const target = event.target as Element;
		if (target.matches('input, textarea, select, [contenteditable], [tabindex]:not(button)'))
			return;
		if (target.matches(GAPS)) event.preventDefault();
	}

	// Workaround for @human-kit/ui: only the text takes a dropped file; anywhere else in the box
	// the browser opens it, and the message is lost.
	function takes(event: DragEvent) {
		const composer = context as ComposerContext | undefined;
		return event.dataTransfer?.types.includes('Files') && composer?.canUpload ? composer : null;
	}

	function onDragover(event: DragEvent) {
		if (takes(event)) event.preventDefault();
	}

	function onDrop(event: DragEvent) {
		const composer = takes(event);
		// A drop on the text is the editor's, which has taken it already.
		if (!composer || event.defaultPrevented) return;
		event.preventDefault();
		composer.uploadFiles([...(event.dataTransfer?.files ?? [])]);
	}

	$effect(() => {
		const node = element;
		if (!node) return;
		node.addEventListener('mousedown', keepFocus);
		node.addEventListener('dragover', onDragover);
		node.addEventListener('drop', onDrop);
		return () => {
			node.removeEventListener('mousedown', keepFocus);
			node.removeEventListener('dragover', onDragover);
			node.removeEventListener('drop', onDrop);
		};
	});

	// The link editor of a button in no bar and no toolbar: a row of its own at the foot.
	const loose = $state<ComposerRow>({ editor: null, open: false, root: true });
	setComposerRow(loose);

	// The keyboard's room is read only while it can be up: while the text has the focus, or the
	// link's address does.
	const focused = $derived(linking || ((context as ComposerContext | undefined)?.focused ?? false));
	$effect(() => {
		if (docked && focused) return trackVisualViewport();
	});
</script>

<ComposerPrimitive.Root
	bind:value
	bind:context
	bind:element
	schema={kitSchema}
	submitOn={coarse && submitOn === 'enter' ? 'mod+enter' : submitOn}
	onSubmit={send}
	onReject={reject}
	onAttachmentsChange={filesChange}
	onValueChange={valueChange}
	class={styles.root({ class: className })}
	data-invalid={invalid || undefined}
	data-docked={docked || undefined}
	{...restProps}
>
	{#snippet children(composer)}
		{@render parts?.(composer)}
		<!-- A failed file holds Send back, and a refused one must be named: with no row of files
		     among the parts (`inline` needs none while all goes well), one comes up for them. -->
		{#if fileRows === 0 && (refused.length || composer.attachments.some((file) => file.status === 'error'))}
			<div data-composer-fallback="">
				<Attachments />
			</div>
		{/if}
		{#if loose.editor}
			<div data-open={loose.open || undefined} class={styles.loose()}>
				<div class="min-h-0 min-w-0 overflow-hidden">{@render loose.editor()}</div>
			</div>
		{/if}
	{/snippet}
</ComposerPrimitive.Root>
