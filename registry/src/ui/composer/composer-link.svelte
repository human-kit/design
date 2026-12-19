<script lang="ts">
	import { Composer as ComposerPrimitive, getComposerContext } from '@human-kit/ui/composer';
	import type { Snippet } from 'svelte';
	import LinkIcon from '@lucide/svelte/icons/link';
	import * as Button from '@registry/ui/button';
	import * as Input from '@registry/ui/input';
	import * as Popover from '@registry/ui/popover';
	import { useLabels } from '@registry/lib/labels';
	import { getComposerStyle } from './composer-context';
	import { composerControlClass } from './composer-variants';

	type Props = {
		'aria-label'?: string;
		class?: string;
		/** The icon of the button. A link by default. */
		children?: Snippet;
	};

	let { 'aria-label': ariaLabel, class: className, children }: Props = $props();

	const labels = useLabels();
	const look = getComposerStyle();
	const composer = getComposerContext();
	const id = $props.id();

	let open = $state(false);
	let href = $state('');
	let refused = $state(false);
	let trigger = $state<HTMLButtonElement | null>(null);
	// The link the editor opened on: it can then be removed.
	let editing = $state(false);

	function show() {
		const link = composer.link;
		if (!link.canSet || !composer.editable) return;
		href = link.href ?? '';
		editing = link.active;
		refused = false;
		open = true;
	}

	// Mod+K in the text opens this editor.
	look.openLink = show;
	$effect(() => () => {
		if (look.openLink === show) look.openLink = null;
	});

	function close() {
		open = false;
		composer.focus();
	}

	function save() {
		const url = href.trim();
		if (!url) {
			if (editing) composer.removeLink();
			close();
			return;
		}
		// An unsafe address (`javascript:`) is refused, and the field says so.
		if (!composer.setLink(url)) {
			refused = true;
			return;
		}
		close();
	}

	function remove() {
		composer.removeLink();
		close();
	}
</script>

<!--
	The link button and its editor: a panel under the button with the address, Enter to save. On a
	selection it links the text; in a link it changes or removes it; elsewhere it writes the
	address as its own text. Pressed while the caret is in a link.
-->
<ComposerPrimitive.Button
	bind:element={trigger}
	class={composerControlClass(look.size, className)}
	aria-label={ariaLabel ?? labels.link}
	aria-haspopup="dialog"
	aria-expanded={open}
	disabled={!composer.link.canSet}
	data-active={composer.link.active || undefined}
	onPress={show}
>
	{#if children}{@render children()}{:else}<LinkIcon aria-hidden="true" />{/if}
</ComposerPrimitive.Button>

<Popover.Root bind:open triggerRef={trigger}>
	<Popover.Content aria-label={labels.link} class="w-80" placement="top-start">
		<form
			class="flex flex-col gap-2"
			onsubmit={(event) => {
				event.preventDefault();
				save();
			}}
		>
			<Input.Root
				id="{id}-href"
				type="url"
				inputmode="url"
				autocomplete="url"
				spellcheck="false"
				placeholder="https://"
				aria-label={labels.linkAddress}
				aria-invalid={refused || undefined}
				bind:value={href}
				oninput={() => (refused = false)}
			/>
			<div class="flex justify-end gap-2">
				{#if editing}
					<Button.Root type="button" variant="ghost" intent="danger" onclick={remove}>
						{labels.removeLink}
					</Button.Root>
				{/if}
				<Button.Root type="submit">{labels.saveLink}</Button.Root>
			</div>
		</form>
	</Popover.Content>
</Popover.Root>
