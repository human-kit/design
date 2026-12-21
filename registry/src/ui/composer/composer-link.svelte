<script lang="ts">
	import { Composer as ComposerPrimitive, getComposerContext } from '@human-kit/ui/composer';
	import { flushSync, type Snippet } from 'svelte';
	import LinkIcon from '@lucide/svelte/icons/link';
	import CheckIcon from '@lucide/svelte/icons/check';
	import UnlinkIcon from '@lucide/svelte/icons/unlink';
	import XIcon from '@lucide/svelte/icons/x';
	import AlertIcon from '@lucide/svelte/icons/circle-alert';
	import * as Button from '@registry/ui/button';
	import { useLabels } from '@registry/lib/labels';
	import { getComposerRow, getComposerStyle } from './composer-context';
	import { composerControlClass, composerSlotClass, composerVariants } from './composer-variants';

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
	const row = getComposerRow();
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));

	let open = $state(false);
	// The editor is drawn from its first opening on, and then stays, to fade out as it closes.
	let used = $state(false);
	let href = $state('');
	let refused = $state(false);
	let input = $state<HTMLInputElement | null>(null);
	let panel = $state<HTMLElement | null>(null);
	// The link the editor opened on: it can then be removed.
	let editing = $state(false);

	function setOpen(next: boolean) {
		open = next;
		look.linking = next;
		if (row) row.open = next;
	}

	function show() {
		const link = composer.link;
		if (!link.canSet || !composer.editable) return;
		if (!open) {
			href = link.href ?? '';
			editing = link.active;
			refused = false;
			used = true;
			if (row) row.editor = editor;
			setOpen(true);
		}
		// At once, within the press: a phone keeps its keyboard up.
		flushSync();
		input?.focus({ preventScroll: true });
	}

	// Mod+K in the text opens this editor.
	look.openLink = show;
	$effect(() => () => {
		if (look.openLink === show) look.openLink = null;
		if (row?.editor === editor) {
			row.editor = null;
			row.open = false;
		}
		if (open) look.linking = false;
	});

	$effect(() => {
		if (open && !composer.editable) close(false);
	});

	/** Closes the editor; the text takes the focus back unless it has gone elsewhere. */
	function close(refocus = true) {
		if (!open) return;
		if (refocus) composer.focus();
		setOpen(false);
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
			input?.focus();
			return;
		}
		close();
	}

	function remove() {
		composer.removeLink();
		close();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			// The editor's alone: a dialog around the composer stays open.
			event.preventDefault();
			event.stopPropagation();
			close();
		} else if (event.key === 'Enter' && event.target === input && !event.isComposing) {
			event.preventDefault();
			save();
		}
	}

	function onFocusout(event: FocusEvent) {
		if (panel?.contains(event.relatedTarget as Node | null)) return;
		// A window that loses the focus keeps its active element: the editor waits for it.
		if (document.activeElement === event.target) return;
		close(false);
	}

	// A button of the composer keeps the focus where it is as it is pressed: close on the click.
	function onDocumentClick(event: MouseEvent) {
		if (!open || !panel) return;
		const target = event.target as Node;
		if (panel.contains(target)) return;
		if (panel.closest('[data-composer-root]')?.contains(target)) close();
	}
</script>

<svelte:document onclickcapture={onDocumentClick} />

<!--
	The link's editor takes the place of the row the button is in: the address, a check to save it
	(Enter too), the unlink button inside a link and a cross (Escape too). On a selection it links
	the text; in a link it changes or removes it; elsewhere it writes the address as its own text.
	The composer's frame shows the focus, so the address has no box of its own; a refused one turns
	red, with its glyph.
-->
{#snippet editor()}
	<!-- The keys and the focus of the parts inside, read once for all of them. -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		bind:this={panel}
		role="group"
		aria-label={labels.link}
		data-composer-link=""
		data-open={open || undefined}
		class={styles.link({ class: row ? undefined : 'relative p-0' })}
		onkeydowncapture={onKeydown}
		onfocusout={onFocusout}
		onmousedown={(event) => {
			// A press beside the address leaves the focus on it, on a phone its keyboard too.
			if (event.target !== input) event.preventDefault();
		}}
	>
		<span
			aria-hidden="true"
			class={composerSlotClass(
				look.size,
				`inline-flex shrink-0 items-center justify-center ${refused ? 'text-danger-ink' : 'text-ink-subtle'}`
			)}
		>
			{#if refused}<AlertIcon />{:else}<LinkIcon />{/if}
		</span>
		<input
			bind:this={input}
			type="url"
			inputmode="url"
			autocomplete="url"
			autocapitalize="off"
			spellcheck="false"
			placeholder="https://"
			aria-label={labels.linkAddress}
			aria-invalid={refused || undefined}
			class="text-ink placeholder:text-ink-subtle aria-invalid:text-danger-ink min-w-0 flex-1 self-stretch bg-transparent px-1 outline-hidden"
			bind:value={href}
			oninput={() => (refused = false)}
		/>
		<Button.Root
			variant="ghost"
			size="icon"
			class={composerSlotClass(look.size, href.trim() ? 'text-ink' : undefined)}
			aria-label={labels.saveLink}
			onclick={save}
		>
			<CheckIcon aria-hidden="true" />
		</Button.Root>
		{#if editing}
			<Button.Root
				variant="ghost"
				intent="danger"
				size="icon"
				class={composerSlotClass(look.size)}
				aria-label={labels.removeLink}
				onclick={remove}
			>
				<UnlinkIcon aria-hidden="true" />
			</Button.Root>
		{/if}
		<Button.Root
			variant="ghost"
			size="icon"
			class={composerSlotClass(look.size)}
			aria-label={labels.close}
			onclick={() => close()}
		>
			<XIcon aria-hidden="true" />
		</Button.Root>
	</div>
{/snippet}

<!-- Pressed while the caret is in a link. -->
<ComposerPrimitive.Button
	class={composerControlClass(look.size, className)}
	aria-label={ariaLabel ?? labels.link}
	aria-expanded={open}
	disabled={!composer.link.canSet}
	data-active={composer.link.active || undefined}
	onPress={show}
>
	{#if children}{@render children()}{:else}<LinkIcon aria-hidden="true" />{/if}
</ComposerPrimitive.Button>

<!-- A link button outside a bar and a toolbar has no row to take: its editor stands beside it. -->
{#if !row && used}{@render editor()}{/if}
