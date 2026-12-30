<script lang="ts">
	import { Composer as ComposerPrimitive, getComposerContext } from '@human-kit/ui/composer';
	import { flushSync, type Snippet } from 'svelte';
	import LinkIcon from '@lucide/svelte/icons/link';
	import CheckIcon from '@lucide/svelte/icons/check';
	import UnlinkIcon from '@lucide/svelte/icons/unlink';
	import XIcon from '@lucide/svelte/icons/x';
	import AlertIcon from '@lucide/svelte/icons/circle-alert';
	import * as Button from '@registry/ui/button';
	import { isComposing } from '@registry/lib/composition';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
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
	// The name `Composer.Content` paints.
	const HIGHLIGHT = 'human-kit-composer-link';
	// `human-kit.com/docs`, `www.clinica.com.ar:8080`: dotted labels with no scheme and no path
	// before them. A file's name (`guia.pdf`) is left as the relative address it may be.
	const DOMAIN = /^(?:[\p{L}\p{N}-]+\.)+(\p{L}{2,})(?::\d+)?(?:[/?#]\S*)?$/u;
	const FILE =
		/^(?:html?|php|aspx?|pdf|png|jpe?g|gif|svg|webp|txt|json|xml|csv|css|js|md|docx?|xlsx?|zip)$/i;

	let open = $state(false);
	let href = $state('');
	let refused = $state(false);
	let input = $state<HTMLInputElement | null>(null);
	let panel = $state<HTMLElement | null>(null);
	let trigger = $state<HTMLButtonElement | null>(null);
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
			// Drawn by its row from the first opening on, and kept there to fade out as it closes.
			if (row) row.editor = editor;
			setOpen(true);
		}
		// At once, within the press: a phone keeps its keyboard up.
		flushSync();
		input?.focus({ preventScroll: true });
	}

	// The native selection leaves the text as the address takes the focus, so what is being linked
	// is painted by a highlight: the selection, or the whole link the caret is in. It draws over
	// the text and changes nothing in the document. A browser without the API paints nothing.
	$effect(() => {
		const view = composer.view;
		if (!open || !view || typeof Highlight === 'undefined') return;
		const { from, to, empty } = composer.state.selection;
		const link = composer.link;
		const [start, end] = !empty ? [from, to] : link.active ? [link.from, link.to] : [from, from];
		if (start === end) return;
		const head = view.domAtPos(start, 1);
		const tail = view.domAtPos(end, -1);
		const range = document.createRange();
		range.setStart(head.node, head.offset);
		range.setEnd(tail.node, tail.offset);
		// One highlight for every composer of the page, each with its own range in it.
		const highlight = CSS.highlights.get(HIGHLIGHT) ?? new Highlight();
		CSS.highlights.set(HIGHLIGHT, highlight.add(range));
		return () => highlight.delete(range);
	});

	/**
	 * Says which sides of the address have more of it past them, for their fade, and keeps the
	 * caret clear of it.
	 */
	function cutEdges(node: HTMLInputElement) {
		const context = document.createElement('canvas').getContext('2d');
		let frame = 0;

		function measure() {
			const max = node.scrollWidth - node.clientWidth;
			const caretAt = node.selectionStart;
			if (context && max > 0 && document.activeElement === node && caretAt === node.selectionEnd) {
				const style = getComputedStyle(node);
				const fade = 1.25 * parseFloat(getComputedStyle(document.documentElement).fontSize);
				context.font = style.font;
				context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
				const caret =
					parseFloat(style.paddingLeft) +
					context.measureText(node.value.slice(0, caretAt ?? 0)).width -
					node.scrollLeft;
				const past = caret - (node.clientWidth - fade);
				if (past > 0) node.scrollLeft = Math.min(max, node.scrollLeft + past);
				else if (caret < fade) node.scrollLeft = Math.max(0, node.scrollLeft - (fade - caret));
			}
			node.toggleAttribute('data-cut-start', node.scrollLeft > 1);
			node.toggleAttribute('data-cut-end', node.scrollLeft < max - 1);
		}

		// After the browser has moved the text: it scrolls back to the start on blur, for one.
		function later() {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		}

		const events = ['input', 'scroll', 'keyup', 'pointerup', 'selectionchange', 'focus', 'blur'];
		for (const event of events) node.addEventListener(event, later);
		const resized = new ResizeObserver(later);
		resized.observe(node);
		return {
			destroy() {
				for (const event of events) node.removeEventListener(event, later);
				resized.disconnect();
				cancelAnimationFrame(frame);
			}
		};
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

	/** Without a scheme a domain would be stored as a relative address. */
	function withScheme(url: string) {
		const ending = DOMAIN.exec(url)?.[1];
		return ending && !FILE.test(ending) ? `https://${url}` : url;
	}

	function save() {
		const url = withScheme(href.trim());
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
			// The Escape of an input method cancels its composition, not the link.
			if (!isComposing(event)) close();
		} else if (event.key === 'Enter' && event.target === input && !isComposing(event)) {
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
		// The link button closes it on its own press.
		if (panel.contains(target) || trigger?.contains(target)) return;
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
		class={styles.link({ class: row?.root ? 'relative' : undefined })}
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
			use:cutEdges
			dir="ltr"
			type="url"
			inputmode="url"
			autocomplete="url"
			autocapitalize="off"
			spellcheck="false"
			placeholder="https://"
			aria-label={labels.linkAddress}
			aria-invalid={refused || undefined}
			class={styles.address()}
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

<!--
	Pressed while the caret is in a link. In a bar or a toolbar its row turns into the editor;
	elsewhere it stays in sight, pressed, and closes the editor on a second press. Straight under
	the composer it keeps the room that every button keeps from the frame.
-->
<ComposerPrimitive.Button
	bind:element={trigger}
	class={composerControlClass(
		look.size,
		cn(
			'data-linked:bg-hover data-linked:text-ink [[data-composer-root]>&]:m-(--composer-inset)',
			className
		)
	)}
	aria-label={ariaLabel ?? labels.link}
	aria-expanded={open}
	disabled={!composer.link.canSet}
	data-linked={composer.link.active || (open && row?.root) || undefined}
	onPress={() => (open ? close() : show())}
>
	{#if children}{@render children()}{:else}<LinkIcon aria-hidden="true" />{/if}
</ComposerPrimitive.Button>
