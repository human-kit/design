<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'separated', 'filled', 'ghost'],
			default: 'outline'
		}
	];
</script>

<script lang="ts">
	import * as SettingsList from '@registry/ui/settings-list';
	import { type SettingsListVariant } from '@registry/ui/settings-list';
	import * as Select from '@registry/ui/select';
	import * as Switch from '@registry/ui/switch';
	import * as Checkbox from '@registry/ui/checkbox';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	const tests = ['HIV', 'Hepatitis B', 'Hepatitis C'];
	let currency = $state<string | number | null>('ars');

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as SettingsList from '$lib/components/ui/settings-list';
	import * as Select from '$lib/components/ui/select';
	import * as Switch from '$lib/components/ui/switch';
	import * as Checkbox from '$lib/components/ui/checkbox';
</${'script'}>

<SettingsList.Root${props(values, controls)}>
	<SettingsList.Section title="Clinic">
		<SettingsList.Row label="Name">
			<SettingsList.Value>Clínica Palermo</SettingsList.Value>
		</SettingsList.Row>
		<SettingsList.Row label="Currency">
			{#snippet children(control)}
				<Select.Root bind:value={currency} items={currencies} aria-labelledby={control['aria-labelledby']}>
					<Select.Trigger look="inline" />
					<Select.Content sheet="touch" placement="bottom-end">…</Select.Content>
				</Select.Root>
			{/snippet}
		</SettingsList.Row>
	</SettingsList.Section>
	<SettingsList.Section title="Reminders">
		<SettingsList.Row label="Remind by email">
			{#snippet children(control)}<Switch.Root {...control} checked />{/snippet}
		</SettingsList.Row>
		<SettingsList.Row label="Show prices on the agenda" description="Everyone with access to the agenda sees them.">
			{#snippet children(control)}<Switch.Root {...control} />{/snippet}
		</SettingsList.Row>
	</SettingsList.Section>
	<SettingsList.Section title="Screening tests" description="The lab runs every test you pick.">
		<SettingsList.Row label="HIV" leading>
			{#snippet children(control)}<Checkbox.Root {...control} checked />{/snippet}
		</SettingsList.Row>
		…
	</SettingsList.Section>
</SettingsList.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<SettingsList.Root class="w-full max-w-md" variant={values.variant as SettingsListVariant}>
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
			<SettingsList.Section title="Screening tests" description="The lab runs every test you pick.">
				{#each tests as test, i (test)}
					<SettingsList.Row label={test} leading>
						{#snippet children(control)}<Checkbox.Root {...control} checked={i === 0} />{/snippet}
					</SettingsList.Row>
				{/each}
			</SettingsList.Section>
		</SettingsList.Root>
	{/snippet}
</Playground>
