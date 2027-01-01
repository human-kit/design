<script lang="ts">
	import * as SettingsList from '@registry/ui/settings-list';
	import * as Select from '@registry/ui/select';
	import * as Switch from '@registry/ui/switch';
	import * as Checkbox from '@registry/ui/checkbox';
	import * as RadioGroup from '@registry/ui/radio-group';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	let currency = $state<string | number | null>('ars');
	let payer = $state('insurer');
</script>

<SettingsList.Root class="w-full max-w-md">
	<SettingsList.Section title="Clinic">
		<SettingsList.Row label="Name">
			<SettingsList.Value>Clínica Palermo</SettingsList.Value>
		</SettingsList.Row>
		<SettingsList.Row label="Opening hours" href="/docs/components/time-picker">
			<SettingsList.Value>8:00 to 18:00</SettingsList.Value>
		</SettingsList.Row>
		<SettingsList.Row label="Currency">
			{#snippet children(control)}
				<Select.Root
					bind:value={currency}
					items={currencies}
					aria-labelledby={control['aria-labelledby']}
				>
					<Select.Trigger look="inline" />
					<Select.Content placement="bottom-end" class="w-56">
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

	<SettingsList.Section title="Screening tests" description="The lab runs every test you pick.">
		<SettingsList.Row label="HIV" leading>
			{#snippet children(control)}<Checkbox.Root {...control} checked />{/snippet}
		</SettingsList.Row>
		<SettingsList.Row label="Hepatitis B" leading>
			{#snippet children(control)}<Checkbox.Root {...control} />{/snippet}
		</SettingsList.Row>
		<SettingsList.Row label="Hepatitis C" leading>
			{#snippet children(control)}<Checkbox.Root {...control} />{/snippet}
		</SettingsList.Row>
	</SettingsList.Section>

	<SettingsList.Section title="Who pays the consultation">
		<RadioGroup.Root bind:value={payer} aria-label="Who pays the consultation" class="gap-0">
			<SettingsList.Row label="The patient" leading>
				{#snippet children(control)}<RadioGroup.Item {...control} value="patient" />{/snippet}
			</SettingsList.Row>
			<SettingsList.Row label="The insurer" description="Billed at the end of the month." leading>
				{#snippet children(control)}<RadioGroup.Item {...control} value="insurer" />{/snippet}
			</SettingsList.Row>
			<SettingsList.Row label="The clinic" leading>
				{#snippet children(control)}<RadioGroup.Item {...control} value="clinic" />{/snippet}
			</SettingsList.Row>
		</RadioGroup.Root>
	</SettingsList.Section>
</SettingsList.Root>
