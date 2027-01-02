<script lang="ts">
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Calendar from '@registry/ui/calendar';
	import * as Clock from '@registry/ui/clock';
	import * as ColorPicker from '@registry/ui/color-picker';
	import * as Combobox from '@registry/ui/combobox';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import * as Select from '@registry/ui/select';
	import * as TimePicker from '@registry/ui/time-picker';
	import { fieldVariants } from '@registry/lib/field-recipe';
	import AutocompleteWays from '$lib/demos/autocomplete/ways.svelte';
	import ColorWays from '$lib/demos/color-picker/ways.svelte';
	import ComboboxWays from '$lib/demos/combobox/ways.svelte';
	import CommandPaletteDemo from '$lib/demos/command-palette/basic.svelte';
	import DateWays from '$lib/demos/date-picker/ways.svelte';
	import RangeWays from '$lib/demos/date-range-picker/ways.svelte';
	import TimeWays from '$lib/demos/time-picker/ways.svelte';
	import SelectWays from '$lib/demos/select/ways.svelte';
	import TransferDemo from '$lib/demos/transfer-list/basic.svelte';
	import TransferField from '$lib/demos/transfer-list/field.svelte';
	import FieldLooks from './field-looks.svelte';
	import Looks from './looks.svelte';
	import Piece from './piece.svelte';
	import State from './state.svelte';

	const sites = [
		{ id: 'belgrano', label: 'Belgrano' },
		{ id: 'cordoba', label: 'Córdoba' },
		{ id: 'mendoza', label: 'Mendoza' },
		{ id: 'rosario', label: 'Rosario' }
	];
	const tests = ['Blood count', 'Blood glucose', 'Cholesterol', 'Ferritin'];
	const colours = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#64748b'];
</script>

{#snippet options()}
	{#each sites as site (site.id)}
		<Select.Item id={site.id}>{site.label}</Select.Item>
	{/each}
{/snippet}

<Piece id="select" title="Select">
	<FieldLooks>
		{#snippet field(p)}
			<Select.Root
				items={sites}
				defaultValue={p.value ? 'rosario' : null}
				placeholder="Choose a site"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Site, {p.name}"
				class="w-full"
			>
				<Select.Trigger variant={p.look} />
				<Select.Content>{@render options()}</Select.Content>
			</Select.Root>
		{/snippet}
	</FieldLooks>
	<Looks looks={fieldVariants}>
		{#snippet children(variant)}
			<State label="look=button">
				<Select.Root items={sites} defaultValue="rosario" aria-label="button, {variant}">
					<Select.Trigger {variant} look="button" />
					<Select.Content>{@render options()}</Select.Content>
				</Select.Root>
			</State>
			<State label="look=inline">
				<div class="text-body text-ink">
					Seen at
					<Select.Root
						class="inline-block"
						items={sites}
						defaultValue="rosario"
						aria-label="inline, {variant}"
					>
						<Select.Trigger {variant} look="inline" />
						<Select.Content>{@render options()}</Select.Content>
					</Select.Root>
				</div>
			</State>
			<State label="several values">
				<Select.Root
					items={sites}
					selectionMode="multiple"
					defaultValue={['belgrano', 'mendoza']}
					aria-label="Sites, {variant}"
					class="w-full"
				>
					<Select.Trigger {variant} />
					<Select.Content>{@render options()}</Select.Content>
				</Select.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="combobox" title="Combobox">
	<FieldLooks>
		{#snippet field(p)}
			<Combobox.Root
				variant={p.look}
				items={sites}
				defaultValue={p.value ? 'rosario' : null}
				placeholder="Search a site"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Site, {p.name}"
				class="w-full"
			>
				{#snippet children(site: (typeof sites)[number])}
					<Combobox.Item id={site.id}>{site.label}</Combobox.Item>
				{/snippet}
			</Combobox.Root>
			<Combobox.Root
				variant={p.look}
				items={sites}
				selectionMode="multiple"
				defaultValue={p.value ? ['belgrano', 'mendoza'] : []}
				placeholder="Add sites"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Sites, {p.name}"
				class="w-full"
			>
				{#snippet children(site: (typeof sites)[number])}
					<Combobox.Item id={site.id}>{site.label}</Combobox.Item>
				{/snippet}
			</Combobox.Root>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="ways-to-open" title="Ways to open">
	<SelectWays />
	<ComboboxWays />
	<AutocompleteWays />
	<DateWays />
	<RangeWays />
	<TimeWays />
	<ColorWays />
</Piece>

<Piece id="autocomplete" title="Autocomplete">
	<Looks looks={fieldVariants}>
		{#snippet children(variant)}
			<div class="bg-surface w-full rounded-[var(--panel-radius,0.75rem)] shadow-sm">
				<Autocomplete.Root>
					<Autocomplete.Input
						{variant}
						aria-label="Search tests, {variant}"
						placeholder="Search tests…"
					/>
					<Autocomplete.List aria-label="Tests, {variant}">
						{#each tests as test (test)}
							<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
						{/each}
						<Autocomplete.Empty>No tests match</Autocomplete.Empty>
					</Autocomplete.List>
				</Autocomplete.Root>
			</div>
		{/snippet}
	</Looks>
</Piece>

<Piece id="date-picker" title="Date picker">
	<FieldLooks>
		{#snippet field(p)}
			<DatePicker.Root
				variant={p.look}
				defaultValue={p.value ? '2027-01-14' : null}
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Appointment day, {p.name}"
				class="w-full"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="date-range-picker" title="Date range picker">
	<FieldLooks min="17rem">
		{#snippet field(p)}
			<DateRangePicker.Root
				variant={p.look}
				defaultValue={p.value ? { start: '2027-01-11', end: '2027-01-22' } : null}
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Treatment dates, {p.name}"
				class="w-full"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="time-picker" title="Time picker">
	<FieldLooks>
		{#snippet field(p)}
			<TimePicker.Root
				variant={p.look}
				defaultValue={p.value ? '09:30' : null}
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Appointment time, {p.name}"
				class="w-full"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="calendar" title="Calendar">
	<Looks looks={['ghost', 'outline', 'filled'] as const} min="17rem">
		{#snippet children(variant)}
			<State label="a day chosen">
				<Calendar.Root {variant} aria-label="Day, {variant}" defaultValue="2027-01-14" />
			</State>
			<State label="a range">
				<Calendar.Root
					{variant}
					selectionMode="range"
					aria-label="Range, {variant}"
					defaultValue={{ start: '2027-01-11', end: '2027-01-22' }}
				/>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="clock" title="Clock">
	<Looks looks={['outline', 'filled', 'ghost'] as const}>
		{#snippet children(variant)}
			<State label="rest">
				<Clock.Root
					{variant}
					label="Appointment, {variant}"
					defaultValue="09:30"
					minuteStep={5}
					hourCycle={24}
				/>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="color-picker" title="Color picker">
	<Looks looks={['outline', 'filled', 'ghost'] as const} min="16rem">
		{#snippet children(variant)}
			<State label="rest">
				<ColorPicker.Root {variant} label="Calendar colour" swatches={colours} />
			</State>
		{/snippet}
	</Looks>
	<Looks looks={fieldVariants} min="16rem">
		{#snippet children(fieldVariant)}
			<State label="the field's look">
				<ColorPicker.Root {fieldVariant} label="Label colour" variant="ghost" />
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="transfer-list" title="Transfer list">
	<TransferDemo />
	<TransferField />
</Piece>

<Piece id="command-palette" title="Command palette">
	<CommandPaletteDemo />
</Piece>
