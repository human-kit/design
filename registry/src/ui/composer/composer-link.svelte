<script lang="ts">
	import { Composer as ComposerPrimitive, getComposerContext } from '@human-kit/ui/composer';
	import { tick, type Snippet } from 'svelte';
	import LinkIcon from '@lucide/svelte/icons/link';
	import CheckIcon from '@lucide/svelte/icons/check';
	import UnlinkIcon from '@lucide/svelte/icons/unlink';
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
	// The panel is anchored to the composer's box, not to the button: it stands as wide as the
	// composer and above it, so it never covers the text being linked or leaves the page's gutter.
	let anchor = $state<HTMLElement | null>(null);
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

	// The focus goes back to the text once the panel has let go of it: the panel holds the focus
	// until the close has been applied, and a focus set before would be pulled back into it.
	async function giveBackFocus() {
		await tick();
		composer.focus();
	}

	function close() {
		open = false;
		giveBackFocus();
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
	The link button and its editor: one row under the composer's top edge with the address and a
	check to save it, Enter too. On a selection it links the text; in a link it changes or removes
	it (the unlink button); elsewhere it writes the address as its own text. Pressed while the caret
	is in a link.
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

<!-- The popover's anchor: the composer's whole box, as this sits inside its `relative` root. -->
<span bind:this={anchor} aria-hidden="true" class="pointer-events-none absolute inset-0"></span>

<!--
	The panel is the kit's own, with the room of a menu's: 4px (`--panel-pad`) around one row of the
	default size, so the field's corner is the panel's less that room, on a mouse and on touch. The
	row is as tall as a button, 26px (40 on touch), and the panel as wide as the composer, to 22rem.
-->
<Popover.Root
	bind:open
	triggerRef={anchor ?? trigger}
	onOpenChange={(isOpen, details) => {
		// Escape gives the text its focus back; a press or a focus elsewhere keeps where it went.
		if (!isOpen && details.reason === 'escape-key') giveBackFocus();
	}}
>
	<Popover.Content
		aria-label={labels.link}
		class="w-[min(var(--trigger-width,20rem),22rem)] gap-0 p-[var(--panel-pad,0.25rem)]"
		placement="top-start"
	>
		<form
			class="flex items-center gap-1"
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
				variant="filled"
				class="flex-1"
				placeholder="https://"
				aria-label={labels.linkAddress}
				aria-invalid={refused || undefined}
				bind:value={href}
				oninput={() => (refused = false)}
			/>
			{#if editing}
				<Button.Root
					type="button"
					variant="ghost"
					intent="danger"
					size="icon"
					aria-label={labels.removeLink}
					onclick={remove}
				>
					<UnlinkIcon aria-hidden="true" />
				</Button.Root>
			{/if}
			<Button.Root type="submit" size="icon" aria-label={labels.saveLink}>
				<CheckIcon aria-hidden="true" />
			</Button.Root>
		</form>
	</Popover.Content>
</Popover.Root>
