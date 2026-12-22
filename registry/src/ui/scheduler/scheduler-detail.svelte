<script lang="ts">
	import type { SchedulerEvent } from './types';
	import { badgeDotClass } from '@registry/ui/badge/badge-variants';
	import * as Drawer from '@registry/ui/drawer';
	import * as Popover from '@registry/ui/popover';
	import type { Snippet } from 'svelte';

	// An event opened: a sheet from the bottom on a phone, a panel beside the event elsewhere.
	type Props = {
		open: boolean;
		event: SchedulerEvent;
		element: HTMLElement;
		sheet: boolean;
		timeZone?: string;
		locale?: string;
		children: Snippet<[{ event: SchedulerEvent; close: () => void }]>;
	};

	let {
		open = $bindable(),
		event,
		element,
		sheet,
		timeZone,
		locale,
		children
	}: Props = $props();

	const allDay = $derived(event.start.length === 10);
	const format = (options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(locale, { ...options, timeZone: allDay ? 'UTC' : timeZone });
	const day = $derived.by(() => {
		const dates = format({ weekday: 'long', month: 'long', day: 'numeric' });
		const start = new Date(event.start);
		return dates.formatRange(start, allDay ? new Date(event.end) : start);
	});
	const time = $derived(
		allDay
			? undefined
			: format({ hour: 'numeric', minute: '2-digit' }).formatRange(
					new Date(event.start),
					new Date(event.end)
				)
	);
	const close = () => (open = false);
</script>

{#snippet mark()}
	<span
		class="w-1 shrink-0 self-stretch rounded-full {badgeDotClass(event.tone ?? 'blue')}"
		aria-hidden="true"
	></span>
{/snippet}

{#snippet when()}
	<span class="block first-letter:uppercase">{day}</span>
	{#if time}<span class="block tabular-nums">{time}</span>{/if}
{/snippet}

{#if sheet}
	<Drawer.Root bind:open side="bottom">
		<Drawer.Content side="bottom" data-scheduler-detail>
			<Drawer.Header>
				<div class="flex gap-3 pe-8">
					{@render mark()}
					<div class="min-w-0">
						<Drawer.Title>{event.title}</Drawer.Title>
						<Drawer.Description>{@render when()}</Drawer.Description>
					</div>
				</div>
			</Drawer.Header>
			<Drawer.Body>{@render children({ event, close })}</Drawer.Body>
		</Drawer.Content>
	</Drawer.Root>
{:else}
	<Popover.Root bind:open triggerRef={element}>
		<Popover.Content
			placement="right-start"
			offset={8}
			class="data-entering:zoom-in-90 data-exiting:zoom-out-95 data-entering:animation-duration-[260ms] data-entering:ease-(--ease-spring) motion-reduce:data-entering:zoom-in-100"
			data-scheduler-detail
		>
			<div class="flex gap-2.5">
				{@render mark()}
				<Popover.Header class="min-w-0">
					<Popover.Title>{event.title}</Popover.Title>
					<Popover.Description>{@render when()}</Popover.Description>
				</Popover.Header>
			</div>
			{@render children({ event, close })}
		</Popover.Content>
	</Popover.Root>
{/if}
