<!--
	Actions as icons, as many as the bar has room for; the rest go to a menu behind "more", never
	to a second row. The server renders them all, and the bar scrolls until the page has measured.
-->
<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import { makeRoom } from '@registry/lib/motion';
	import * as Button from '@registry/ui/button';
	import * as Menu from '@registry/ui/menu';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import type { Component } from 'svelte';

	export type ToolbarAction = {
		label: string;
		icon: Component<Record<string, unknown>>;
		onAction?: () => void;
		disabled?: boolean;
		intent?: 'neutral' | 'danger';
	};

	type Props = {
		actions: ToolbarAction[];
		size?: 'icon-sm' | 'icon' | 'icon-lg';
		/** The name of the button that holds the rest. */
		moreLabel?: string;
	};

	let { actions, size = 'icon', moreLabel }: Props = $props();

	const labels = useLabels();
	let box = $state<HTMLElement>();
	let room = $state(Infinity);
	// One place of the row is the button of the rest.
	const shown = $derived(room >= actions.length ? actions.length : Math.max(0, room - 1));
	const rest = $derived(actions.slice(shown));

	$effect(() => {
		const row = box;
		const bar = row?.closest<HTMLElement>('[role="toolbar"]');
		const around = bar?.parentElement;
		if (!row || !bar || !around || bar.getAttribute('aria-orientation') === 'vertical') return;
		const fit = () => {
			const one = row.querySelector('button');
			if (!one) return;
			const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
			const style = getComputedStyle(around);
			const width =
				around.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
			room = Math.floor((width - others() + gap) / (one.offsetWidth + gap));
		};
		// What the bar holds besides these, at the width it is going to have: a group that is
		// opening or shutting counts as open or shut from the first frame.
		const others = () => {
			const style = getComputedStyle(bar);
			const between = parseFloat(style.columnGap) || 0;
			let sum =
				parseFloat(style.paddingLeft) +
				parseFloat(style.paddingRight) +
				parseFloat(style.borderLeftWidth) +
				parseFloat(style.borderRightWidth);
			for (const held of bar.children) {
				// A set of tabs or toggles stands in a box with no box of its own.
				const child = getComputedStyle(held).display === 'contents' ? held.firstElementChild : held;
				if (!(child instanceof HTMLElement) || child.contains(row)) continue;
				if (child.hasAttribute('data-collapsed') || !child.offsetParent) continue;
				const inside = child.hasAttribute('data-toolbar-collapsible')
					? content(child.firstElementChild)
					: outer(child);
				sum += inside + between;
			}
			return sum;
		};
		// A clipping row reports the width it is cut to, so add up what is in it.
		const content = (line: Element | null) => {
			const items = [...(line?.children ?? [])].filter(
				(item): item is HTMLElement =>
					item instanceof HTMLElement && getComputedStyle(item).position !== 'absolute'
			);
			const between = line ? parseFloat(getComputedStyle(line).columnGap) || 0 : 0;
			return items.reduce((sum, item) => sum + outer(item) + between, -between);
		};
		// With its margins: a separator stands in far more than its line.
		const outer = (item: HTMLElement) => {
			const { marginLeft, marginRight } = getComputedStyle(item);
			return item.offsetWidth + parseFloat(marginLeft) + parseFloat(marginRight);
		};
		const sized = new ResizeObserver(fit);
		sized.observe(around);
		const changed = new MutationObserver(fit);
		changed.observe(bar, { attributes: true, attributeFilter: ['data-collapsed'], subtree: true });
		return () => {
			sized.disconnect();
			changed.disconnect();
		};
	});
</script>

<div bind:this={box} class="flex items-center gap-0.5" {@attach makeRoom()}>
	{#each actions.slice(0, shown) as action (action.label)}
		<Button.Root
			variant="ghost"
			{size}
			intent={action.intent}
			aria-label={action.label}
			disabled={action.disabled}
			onclick={action.onAction}
		>
			<action.icon />
		</Button.Root>
	{/each}
	{#if rest.length}
		<Menu.Root>
			<Menu.Trigger
				variant="ghost"
				{size}
				aria-label={moreLabel ?? labels.moreActions}
				class="animate-in zoom-in-75 fade-in-0 motion-reduce:animate-none"
			>
				<Ellipsis aria-hidden="true" />
			</Menu.Trigger>
			<Menu.Content placement="bottom-end">
				{#each rest as action (action.label)}
					<Menu.Item
						icon={action.icon}
						intent={action.intent}
						disabled={action.disabled}
						onAction={action.onAction}
					>
						{action.label}
					</Menu.Item>
				{/each}
			</Menu.Content>
		</Menu.Root>
	{/if}
</div>
