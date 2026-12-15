<!--
	A fixture for the end-to-end tests and the screenshots of the touch density, not a page of the
	docs: one demo of each family that grows for a finger, each in a section the tests find by name.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import AccordionBasic from '$lib/demos/accordion/basic.svelte';
	import ButtonSizes from '$lib/demos/button/sizes.svelte';
	import CalendarBasic from '$lib/demos/calendar/basic.svelte';
	import CheckboxBasic from '$lib/demos/checkbox/basic.svelte';
	import ClockBasic from '$lib/demos/clock/basic.svelte';
	import ComboboxBasic from '$lib/demos/combobox/basic.svelte';
	import DatePickerBasic from '$lib/demos/date-picker/basic.svelte';
	import DialogBasic from '$lib/demos/dialog/basic.svelte';
	import DrawerBottom from '$lib/demos/drawer/bottom.svelte';
	import ListboxBasic from '$lib/demos/listbox/basic.svelte';
	import MenuBasic from '$lib/demos/menu/basic.svelte';
	import NumberFieldBasic from '$lib/demos/number-field/basic.svelte';
	import PaginationBasic from '$lib/demos/pagination/basic.svelte';
	import PinInputBasic from '$lib/demos/pin-input/basic.svelte';
	import RadioGroupBasic from '$lib/demos/radio-group/basic.svelte';
	import RatingBasic from '$lib/demos/rating/basic.svelte';
	import SearchFieldBasic from '$lib/demos/search-field/basic.svelte';
	import SelectBasic from '$lib/demos/select/basic.svelte';
	import SidebarBasic from '$lib/demos/sidebar/basic.svelte';
	import SliderBasic from '$lib/demos/slider/basic.svelte';
	import SwitchBasic from '$lib/demos/switch/basic.svelte';
	import TableSelection from '$lib/demos/table/selection.svelte';
	import TableResizing from '$lib/demos/table/resizing.svelte';
	import TabsBasic from '$lib/demos/tabs/basic.svelte';
	import TabsVariants from '$lib/demos/tabs/variants.svelte';
	import TextareaBasic from '$lib/demos/textarea/basic.svelte';
	import TimePickerBasic from '$lib/demos/time-picker/basic.svelte';
	import ToastBasic from '$lib/demos/toast/basic.svelte';
	import ToggleBasic from '$lib/demos/toggle/basic.svelte';
	import ToggleGroupBasic from '$lib/demos/toggle-group/basic.svelte';
	import TransferListBasic from '$lib/demos/transfer-list/basic.svelte';
	import TreeBasic from '$lib/demos/tree/basic.svelte';
	import * as Input from '@registry/ui/input';
	import * as Button from '@registry/ui/button';
	import * as Menu from '@registry/ui/menu';
	import * as SearchField from '@registry/ui/search-field';
	import * as Select from '@registry/ui/select';
	import * as TimePicker from '@registry/ui/time-picker';
	import { fieldVariants } from '@registry/lib/field-recipe';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import ResizableBasic from '$lib/demos/resizable/basic.svelte';

	let sort = $state('available');

	let query = $state('');
	const provinces = [
		{ id: 'ba', label: 'Buenos Aires' },
		{ id: 'cba', label: 'Córdoba' },
		{ id: 'sf', label: 'Santa Fe' },
		{ id: 'mza', label: 'Mendoza' }
	];
	let province = $state<string | number | null>('cba');
	const cities = [
		{ id: 'ros', label: 'Rosario' },
		{ id: 'mdp', label: 'Mar del Plata' },
		{ id: 'sal', label: 'Salta' }
	];
	let city = $state<string | number | null>('ros');
	let looks = $state<Record<string, string | number | null>>({});

	// The tests wait for it: a tap before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet section(name: string, body: import('svelte').Snippet)}
	<section data-family={name} class="flex flex-col gap-3 py-4">
		<h2 class="text-small text-ink-subtle font-mono tracking-wide uppercase">{name}</h2>
		<div class="flex flex-wrap items-start gap-4">{@render body()}</div>
	</section>
{/snippet}

<main
	id="main"
	class="divide-line mx-auto flex max-w-3xl flex-col divide-y overflow-x-clip px-4 py-6"
	data-hydrated={hydrated || undefined}
>
	{#snippet fields()}
		<div class="flex w-full flex-col gap-3 [&_textarea]:w-full!">
			<Input.Root aria-label="Name" placeholder="Name" class="w-full" size="sm" />
			<Input.Root aria-label="Email" placeholder="name@example.com" class="w-full" />
			<Input.Root aria-label="Phone" placeholder="Phone" class="w-full" size="lg" />
			<TextareaBasic />
			<NumberFieldBasic />
			<SearchFieldBasic />
			<ComboboxBasic />
			<DatePickerBasic />
			<TimePickerBasic />
			<PinInputBasic />
		</div>
	{/snippet}
	{@render section('fields', fields)}

	<!--
		Every look of a field on touch: each keeps the one its variant asks for, the default one
		white with an edge, as under a mouse. The tests read each box by its `data-look`, and a time
		picker's by the `data-time-look` around it.
	-->
	{#snippet variants()}
		<div class="flex w-full flex-col gap-3">
			{#each fieldVariants as variant (variant)}
				<div data-look-row={variant} class="flex flex-col gap-2">
					<Input.Root
						data-look={variant}
						{variant}
						aria-label="Nombre ({variant})"
						placeholder="Lucía Fernández"
						class="w-full"
					/>
					<Select.Root
						bind:value={() => looks[variant] ?? 'cba', (next) => (looks[variant] = next)}
						items={provinces}
						aria-label="Provincia ({variant})"
						class="w-full min-w-0"
					>
						<Select.Trigger data-look={variant} {variant} class="w-full" />
						<Select.Content>
							{#each provinces as option (option.id)}
								<Select.Item id={option.id}>{option.label}</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>
					<!-- The root takes no data attribute: the test finds its box inside this wrapper. -->
					<div data-time-look={variant}>
						<TimePicker.Root {variant} aria-label="Turno ({variant})" class="w-full min-w-0" />
					</div>
				</div>
			{/each}
		</div>
	{/snippet}
	{@render section('variants', variants)}

	<!--
		The head of a list in an app (almara's donors): a filter button, a count and a sort menu, on
		one line at a phone's 358px column. The touch sizes must not wrap it.
	-->
	{#snippet toolbar()}
		<div data-toolbar class="flex w-full flex-wrap items-center gap-2">
			<Button.Root size="sm"><SlidersHorizontal /> Filtros</Button.Root>
			<span class="text-small text-ink-muted whitespace-nowrap">224 donantes</span>
			<Menu.Root>
				<Menu.Trigger size="sm" class="ms-auto">Disponibles primero <ChevronDown /></Menu.Trigger>
				<Menu.Content>
					<Menu.RadioGroup bind:value={sort}>
						<Menu.GroupLabel>Ordenar por</Menu.GroupLabel>
						<Menu.RadioItem value="available">Disponibles primero</Menu.RadioItem>
						<Menu.RadioItem value="age-asc">Edad: menor primero</Menu.RadioItem>
						<Menu.RadioItem value="recent">Más recientes</Menu.RadioItem>
					</Menu.RadioGroup>
				</Menu.Content>
			</Menu.Root>
		</div>
	{/snippet}
	{@render section('toolbar', toolbar)}

	<!--
		A filter form on a phone (almara's): a search field over a full-width filled select whose
		options open in a sheet, and the same choice as a button. A field never gives under a press,
		and nothing stays shrunk while its overlay is open.
	-->
	{#snippet sheetForm()}
		<div data-sheet-form class="flex w-full flex-col gap-3">
			<SearchField.Root
				class="w-full"
				aria-label="Buscar donantes"
				placeholder="Nombre o DNI"
				bind:value={query}
			/>
			<Select.Root bind:value={province} items={provinces} aria-label="Provincia" class="w-full">
				<Select.Trigger variant="filled" class="w-full" />
				<Select.Content sheet="touch">
					{#each provinces as option (option.id)}
						<Select.Item id={option.id}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<!-- The same select as a full-width filled button: it looks like the field above. -->
			<Select.Root bind:value={city} items={cities} aria-label="Ciudad" class="w-full">
				<Select.Trigger look="button" variant="filled" class="w-full" />
				<Select.Content sheet="touch">
					{#each cities as option (option.id)}
						<Select.Item id={option.id}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<Select.Root bind:value={province} items={provinces} aria-label="Provincia (botón)">
				<Select.Trigger look="button" size="sm" />
				<Select.Content sheet="touch">
					{#each provinces as option (option.id)}
						<Select.Item id={option.id}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<Button.Root class="w-full">Aplicar filtros</Button.Root>
		</div>
	{/snippet}
	{@render section('sheet-form', sheetForm)}

	{#snippet buttons()}
		<ButtonSizes />
		<ToggleBasic />
		<ToggleGroupBasic />
	{/snippet}
	{@render section('buttons', buttons)}

	{#snippet tabs()}
		<TabsBasic />
		<TabsVariants />
	{/snippet}
	{@render section('tabs', tabs)}

	{#snippet lists()}
		<MenuBasic />
		<SelectBasic />
		<ListboxBasic />
		<TreeBasic />
	{/snippet}
	{@render section('lists', lists)}

	{#snippet transfer()}
		<TransferListBasic />
	{/snippet}
	{@render section('transfer-list', transfer)}

	{#snippet choices()}
		<CheckboxBasic />
		<RadioGroupBasic />
		<SwitchBasic />
	{/snippet}
	{@render section('choices', choices)}

	{#snippet ranges()}
		<SliderBasic />
		<RatingBasic />
	{/snippet}
	{@render section('ranges', ranges)}

	{#snippet calendar()}
		<CalendarBasic />
	{/snippet}
	{@render section('calendar', calendar)}

	{#snippet clock()}
		<ClockBasic />
	{/snippet}
	{@render section('clock', clock)}

	{#snippet accordion()}
		<AccordionBasic />
	{/snippet}
	{@render section('accordion', accordion)}

	{#snippet navigation()}
		<SidebarBasic />
		<PaginationBasic />
	{/snippet}
	{@render section('navigation', navigation)}

	{#snippet overlays()}
		<DialogBasic />
		<DrawerBottom />
		<ToastBasic />
	{/snippet}
	{@render section('overlays', overlays)}

	{#snippet table()}
		<div class="w-full overflow-hidden"><TableSelection /></div>
		<div class="w-full overflow-hidden"><TableResizing /></div>
	{/snippet}
	{@render section('table', table)}

	{#snippet resizable()}
		<div class="w-full"><ResizableBasic /></div>
	{/snippet}
	{@render section('resizable', resizable)}
</main>
