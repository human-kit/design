<script lang="ts">
	import * as Reasoning from '@registry/ui/reasoning';
	import type { ReasoningSource } from '@registry/ui/reasoning';

	const sources: ReasoningSource[] = [
		{
			title: 'Calendario Nacional de Vacunación 2026',
			url: 'https://www.argentina.gob.ar/salud/vacunas/calendario'
		},
		{
			title: 'Vacuna antigripal: quiénes deben recibirla',
			url: 'https://www.argentina.gob.ar/salud/vacunas/antigripal'
		},
		{
			title: 'Recomendaciones de vacunación en adultos',
			url: 'https://www.sap.org.ar/recomendaciones/vacunas-adultos'
		},
		{
			title: 'Centros de vacunación de la Ciudad',
			url: 'https://buenosaires.gob.ar/salud/vacunacion/centros'
		},
		{
			title: 'Vacunas en el embarazo',
			url: 'https://www.hospitalitaliano.org.ar/vacunas-embarazo'
		}
	];

	const endedAt = Date.UTC(2026, 11, 18, 11, 2, 8);
	const startedAt = endedAt - 8_000;
</script>

<!-- The sources of the whole run, at its foot: a row of chips that opens on their list. -->
<Reasoning.Root class="w-full max-w-md" defaultOpen>
	<Reasoning.Trigger {startedAt} {endedAt} />
	<Reasoning.Content maxHeight="24rem">
		<p>
			Adults over 65 get the flu shot every year and one dose of the pneumococcal vaccine, both free
			at any public vaccination centre with their DNI.
		</p>
		<Reasoning.Sources {sources} />
	</Reasoning.Content>
</Reasoning.Root>
