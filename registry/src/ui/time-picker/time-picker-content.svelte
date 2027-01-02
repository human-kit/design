<!--
	Where the wheels of a time picker show: the popover under the field, or a panel, a sheet or a
	dialog in the middle of the screen, closed by `Done`, as a wheel takes no single choice.
-->
<script lang="ts">
	import {
		TimePicker as TimePickerPrimitive,
		useTimePickerContext
	} from '@human-kit/ui/timepicker';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import { closeFromOutside, fieldName, labelledByOf } from '@registry/ui/picker-panel';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import { useLabels } from '@registry/lib/labels';
	import type { timePickerVariants } from './time-picker-variants';

	type Props = {
		presentation?: PickerPresentation;
		sheetTitle?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		doneLabel?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		/** What the popover hangs from. */
		anchor?: HTMLElement | null;
		styles: ReturnType<typeof timePickerVariants>;
		panelLabel?: string;
	};

	let {
		presentation = 'auto',
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		anchor,
		styles,
		panelLabel
	}: Props = $props();

	const ctx = useTimePickerContext();
	const labels = useLabels();

	const latch = presentationLatch<'popover' | 'dialog'>('popover');
	// `auto` keeps the popover on a phone too, beside the field it fills.
	const asked = $derived(presentation === 'auto' ? 'popover' : presentation);
	const mode = $derived(latch(ctx.open, asked));
	$effect(() => {
		PickerPanel.preload(asked);
	});

	// The panel's name, read as it opens and kept while it closes.
	let titled = '';
	const title = $derived.by(() => {
		if (!ctx.open) return titled;
		return (titled =
			sheetTitle ||
			fieldName(ariaLabel, labelledBy ?? labelledByOf(anchor)) ||
			panelLabel ||
			labels.time);
	});

	const firstWheel = (panel: HTMLElement) =>
		panel.querySelector<HTMLElement>('[role="spinbutton"]');
</script>

{#snippet wheels()}
	<div class={styles.wheels()}>
		<div class={styles.band()} aria-hidden="true"></div>
		<TimePickerPrimitive.Clock class={styles.clock()}>
			{#snippet column(col)}
				{#if col.type === 'minute' || col.type === 'second'}
					<span class={styles.separator()} aria-hidden="true">:</span>
				{/if}
				<TimePickerPrimitive.WheelColumn type={col.type} class={styles.column()}>
					{#snippet children(option, selected)}
						<TimePickerPrimitive.WheelItem
							type={col.type}
							{option}
							{selected}
							class={styles.item()}
						/>
					{/snippet}
				</TimePickerPrimitive.WheelColumn>
			{/snippet}
		</TimePickerPrimitive.Clock>
	</div>
{/snippet}

{#if mode === 'popover'}
	<TimePickerPrimitive.Popover
		anchorRef={anchor}
		offset={4}
		aria-label={panelLabel ?? labels.time}
		class={styles.popover()}
	>
		{@render wheels()}
	</TimePickerPrimitive.Popover>
{:else}
	<PickerPanel.Root
		form={mode}
		open={ctx.open}
		triggerRef={ctx.triggerRef}
		onClose={() => closeFromOutside(ctx.onOpenChange)}
		{title}
		done={doneLabel ?? labels.done}
		focus={firstWheel}
		class={dialogClass}
		{sheetClass}
		{backdrop}
		sheetProps={{ 'data-time-sheet': '' }}
	>
		<!-- A drag on a wheel turns it, and never pulls the sheet down. Rows and columns as large
		     as a thumb. -->
		<div
			data-hk-swipe-ignore=""
			class="touch:[--row-height:2.75rem] touch:[&_[role=spinbutton]]:w-16 flex justify-center px-(--panel-pad,0.25rem) pb-[calc(var(--panel-pad,0.25rem)+2px)]"
		>
			{@render wheels()}
		</div>
	</PickerPanel.Root>
{/if}
