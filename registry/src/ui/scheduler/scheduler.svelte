<script lang="ts" generics="T extends SchedulerEvent = SchedulerEvent">
	import { setSchedulerClasses, setSchedulerDates } from './context';
	import Event from './scheduler-event.svelte';
	import { schedulerClasses, schedulerVariants, type SchedulerVariant } from './scheduler-variants';
	import type { SchedulerEvent } from './types';
	import { cn } from '@registry/lib/utils';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { SchedulerClasses, SchedulerRootProps } from '@human-kit/ui/scheduler';

	type Props = Omit<SchedulerRootProps<T>, 'class' | 'classes'> & {
		class?: string;
		classes?: SchedulerClasses;
		variant?: SchedulerVariant;
	};

	let {
		variant = 'outline',
		class: className,
		classes,
		event: eventSnippet,
		children,
		events = $bindable([]),
		date = $bindable(),
		view = $bindable('week'),
		element = $bindable(null),
		...restProps
	}: Props = $props();

	setSchedulerClasses(() => classes);
	setSchedulerDates(() => ({ view, date, timeZone: restProps.timeZone }));

	// The primitive joins classes without merging them, so a consumer's are merged here.
	const merged = $derived.by(() => {
		const result: Record<string, string> = {};
		const own = classes as Record<string, string | undefined> | undefined;
		for (const [key, value] of Object.entries(schedulerClasses)) {
			result[key] = cn(value, own?.[key]);
		}
		return result;
	});
	const styles = $derived(schedulerVariants({ variant }));
</script>

<SchedulerPrimitive.Root
	bind:events
	bind:date
	bind:view
	bind:element
	class={styles.root({ class: className })}
	classes={merged}
	{...restProps}
>
	{@render children?.()}
	{#snippet event(item)}
		{#if eventSnippet}
			{@render eventSnippet(item)}
		{:else}
			<Event {item} />
		{/if}
	{/snippet}
</SchedulerPrimitive.Root>
