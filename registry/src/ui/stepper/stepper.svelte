<script lang="ts">
	import {
		stepperVariants,
		type StepperVariant,
		type StepperOrientation,
		type StepperStatus,
		type StepperStep
	} from './stepper-variants';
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

	// The step the narrow form names: the current one, or the nearest when `current` is outside.
	const named = $derived(Math.min(Math.max(current, 0), steps.length - 1));

	// A mark whose number turns into a tick, or back, grows into place out of a light blur, as
	// a swapped icon does: 200ms on the strong ease-out. Only what arrives moves; what it replaces
	// goes at once. A number that only changes state stays put. The first drawing is not a change,
	// thus nothing moves then.
	$effect(() => {
		const now = current;
		const was = drawn;
		drawn = now;
		if (!list || was === undefined || was === now) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const items = list.children;
		const last = Math.min(Math.max(was, now), steps.length);
		for (let index = Math.max(Math.min(was, now), 0); index < last; index++) {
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
					<span class={s.labelText()}>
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
	{#if orientation === 'horizontal'}
		<!-- For the eye only: the steps above keep their names for a screen reader. -->
		<li class={styles.caption()} aria-hidden="true" data-slot="caption">
			{#each steps as step, index (index)}
				<span
					class={styles.captionStep({
						class:
							index === named ? 'transition-opacity duration-200 ease-out' : 'invisible opacity-0'
					})}
				>
					<span class="text-ink font-medium">{step.label}</span>
					{#if step.description}<span class={styles.description()}>{step.description}</span>{/if}
				</span>
			{/each}
		</li>
	{/if}
</ol>
