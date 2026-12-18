<!--
	A fixture for the end-to-end tests, not a page of the docs: the number field in its split
	layout, in every variant and size, and in its disabled, read-only and invalid states.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as NumberField from '@registry/ui/number-field';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});

	const states = ['disabled', 'readonly', 'invalid'] as const;
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="grid gap-6 p-6" data-hydrated={hydrated || undefined}>
	<div class="grid grid-cols-[repeat(3,9rem)] gap-x-4 gap-y-3">
		{#each fieldVariants as variant (variant)}
			{#each fieldSizes as size (size)}
				<div data-cell="{variant}-{size}">
					<NumberField.Root
						aria-label="Seats, {variant}, {size}"
						layout="split"
						{variant}
						{size}
						defaultValue={2}
						min={0}
						max={9}
					/>
				</div>
			{/each}
		{/each}
	</div>
	<div class="grid grid-cols-[repeat(3,9rem)] gap-x-4 gap-y-3">
		{#each fieldVariants as variant (variant)}
			{#each states as state (state)}
				<div data-cell="{variant}-{state}">
					<NumberField.Root
						aria-label="Seats, {variant}, {state}"
						layout="split"
						{variant}
						defaultValue={2}
						min={0}
						max={9}
						disabled={state === 'disabled'}
						readonly={state === 'readonly'}
						invalid={state === 'invalid'}
					/>
				</div>
			{/each}
		{/each}
	</div>
</main>
