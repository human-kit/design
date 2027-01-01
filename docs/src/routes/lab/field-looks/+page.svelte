<!--
	A fixture for `e2e/field-looks.e2e.ts`, not a page of the docs: every part that is a field, once in
	each of the four looks, at rest.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as ColorPicker from '@registry/ui/color-picker';
	import * as Combobox from '@registry/ui/combobox';
	import * as Composer from '@registry/ui/composer';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import * as Input from '@registry/ui/input';
	import * as Mention from '@registry/ui/mention';
	import * as NumberField from '@registry/ui/number-field';
	import * as PinInput from '@registry/ui/pin-input';
	import * as SearchField from '@registry/ui/search-field';
	import * as Select from '@registry/ui/select';
	import * as TagsInput from '@registry/ui/tags-input';
	import * as Textarea from '@registry/ui/textarea';
	import * as TimePicker from '@registry/ui/time-picker';
	import { fieldVariants, type FieldVariant } from '@registry/lib/field-recipe';

	const sites = [{ id: 'rosario', label: 'Rosario' }];

	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<title>Field looks · lab</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet options()}
	{#each sites as site (site.id)}
		<Select.Item id={site.id}>{site.label}</Select.Item>
	{/each}
{/snippet}

<!-- Each part under its name, each look under its own: the test finds a box by the two. -->
{#snippet part(id: string, specimen: import('svelte').Snippet<[FieldVariant]>)}
	<div data-part={id} class="grid grid-cols-4 items-start gap-4">
		{#each fieldVariants as look (look)}
			<div data-look={look} class="min-w-0">{@render specimen(look)}</div>
		{/each}
	</div>
{/snippet}

{#snippet input(look: FieldVariant)}
	<Input.Root variant={look} aria-label="Input, {look}" />
{/snippet}
{#snippet textarea(look: FieldVariant)}
	<Textarea.Root variant={look} aria-label="Textarea, {look}" />
{/snippet}
{#snippet numberField(look: FieldVariant)}
	<NumberField.Root variant={look} aria-label="Number, {look}" />
{/snippet}
{#snippet searchField(look: FieldVariant)}
	<SearchField.Root variant={look} aria-label="Search, {look}" />
{/snippet}
{#snippet pinInput(look: FieldVariant)}
	<PinInput.Root variant={look} length={4} aria-label="Code, {look}" />
{/snippet}
{#snippet tagsInput(look: FieldVariant)}
	<TagsInput.Root variant={look} aria-label="Tags, {look}" />
{/snippet}
{#snippet mention(look: FieldVariant)}
	<Mention.Root triggers={[{ char: '@', items: [] }]}>
		<Mention.Input variant={look} aria-label="Mention, {look}" />
	</Mention.Root>
{/snippet}
{#snippet composer(look: FieldVariant)}
	<Composer.Root variant={look}>
		<Composer.Content aria-label="Composer, {look}" />
	</Composer.Root>
{/snippet}
{#snippet select(look: FieldVariant)}
	<Select.Root items={sites} aria-label="Select, {look}" class="w-full">
		<Select.Trigger variant={look} />
		<Select.Content>{@render options()}</Select.Content>
	</Select.Root>
{/snippet}
{#snippet combobox(look: FieldVariant)}
	<Combobox.Root variant={look} items={sites} aria-label="Combobox, {look}">
		{#snippet children(site: (typeof sites)[number])}
			<Combobox.Item id={site.id}>{site.label}</Combobox.Item>
		{/snippet}
	</Combobox.Root>
{/snippet}
{#snippet chips(look: FieldVariant)}
	<Combobox.Root
		variant={look}
		items={sites}
		selectionMode="multiple"
		defaultValue={['rosario']}
		aria-label="Chips, {look}"
	>
		{#snippet children(site: (typeof sites)[number])}
			<Combobox.Item id={site.id}>{site.label}</Combobox.Item>
		{/snippet}
	</Combobox.Root>
{/snippet}
{#snippet autocomplete(look: FieldVariant)}
	<Autocomplete.Root>
		<Autocomplete.Input variant={look} aria-label="Autocomplete, {look}" />
	</Autocomplete.Root>
{/snippet}
{#snippet datePicker(look: FieldVariant)}
	<DatePicker.Root variant={look} aria-label="Date, {look}" />
{/snippet}
{#snippet dateRange(look: FieldVariant)}
	<DateRangePicker.Root variant={look} aria-label="Dates, {look}" />
{/snippet}
{#snippet timePicker(look: FieldVariant)}
	<TimePicker.Root variant={look} aria-label="Time, {look}" />
{/snippet}
{#snippet colorPicker(look: FieldVariant)}
	<ColorPicker.Root fieldVariant={look} label="Colour, {look}" />
{/snippet}
{#snippet selectButton(look: FieldVariant)}
	<Select.Root items={sites} defaultValue="rosario" aria-label="button, {look}">
		<Select.Trigger variant={look} look="button" />
		<Select.Content>{@render options()}</Select.Content>
	</Select.Root>
{/snippet}
{#snippet selectInline(look: FieldVariant)}
	<Select.Root items={sites} defaultValue="rosario" aria-label="inline, {look}">
		<Select.Trigger variant={look} look="inline" />
		<Select.Content>{@render options()}</Select.Content>
	</Select.Root>
{/snippet}

<main
	id="main"
	class="bg-canvas text-ink flex min-w-[64rem] flex-col gap-6 p-6"
	data-hydrated-fields={hydrated || undefined}
>
	{@render part('input', input)}
	{@render part('textarea', textarea)}
	{@render part('number-field', numberField)}
	{@render part('search-field', searchField)}
	{@render part('pin-input', pinInput)}
	{@render part('tags-input', tagsInput)}
	{@render part('mention', mention)}
	{@render part('composer', composer)}
	{@render part('select', select)}
	{@render part('combobox', combobox)}
	{@render part('combobox-chips', chips)}
	{@render part('autocomplete', autocomplete)}
	{@render part('date-picker', datePicker)}
	{@render part('date-range-picker', dateRange)}
	{@render part('time-picker', timePicker)}
	{@render part('color-picker', colorPicker)}
	{@render part('select-button', selectButton)}
	{@render part('select-inline', selectInline)}
</main>
