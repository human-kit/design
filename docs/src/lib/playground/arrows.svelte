<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import * as Button from '@registry/ui/button';
	import { optionLabel, propTitle, type Control } from './types';

	/**
	 * A choice walked through in order, one option back or forward a press: the step of a
	 * stepper, the page of a list. The value sits between the arrows, as wide as the longest
	 * option, so the arrows stay under the pointer while it changes; at either end the arrow
	 * that would leave the list is off.
	 */
	let {
		control,
		value = $bindable(),
		class: className
	}: {
		control: Extract<Control, { type: 'choice' }>;
		value: string;
		class?: string;
	} = $props();

	const at = $derived(control.options.indexOf(value));
	const go = (by: number) => {
		const next = control.options[at + by];
		if (next !== undefined) value = next;
	};
	const name = $derived(propTitle(control.name));
</script>

<div class="flex items-center {className}" role="group" aria-label={name}>
	<Button.Root
		variant="ghost"
		size="icon"
		class="rounded-lg"
		aria-label="Previous"
		disabled={at <= 0}
		onclick={() => go(-1)}
	>
		<ChevronLeft />
	</Button.Root>
	<!-- Every option laid in the same cell, all but the value unseen: the cell is the widest. It
	     grows to a caption wider than the arrows, so the last arrow ends where the column does. -->
	<span
		class="text-small text-ink-muted grid grow px-0.5 text-center font-medium"
		aria-live="polite"
	>
		{#each control.options as option (option)}
			<span
				class="col-start-1 row-start-1 whitespace-nowrap {option === value ? '' : 'invisible'}"
				aria-hidden={option === value ? undefined : 'true'}>{optionLabel(control, option)}</span
			>
		{/each}
	</span>
	<Button.Root
		variant="ghost"
		size="icon"
		class="rounded-lg"
		aria-label="Next"
		disabled={at >= control.options.length - 1}
		onclick={() => go(1)}
	>
		<ChevronRight />
	</Button.Root>
</div>
