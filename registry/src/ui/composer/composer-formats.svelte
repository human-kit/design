<script lang="ts">
	import { getComposerContext } from '@human-kit/ui/composer';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Strikethrough from '@lucide/svelte/icons/strikethrough';
	import Code from '@lucide/svelte/icons/code';
	import List from '@lucide/svelte/icons/list';
	import ListOrdered from '@lucide/svelte/icons/list-ordered';
	import TextQuote from '@lucide/svelte/icons/text-quote';
	import SquareCode from '@lucide/svelte/icons/square-code';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import { useLabels } from '@registry/lib/labels';
	import Toggle from './composer-toggle.svelte';
	import Button from './composer-button.svelte';
	import Link from './composer-link.svelte';
	import Separator from './composer-separator.svelte';

	type Props = {
		/** Undo and redo at the end. A phone has its own, in the keyboard's bar. */
		history?: boolean;
	};

	let { history = false }: Props = $props();

	const labels = useLabels();
	// A format the schema leaves out has no button.
	const schema = getComposerContext().schema;
	const has = (name: string) => Boolean(schema.marks[name] ?? schema.nodes[name]);
	const blocks = ['bulletList', 'orderedList', 'blockquote', 'codeBlock'].some(has);
</script>

<!--
	The toolbar's buttons in the kit's order: the marks and the link, then the blocks, then the
	history. Put it in a `Composer.Toolbar`, or write the toggles one by one for a set of your own.
-->
{#if has('bold')}<Toggle mark="bold" aria-label={labels.bold}><Bold aria-hidden="true" /></Toggle
	>{/if}
{#if has('italic')}<Toggle mark="italic" aria-label={labels.italic}
		><Italic aria-hidden="true" /></Toggle
	>{/if}
{#if has('strike')}<Toggle mark="strike" aria-label={labels.strikethrough}
		><Strikethrough aria-hidden="true" /></Toggle
	>{/if}
{#if has('code')}<Toggle mark="code" aria-label={labels.inlineCode}
		><Code aria-hidden="true" /></Toggle
	>{/if}
{#if has('link')}<Link />{/if}
{#if blocks}<Separator />{/if}
{#if has('bulletList')}<Toggle node="bulletList" aria-label={labels.bulletList}
		><List aria-hidden="true" /></Toggle
	>{/if}
{#if has('orderedList')}<Toggle node="orderedList" aria-label={labels.numberedList}
		><ListOrdered aria-hidden="true" /></Toggle
	>{/if}
{#if has('blockquote')}<Toggle node="blockquote" aria-label={labels.quote}
		><TextQuote aria-hidden="true" /></Toggle
	>{/if}
{#if has('codeBlock')}<Toggle node="codeBlock" aria-label={labels.codeBlock}
		><SquareCode aria-hidden="true" /></Toggle
	>{/if}
{#if history}
	<Separator />
	<Button command="undo" aria-label={labels.undo}><Undo aria-hidden="true" /></Button>
	<Button command="redo" aria-label={labels.redo}><Redo aria-hidden="true" /></Button>
{/if}
