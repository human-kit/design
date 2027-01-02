<script lang="ts" generics="T extends object">
	import { transferListVariants } from './transfer-list-variants';
	import { isComposing } from '@registry/lib/composition';
	import { useLabels } from '@registry/lib/labels';
	import { TransferList as TransferListPrimitive } from '@human-kit/ui/transfer-list';
	import type { TransferListKey } from '@human-kit/ui/transfer-list';
	import Check from '@lucide/svelte/icons/check';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import Search from '@lucide/svelte/icons/search';
	import X from '@lucide/svelte/icons/x';
	import type { ComponentProps, Snippet } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import { markFits } from '@registry/lib/mark-fits';

	type RootProps = ComponentProps<typeof TransferListPrimitive.Root<T>>;

	type Props = Omit<RootProps, 'children' | 'items'> & {
		items: T[];
		/** The text of a row. The default reads `label`, then `name`. */
		getLabel?: (item: T) => string;
		/** Draw a row yourself; the default is its text. */
		row?: Snippet<[T]>;
		/** The name over the left list. */
		sourceLabel?: string;
		/** The name over the right list. */
		targetLabel?: string;
		/** What an empty list says. */
		emptyText?: string;
		/** Buttons to put the right list in order, for when the order is part of the answer. */
		reorder?: boolean;
		/** A search field at the head of each list. With a search on, "move all" moves the rows found. */
		searchable?: boolean;
		/** What a search that finds nothing says. */
		noMatchText?: string;
		/** Draws only the rows near the viewport in both lists, for thousands of rows. */
		virtualizer?: { rowHeight?: number; overscan?: number };
	};

	let {
		items,
		value = $bindable(),
		getKey = (item: T) => (item as { id: TransferListKey }).id,
		getLabel = (item: T) => {
			const named = item as { label?: string; name?: string };
			return named.label ?? named.name ?? String(getKey(item));
		},
		row,
		sourceLabel: sourceLabelProp,
		targetLabel: targetLabelProp,
		emptyText: emptyTextProp,
		reorder = false,
		searchable = true,
		noMatchText: noMatchTextProp,
		virtualizer,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const sourceLabel = $derived(sourceLabelProp ?? labels.available);
	const targetLabel = $derived(targetLabelProp ?? labels.selected);
	const emptyText = $derived(emptyTextProp ?? labels.nothingHere);
	const noMatchText = $derived(noMatchTextProp ?? labels.noMatches);

	const styles = transferListVariants();
	const moveButton = buttonVariants({ variant: 'outline', size: 'icon' });
	const orderButton = buttonVariants({ variant: 'ghost', size: 'icon-xs' });

	// The primitive writes a move back into `value`; before the first one it may only have a default.
	let sourceQuery = $state('');
	let targetQuery = $state('');

	// Case and accents set aside, so "garcia" finds "García".
	const fold = (text: string) =>
		text
			.normalize('NFD')
			.replace(/\p{Diacritic}/gu, '')
			.toLowerCase();
	function filterBy(query: string) {
		const needle = fold(query.trim());
		return needle ? (item: T) => fold(getLabel(item)).includes(needle) : undefined;
	}

	const targetCount = $derived((value ?? restProps.defaultValue ?? []).length);

	// The primitive passes no attachment on to its list, thus it is found from the panel.
	function markListFits(panel: HTMLElement) {
		const list = panel.querySelector<HTMLElement>('[role="listbox"]');
		return list ? markFits(list) : undefined;
	}
</script>

{#snippet rowContent(item: T)}
	<TransferListPrimitive.Item {item} class={styles.item()}>
		<span class={styles.label()}>
			{#if row}{@render row(item)}{:else}{getLabel(item)}{/if}
		</span>
		<span class={styles.checkSlot()} aria-hidden="true">
			<Check class={styles.check()} />
		</span>
	</TransferListPrimitive.Item>
{/snippet}

{#snippet emptySource()}
	<span class={styles.empty()}>{sourceQuery.trim() ? noMatchText : emptyText}</span>
{/snippet}

{#snippet emptyTarget()}
	<span class={styles.empty()}>{targetQuery.trim() ? noMatchText : emptyText}</span>
{/snippet}

{#snippet search(label: string, query: { get: () => string; set: (next: string) => void })}
	<!-- A label, so a press anywhere on the row lands in the input. -->
	<label class={styles.search()}>
		<Search class={styles.searchIcon()} aria-hidden="true" />
		<input
			type="search"
			class={styles.input()}
			placeholder={labels.search}
			aria-label={labels.searchIn(label)}
			bind:value={query.get, query.set}
			onkeydown={(event) => {
				if (event.key !== 'Escape' || !query.get()) return;
				event.preventDefault();
				// The Escape of an input method cancels its composition, not the search.
				if (!isComposing(event)) query.set('');
			}}
		/>
		<!-- Out of the tab order, as the search field's: Escape clears from the keyboard. -->
		<button
			type="button"
			tabindex={-1}
			class={[styles.clear(), !query.get() && 'invisible']}
			aria-label={labels.clearSearch}
			onclick={(event) => {
				query.set('');
				event.currentTarget.parentElement?.querySelector('input')?.focus();
			}}
		>
			<X aria-hidden="true" />
		</button>
	</label>
{/snippet}

<TransferListPrimitive.Root
	{items}
	{getKey}
	bind:value
	class={styles.root({ class: className })}
	{...restProps}
>
	<div class={styles.layout()}>
		<div class={styles.panel()} {@attach markListFits}>
			<div class={styles.header()}>
				<span class={styles.title()}>{sourceLabel}</span>
				<span class={styles.count()}>{items.length - targetCount}</span>
			</div>
			{#if searchable}
				{@render search(sourceLabel, {
					get: () => sourceQuery,
					set: (next) => (sourceQuery = next)
				})}
			{/if}
			<TransferListPrimitive.Source
				label={sourceLabel}
				class={styles.list({
					class: virtualizer && 'has-[[role=option][data-focus-visible]]:mask-none'
				})}
				filter={filterBy(sourceQuery)}
				emptyPlaceholder={emptySource}
				{virtualizer}
			>
				{#snippet children(item: T)}{@render rowContent(item)}{/snippet}
			</TransferListPrimitive.Source>
		</div>

		<div class={styles.moves()}>
			<TransferListPrimitive.MoveSelected to="target" class={moveButton}>
				<ChevronRight class={styles.icon()} aria-hidden="true" />
			</TransferListPrimitive.MoveSelected>
			<TransferListPrimitive.MoveAll to="target" class={moveButton}>
				<ChevronsRight class={styles.icon()} aria-hidden="true" />
			</TransferListPrimitive.MoveAll>
			<TransferListPrimitive.MoveAll to="source" class={moveButton}>
				<ChevronsLeft class={styles.icon()} aria-hidden="true" />
			</TransferListPrimitive.MoveAll>
			<TransferListPrimitive.MoveSelected to="source" class={moveButton}>
				<ChevronLeft class={styles.icon()} aria-hidden="true" />
			</TransferListPrimitive.MoveSelected>
		</div>

		<div class={styles.panel()} {@attach markListFits}>
			<div class={styles.header()}>
				<span class={styles.title()}>{targetLabel}</span>
				<span class={styles.count()}>{targetCount}</span>
				{#if reorder}
					<!-- A panel's room from the card's side, not the header's 8px: in the corner, the
				     buttons' curve runs parallel to the card's. -->
					<span class="-me-1 flex shrink-0 items-center">
						<TransferListPrimitive.MoveUp class={orderButton}>
							<ArrowUp aria-hidden="true" />
						</TransferListPrimitive.MoveUp>
						<TransferListPrimitive.MoveDown class={orderButton}>
							<ArrowDown aria-hidden="true" />
						</TransferListPrimitive.MoveDown>
					</span>
				{/if}
			</div>
			{#if searchable}
				{@render search(targetLabel, {
					get: () => targetQuery,
					set: (next) => (targetQuery = next)
				})}
			{/if}
			<TransferListPrimitive.Target
				label={targetLabel}
				class={styles.list({
					class: virtualizer && 'has-[[role=option][data-focus-visible]]:mask-none'
				})}
				filter={filterBy(targetQuery)}
				emptyPlaceholder={emptyTarget}
				{virtualizer}
			>
				{#snippet children(item: T)}{@render rowContent(item)}{/snippet}
			</TransferListPrimitive.Target>
		</div>
	</div>

	<TransferListPrimitive.Status />
</TransferListPrimitive.Root>
