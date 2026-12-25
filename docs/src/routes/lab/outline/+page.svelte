<!--
	A lab, not a page of the docs: the boxed look beside the filled one, on the page, on a card
	and on glass.
-->
<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import * as Button from '@registry/ui/button';
	import * as Input from '@registry/ui/input';
	import * as Select from '@registry/ui/select';

	const clinics = [
		{ id: 'palermo', label: 'Palermo' },
		{ id: 'belgrano', label: 'Belgrano' }
	];
	let dark = $state(true);
	$effect(() => {
		document.documentElement.classList.toggle('dark', dark);
	});
</script>

<svelte:head>
	<title>Outline and filled</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet row(name: string, button: 'outline' | 'filled', field: 'default' | 'filled')}
	<div class="flex flex-col gap-2">
		<p class="text-small text-ink-muted">{name}</p>
		<div class="flex flex-wrap items-center gap-2">
			<Button.Root variant={button}>Cancel</Button.Root>
			<Button.Root variant={button} size="icon" aria-label="Add"><Plus /></Button.Root>
			<Select.Root items={clinics} value="palermo" aria-label="Clinic">
				<Select.Trigger variant={field} />
				<Select.Content>
					{#each clinics as item (item.id)}
						<Select.Item id={item.id}>{item.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
		<Input.Root variant={field} placeholder="Name of the patient" aria-label="Patient" />
	</div>
{/snippet}

{#snippet both()}
	{@render row('Outline', 'outline', 'default')}
	{@render row('Filled', 'filled', 'filled')}
{/snippet}

<main class="bg-canvas text-ink min-h-dvh p-4">
	<div class="mx-auto flex max-w-sm flex-col gap-6">
		<div class="flex items-center gap-2">
			<Button.Root onclick={() => (dark = !dark)}>{dark ? 'Light' : 'Dark'}</Button.Root>
			<Button.Root variant="outline">Outline</Button.Root>
			<Button.Root variant="filled">Filled</Button.Root>
		</div>
		{@render both()}
		<section class="bg-surface flex flex-col gap-4 rounded-xl p-4 shadow-sm">
			{@render both()}
		</section>
		<div
			class="rounded-2xl bg-[linear-gradient(135deg,oklch(0.55_0.2_300),oklch(0.7_0.17_50),oklch(0.6_0.13_200))] p-4"
			data-material="glass"
		>
			<section class="bg-overlay glass flex flex-col gap-4 rounded-xl p-4 shadow-lg">
				{@render both()}
			</section>
		</div>
	</div>
</main>
