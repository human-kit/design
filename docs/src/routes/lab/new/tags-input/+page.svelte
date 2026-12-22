<script lang="ts">
	import { onMount } from 'svelte';
	import * as TagsInput from '@registry/ui/tags-input';
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import Send from '@lucide/svelte/icons/send';

	let to = $state(['Lucía Fernández', 'Martín Sosa']);
	let cc = $state<string[]>([]);
	let studies = $state(['Espermograma', 'AMH', 'Ecografía 3D']);
	let topics = $state(['FIV', 'Ovodonación']);

	let hydrated = $state(false);
	onMount(() => (hydrated = true));

	const row = 'border-line flex items-start gap-2 border-b px-3 py-1.5 last:border-b-0';
	const rowLabel =
		'text-ink-muted w-14 shrink-0 pt-[calc(var(--control-height,1.625rem)/2-0.625rem)]';
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-lg flex-col gap-5 p-4 sm:py-10"
	data-hydrated={hydrated || undefined}
>
	<header class="flex flex-col gap-1">
		<button
			type="button"
			class="text-ink-muted -ms-1 flex w-fit items-center py-1 pe-2"
			onclick={() => history.back()}><ChevronLeft class="size-4" /> Lab</button
		>
		<h1 class="text-title font-semibold tracking-tight">New referral</h1>
	</header>

	<section class="bg-surface overflow-hidden rounded-xl shadow-sm">
		<div class={row}>
			<span class={rowLabel}>To</span>
			<TagsInput.Root
				aria-label="To"
				variant="ghost"
				class="flex-1"
				placeholder="Doctor's name"
				editable
				bind:value={to}
			>
				{#snippet tag({ value })}
					<!-- 2px inside the chip under a mouse and 4px on touch, the corner running with the chip's -->
					<span class="flex items-center gap-1">
						<Avatar.Root
							name={value}
							size="sm"
							decorative
							class="touch:-ms-1.5 touch:size-7 touch:rounded-[calc(var(--control-radius,0.5rem)-6px)] touch:*:text-[0.6875rem] -ms-1 size-4.5 rounded-[calc(var(--control-radius,0.5rem)-4px)] *:text-[0.5rem]"
						/>{value}
					</span>
				{/snippet}
			</TagsInput.Root>
		</div>
		<div class={row}>
			<span class={rowLabel}>Cc</span>
			<TagsInput.Root
				aria-label="Cc"
				variant="ghost"
				class="flex-1"
				placeholder="Add a colleague"
				delimiters={[',', ';']}
				bind:value={cc}
			/>
		</div>
		<div class={row}>
			<span class={rowLabel}>About</span>
			<p
				class="min-w-0 flex-1 truncate ps-0.5 pt-[calc(var(--control-height,1.625rem)/2-0.625rem)]"
			>
				Camila Ríos, second transfer
			</p>
		</div>
	</section>

	<section class="flex flex-col gap-1.5">
		<h2 class="text-small text-ink-muted px-1">Studies requested</h2>
		<TagsInput.Root
			aria-label="Studies requested"
			size="lg"
			placeholder="Add a study"
			clearable
			editable
			bind:value={studies}
		/>
		<h2 class="text-small text-ink-muted mt-3 px-1">Topics, up to four</h2>
		<TagsInput.Root
			aria-label="Topics"
			variant="filled"
			placeholder="Add a topic"
			max={4}
			addOnBlur
			bind:value={topics}
		/>
	</section>

	<Button.Root class="w-full" size="lg" icon={Send}>Send referral</Button.Root>
</main>
