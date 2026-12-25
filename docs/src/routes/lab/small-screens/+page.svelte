<!--
	A fixture for the end-to-end tests, not a page of the docs: the parts that have to fit a narrow
	phone or a large text size, and those that have to mirror when the text runs right to left.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as ColorPicker from '@registry/ui/color-picker';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import * as Dialog from '@registry/ui/dialog';
	import * as Switch from '@registry/ui/switch';

	const sizes = ['sm', 'default', 'lg'] as const;

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="flex flex-col gap-4 p-4" data-hydrated={hydrated || undefined}>
	<div class="flex flex-wrap gap-4" data-testid="switches">
		{#each sizes as size (size)}
			<Switch.Root aria-label="Aviso apagado, {size}" {size} />
			<Switch.Root aria-label="Aviso encendido, {size}" {size} checked />
		{/each}
	</div>

	<div data-testid="range">
		<DateRangePicker.Root aria-label="Fechas" class="w-64" />
	</div>

	<div data-testid="date">
		<DatePicker.Root aria-label="Turno" value="2026-12-14" class="w-40" />
	</div>

	<div data-testid="color">
		<ColorPicker.Root label="Color" value="#4f46e5" />
	</div>

	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Nueva paciente</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>Nueva paciente</Dialog.Title>
				<Dialog.Description>Aparece en la lista de espera.</Dialog.Description>
			</Dialog.Header>
			<Dialog.Body>
				<DateRangePicker.Root aria-label="Internación" class="w-full" />
			</Dialog.Body>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancelar</Dialog.Close>
				<Button.Root>Guardar</Button.Root>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</main>
