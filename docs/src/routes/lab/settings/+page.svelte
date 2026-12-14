<!--
	A fixture for the end-to-end tests and the screenshots of the settings list and the sheets,
	not a page of the docs. `?variant=` picks the look of the settings list; `?open=bar` opens the
	drawer with its bar, `?open=select` the select's sheet, `?open=custom` the select's sheet with
	its own bar and footer, `?open=dialog` the dialog's form.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as SettingsList from '@registry/ui/settings-list';
	import * as Select from '@registry/ui/select';
	import * as Switch from '@registry/ui/switch';
	import * as Checkbox from '@registry/ui/checkbox';
	import * as RadioGroup from '@registry/ui/radio-group';
	import * as Drawer from '@registry/ui/drawer';
	import * as Dialog from '@registry/ui/dialog';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';

	const looks = ['outline', 'separated', 'filled', 'ghost'] as const;
	type Look = (typeof looks)[number];
	// Read once the page mounts: the page is prerendered, with no query.
	let requested = $state<string | null>(null);
	const shown = $derived<Look[]>(
		looks.includes(requested as Look) ? [requested as Look] : [...looks]
	);

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	let currency = $state<string | number | null>('ars');
	let formCurrency = $state<string | number | null>('ars');
	let payer = $state('insurer');
	let barOpen = $state(false);
	let dialogOpen = $state(false);
	let selectOpen = $state(false);
	let customCurrency = $state<string | number | null>('ars');
	let customOpen = $state(false);

	// The tests wait for it: a tap before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
		const query = new URLSearchParams(location.search);
		requested = query.get('variant');
		const open = query.get('open');
		if (open === 'bar') barOpen = true;
		if (open === 'dialog') dialogOpen = true;
		if (open === 'select') selectOpen = true;
		if (open === 'custom') customOpen = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet fields()}
	<Field.Root label="Legal name" required>
		{#snippet children(control)}
			<Input.Root {...control} placeholder="Andes Lab S.A." />
		{/snippet}
	</Field.Root>
	<Field.Root label="Email" description="Where purchase orders are sent.">
		{#snippet children(control)}<Input.Root {...control} type="email" />{/snippet}
	</Field.Root>
{/snippet}

<main
	id="main"
	class="mx-auto flex max-w-md flex-col gap-10 px-4 py-6"
	data-hydrated={hydrated || undefined}
>
	<section data-family="form" class="flex flex-col gap-4">
		<Select.Root bind:value={formCurrency} items={currencies} bind:open={selectOpen}>
			<Select.Label>Currency</Select.Label>
			<Select.Trigger />
			<Select.Content sheet="touch">
				{#each currencies as option (option.id)}
					<Select.Item id={option.id}>{option.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
		<div class="flex gap-2">
			<Button.Root variant="outline" onclick={() => (barOpen = true)}>New supplier</Button.Root>
			<Button.Root variant="outline" onclick={() => (dialogOpen = true)}>Edit supplier</Button.Root>
		</div>
	</section>

	<section data-family="custom-sheet">
		<Select.Root
			bind:value={customCurrency}
			items={currencies}
			bind:open={customOpen}
			closeOnSelect={false}
		>
			<Select.Label>Payment currency</Select.Label>
			<Select.Trigger />
			<Select.Content sheet="touch">
				<Select.SheetBar>
					{#snippet start()}<Select.SheetAction>Cancel</Select.SheetAction>{/snippet}
					Currency
					{#snippet end()}<Select.SheetAction tone="confirm">Done</Select.SheetAction>{/snippet}
				</Select.SheetBar>
				{#each currencies as option (option.id)}
					<Select.Item id={option.id}>{option.label}</Select.Item>
				{/each}
				<Select.SheetFooter data-testid="custom-sheet-footer">
					<p class="text-small text-ink-muted">Rates update every morning.</p>
				</Select.SheetFooter>
			</Select.Content>
		</Select.Root>
	</section>

	{#each shown as look (look)}
		<section data-family="settings-{look}" class="flex flex-col gap-3">
			<h2 class="text-ink-muted text-small">{look}</h2>
			<SettingsList.Root variant={look}>
				<SettingsList.Section title="Clinic">
					<SettingsList.Row label="Name">
						<SettingsList.Value>Clínica Palermo</SettingsList.Value>
					</SettingsList.Row>
					<SettingsList.Row label="Currency">
						{#snippet children(control)}
							<Select.Root
								bind:value={currency}
								items={currencies}
								aria-labelledby={control['aria-labelledby']}
							>
								<Select.Trigger look="inline" />
								<Select.Content sheet="touch" placement="bottom-end" class="w-56">
									{#each currencies as option (option.id)}
										<Select.Item id={option.id}>{option.label}</Select.Item>
									{/each}
								</Select.Content>
							</Select.Root>
						{/snippet}
					</SettingsList.Row>
				</SettingsList.Section>
				<SettingsList.Section title="Reminders">
					<SettingsList.Row label="Remind by email">
						{#snippet children(control)}<Switch.Root {...control} checked />{/snippet}
					</SettingsList.Row>
					<SettingsList.Row
						label="Show prices on the agenda"
						description="Everyone with access to the agenda sees them."
					>
						{#snippet children(control)}<Switch.Root {...control} />{/snippet}
					</SettingsList.Row>
				</SettingsList.Section>
				<SettingsList.Section
					title="Screening tests"
					description="The lab runs every test you pick."
				>
					{#each [['HIV', true], ['Hepatitis B', false], ['Hepatitis C', false]] as [test, on] (test)}
						<SettingsList.Row label={String(test)} leading>
							{#snippet children(control)}<Checkbox.Root
									{...control}
									checked={Boolean(on)}
								/>{/snippet}
						</SettingsList.Row>
					{/each}
				</SettingsList.Section>
				<SettingsList.Section title="Who pays the consultation">
					<RadioGroup.Root bind:value={payer} aria-label="Who pays the consultation" class="gap-0">
						<SettingsList.Row label="The patient" leading>
							{#snippet children(control)}<RadioGroup.Item {...control} value="patient" />{/snippet}
						</SettingsList.Row>
						<SettingsList.Row
							label="The insurer"
							description="Billed at the end of the month."
							leading
						>
							{#snippet children(control)}<RadioGroup.Item {...control} value="insurer" />{/snippet}
						</SettingsList.Row>
						<SettingsList.Row label="The clinic" leading>
							{#snippet children(control)}<RadioGroup.Item {...control} value="clinic" />{/snippet}
						</SettingsList.Row>
					</RadioGroup.Root>
				</SettingsList.Section>
			</SettingsList.Root>
		</section>
	{/each}

	<Drawer.Root side="bottom" bind:open={barOpen}>
		<Drawer.Content side="bottom" size="sm">
			<Drawer.Bar>
				{#snippet start()}<Drawer.Action close>Cancel</Drawer.Action>{/snippet}
				<Drawer.Title>New supplier</Drawer.Title>
				{#snippet end()}<Drawer.Action tone="confirm" onclick={() => (barOpen = false)}
						>Save</Drawer.Action
					>{/snippet}
			</Drawer.Bar>
			<Drawer.Body>
				<Drawer.Description>It shows up in purchase orders right away.</Drawer.Description>
				{@render fields()}
			</Drawer.Body>
		</Drawer.Content>
	</Drawer.Root>

	<Dialog.Root bind:open={dialogOpen}>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>New supplier</Dialog.Title>
				<Dialog.Description>It shows up in purchase orders right away.</Dialog.Description>
			</Dialog.Header>
			<Dialog.Body>{@render fields()}</Dialog.Body>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: 'filled' })}>Cancel</Dialog.Close>
				<Button.Root onclick={() => (dialogOpen = false)}>Save supplier</Button.Root>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</main>
