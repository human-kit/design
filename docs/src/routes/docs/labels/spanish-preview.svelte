<!-- The parts below this one speak Spanish: the provider covers this subtree only. -->
<script lang="ts">
	import { provideLabels } from '@registry/lib/labels';
	import * as Pagination from '@registry/ui/pagination';
	import * as Spinner from '@registry/ui/spinner';
	import * as TransferList from '@registry/ui/transfer-list';

	provideLabels({
		available: 'Disponibles',
		selected: 'Elegidas',
		search: 'Buscar',
		searchIn: (list) => `Buscar en ${list}`,
		clearSearch: 'Borrar la búsqueda',
		nothingHere: 'No hay nada',
		noMatches: 'Sin coincidencias',
		pagination: 'Paginación',
		previousPage: 'Página anterior',
		nextPage: 'Página siguiente',
		page: (n) => `Página ${n}`,
		loading: 'Cargando'
	});

	const columns = [
		{ id: 'name', label: 'Nombre' },
		{ id: 'dob', label: 'Fecha de nacimiento' },
		{ id: 'doctor', label: 'Médico' },
		{ id: 'clinic', label: 'Clínica' }
	];

	let shown = $state(['name']);
	let page = $state(2);
</script>

<!-- `doc-block`: the prose's list and link styles stop at it, as they do at a demo. -->
<div class="doc-block border-line flex flex-col items-start gap-4 rounded-xl border p-4">
	<TransferList.Root
		class="w-full max-w-lg"
		aria-label="Columnas de la tabla"
		items={columns}
		bind:value={shown}
	/>
	<div class="flex items-center gap-4">
		<Pagination.Root bind:page count={8} />
		<Spinner.Root />
	</div>
</div>
