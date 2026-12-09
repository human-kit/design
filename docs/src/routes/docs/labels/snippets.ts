// The code the page shows, also read by its server load, which colours it.
export const add = 'add labels';

// A closing script tag in these strings would end the page's script block, thus it is split.
export const layout = `<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import { provideLabels } from '$lib/labels';

	let { children } = $props();

	provideLabels({
		close: 'Cerrar',
		dismiss: 'Descartar',
		previousMonth: 'Mes anterior',
		nextMonth: 'Mes siguiente',
		chooseDate: 'Elegir una fecha',
		showOptions: 'Mostrar opciones',
		noResults: 'Sin resultados',
		loading: 'Cargando',
		previousPage: 'Página anterior',
		nextPage: 'Página siguiente',
		page: (n) => \`Página \${n}\`,
		removeFile: (name) => \`Quitar \${name}\`
	});
</${'script'}>

{@render children()}`;

export const reactive = `<script lang="ts">
	import { provideLabels } from '$lib/labels';
	import { es, en } from '$lib/i18n';

	let { children } = $props();
	let language = $state<'es' | 'en'>('es');

	// A function is read each time a label is: the parts follow the language as it changes.
	provideLabels(() => (language === 'es' ? es : en));
</${'script'}>`;

export const prop = `<Dialog.Content closeLabel="Cerrar la ficha">…</Dialog.Content>`;
