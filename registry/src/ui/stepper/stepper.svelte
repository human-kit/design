<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';

	/**
	 * The steps of a process and where it stands: the ones done carry a tick in the kit's
	 * primary, as a checked box does; the current one is ringed in it; the ones ahead are plain.
	 * It shows the way, it does not move along it: the page sets `current`.
	 *
	 * Both orientations draw the same parts in the same order (mark, words, line) and only lay
	 * them out differently, so a change of orientation moves the parts instead of redrawing them.
	 */
	export const stepperVariants = tv({
		slots: {
			root: 'flex text-body',
			step: 'min-w-0',
			// 20px, one line of body text tall, so the label beside it sits centred on it.
			// Its fill, ring and ink ease as the state changes, as a checkbox's do.
			marker: [
				'grid size-5 shrink-0 place-items-center rounded-full text-caption font-medium tabular-nums',
				'transition-[background-color,box-shadow,color] duration-150 ease-out motion-reduce:transition-none',
				'[&_svg]:size-3'
			],
			text: 'flex min-w-0 flex-col',
			// The label keeps the width of its medium weight in every state: becoming current does
			// not push the steps after it. The weight eases with the ink.
			label: [
				'grid min-w-0 transition-[color,font-weight] duration-150 ease-out motion-reduce:transition-none',
				'after:invisible after:h-0 after:overflow-hidden after:font-medium after:whitespace-nowrap after:content-[attr(data-label)]'
			],
			description: 'text-small text-ink-muted',
			// The line between two steps, and the primary filling it from the step before once that
			// one is done: the way covered so far.
			connector: 'relative shrink-0 overflow-hidden bg-line',
			fill: [
				'absolute inset-0 scale-0 bg-primary',
				'transition-[scale] duration-300 ease-out motion-reduce:transition-none'
			]
		},
		variants: {
			/** How a step ahead is drawn: on a control's edge, or on the kit's filled grey with none. */
			variant: { outline: {}, filled: {} },
			orientation: {
				horizontal: {
					root: 'w-full items-start gap-2',
					// Every step but the last stretches, and its line fills what is left of it.
					step: 'flex items-start gap-2 not-last:flex-1',
					connector: 'mt-2.5 h-px min-w-4 flex-1',
					fill: 'ltr:origin-left rtl:origin-right'
				},
				vertical: {
					root: 'flex-col',
					// The mark and the line under it in one column as wide as the mark, the words in the
					// other: a line that eases from a row into it does not push the words aside.
					step: 'grid grid-cols-[1.25rem_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-2.5',
					marker: 'col-start-1 row-start-1',
					text: 'col-start-2 row-span-2 row-start-1 [li:not(:last-child)>&]:pb-4',
					connector: 'col-start-1 row-start-2 my-1 min-h-3 w-px justify-self-center',
					fill: 'origin-top'
				}
			},
			status: {
				done: { marker: 'bg-primary text-on-primary', label: 'text-ink', fill: 'scale-100' },
				current: {
					marker: 'bg-surface text-primary ring-1 ring-primary',
					label: 'font-medium text-ink'
				},
				upcoming: { marker: 'text-ink-subtle', label: 'text-ink-muted' }
			}
		},
		compoundVariants: [
			{ variant: 'outline', status: 'upcoming', class: { marker: 'bg-surface shadow-control' } },
			{ variant: 'filled', status: 'upcoming', class: { marker: 'bg-ink/4' } }
		],
		defaultVariants: { variant: 'outline', orientation: 'horizontal', status: 'upcoming' }
	});

	export type StepperVariant = NonNullable<VariantProps<typeof stepperVariants>['variant']>;
	export type StepperOrientation = NonNullable<VariantProps<typeof stepperVariants>['orientation']>;
	export type StepperStatus = NonNullable<VariantProps<typeof stepperVariants>['status']>;
	export type StepperStep = { label: string; description?: string };
</script>

<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import Check from '@lucide/svelte/icons/check';
	import type { HTMLOlAttributes } from 'svelte/elements';

	type Props = Omit<HTMLOlAttributes, 'class'> & {
		steps: StepperStep[];
		/** The step in progress, from 0. Past the last one, every step is done. */
		current?: number;
		variant?: StepperVariant;
		orientation?: StepperOrientation;
		/** What a screen reader hears after a step's label, for the ones done and ahead. */
		doneLabel?: string;
		upcomingLabel?: string;
		class?: string;
	};

	let {
		steps,
		current = 0,
		variant = 'outline',
		orientation = 'horizontal',
		doneLabel,
		upcomingLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(stepperVariants({ variant, orientation }));
	const statusOf = (index: number): StepperStatus =>
		index < current ? 'done' : index === current ? 'current' : 'upcoming';

	let list = $state<HTMLOListElement | null>(null);
	let drawn: number | undefined;

	// A mark whose number turns into a tick, or back, grows into place out of a light blur, as
	// a swapped icon does: 200ms on the strong ease-out. Only what arrives moves; what it replaces
	// goes at once. The first drawing is not a change, thus nothing moves then.
	$effect(() => {
		const now = current;
		const was = drawn;
		drawn = now;
		if (!list || was === undefined || was === now) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const items = list.children;
		const last = Math.min(Math.max(was, now), items.length - 1);
		for (let index = Math.max(Math.min(was, now), 0); index <= last; index++) {
			items[index]?.querySelector('[data-slot=mark] > *')?.animate(
				[
					{ opacity: 0, scale: 0.75, filter: 'blur(2px)' },
					{ opacity: 1, scale: 1, filter: 'blur(0)' }
				],
				{ duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
			);
		}
	});
</script>

<ol
	bind:this={list}
	class={styles.root({ class: className })}
	data-orientation={orientation}
	data-variant={variant}
	{...restProps}
>
	{#each steps as step, index (index)}
		{@const status = statusOf(index)}
		{@const s = stepperVariants({ variant, orientation, status })}
		<li
			class={s.step()}
			data-status={status}
			aria-current={status === 'current' ? 'step' : undefined}
		>
			<span class={s.marker()} data-slot="mark" aria-hidden="true">
				{#if status === 'done'}<Check strokeWidth={2.5} />{:else}<span>{index + 1}</span>{/if}
			</span>
			<div class={s.text()}>
				<span class={s.label()} data-label={step.label}>
					<span class="truncate">
						{step.label}
						{#if status !== 'current'}
							<span class="sr-only"
								>, {status === 'done'
									? (doneLabel ?? labels.stepDone)
									: (upcomingLabel ?? labels.stepUpcoming)}</span
							>
						{/if}
					</span>
				</span>
				{#if step.description}<span class={s.description()}>{step.description}</span>{/if}
			</div>
			{#if index < steps.length - 1}
				<span class={s.connector()} aria-hidden="true"><span class={s.fill()}></span></span>
			{/if}
		</li>
	{/each}
</ol>
