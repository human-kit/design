<script lang="ts">
	import { getSchedulerShell } from './context';
	import { schedulerVariants } from './scheduler-variants';
	import { cn } from '@registry/lib/utils';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';
	import { onMount } from 'svelte';
	import { readable } from 'svelte/store';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.Heading>, 'class'> & {
		class?: string;
	};

	let { class: className, ...restProps }: Props = $props();

	const styles = schedulerVariants();
	const shell = getSchedulerShell();
	const locale = getLocaleContext()?.locale ?? readable(undefined);

	let mounted = $state(false);
	onMount(() => (mounted = true));

	// A full date, or a list's range, takes a row of its own on a phone. Without `date` and `timeZone`
	// only the browser knows which day is today.
	const short = $derived.by(() => {
		const { view, date, timeZone } = shell();
		if (view !== 'day' && view !== 'agenda') return undefined;
		const day =
			date?.toString() ??
			(timeZone || mounted
				? new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())
				: undefined);
		if (!day) return undefined;
		// The list says its days itself: on a phone its title only needs the month it starts in.
		const parts: Intl.DateTimeFormatOptions =
			view === 'agenda'
				? { month: 'long', year: 'numeric' }
				: { weekday: 'short', month: 'short', day: 'numeric' };
		return new Intl.DateTimeFormat($locale, {
			...parts,
			timeZone: 'UTC'
		}).format(new Date(day));
	});
</script>

<!-- A screen reader keeps the full date, which the primitive announces on each change. -->
<SchedulerPrimitive.Heading
	class={styles.heading({ class: cn(short && '@max-md/toolbar:sr-only', className) })}
	{...restProps}
/>
{#if short}
	<span
		class={styles.heading({ class: cn('hidden @max-md/toolbar:block', className) })}
		aria-hidden="true"
		data-scheduler-short-heading
	>
		{short}
	</span>
{/if}
