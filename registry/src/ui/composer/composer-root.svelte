<script lang="ts">
	import { Composer as ComposerPrimitive, type ComposerContext } from '@human-kit/ui/composer';
	import { untrack, type ComponentProps } from 'svelte';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { getMentionStyle } from '@registry/ui/mention/mention-context';
	import { setComposerRow, setComposerStyle, type ComposerRow } from './composer-context';
	import { createKitSchema } from './composer-schema';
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

	setComposerStyle({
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
		get linking() {
			return linking;
		},
		set linking(value) {
			linking = value;
		}
	});

	const styles = $derived(composerVariants({ variant, size }));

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
	class={styles.root({ class: className })}
	data-invalid={invalid || undefined}
	data-docked={docked || undefined}
	{...restProps}
>
	{#snippet children(composer)}
		{@render parts?.(composer)}
		{#if loose.editor}
			<div data-open={loose.open || undefined} class={styles.loose()}>
				<div class="min-h-0 min-w-0 overflow-hidden">{@render loose.editor()}</div>
			</div>
		{/if}
	{/snippet}
</ComposerPrimitive.Root>
