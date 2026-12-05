<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['none', 'single', 'multiple'],
			default: 'none'
		},
		{
			type: 'choice',
			name: 'keyboardNavigation',
			options: ['grid', 'row', 'none'],
			default: 'grid'
		}
	];

	const PATIENTS = [
		{
			id: 'p1',
			name: 'Ana Gómez',
			status: 'Stimulation',
			tone: 'blue',
			doctor: 'Dr. Ruiz',
			cycle: 12
		},
		{
			id: 'p2',
			name: 'Lucía Pérez',
			status: 'Transfer',
			tone: 'violet',
			doctor: 'Dr. Vega',
			cycle: 3
		},
		{
			id: 'p3',
			name: 'Marta Díaz',
			status: 'Pregnant',
			tone: 'green',
			doctor: 'Dr. Ruiz',
			cycle: 21
		}
	] as const;
</script>

<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Badge from '@registry/ui/badge';
	import * as Table from '@registry/ui/table';
	import { tableStyles } from '@registry/ui/table';
	import type { TableKeyboardNavigation, TableSelectionMode } from '@human-kit/ui/table';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		// The checkbox column only means something while rows can be chosen.
		const check = values.selectionMode !== 'none';
		const head = check
			? `\n\t\t\t<Table.Head id="select" width={40} class={tableStyles.check()}><Table.Checkbox /></Table.Head>`
			: '';
		const cell = check
			? `\n\t\t\t\t<Table.Cell class={tableStyles.check()}><Table.Checkbox /></Table.Cell>`
			: '';
		const styles = check ? `\n\timport { tableStyles } from '$lib/components/ui/table';` : '';
		const parts = `\n\timport * as Avatar from '$lib/components/ui/avatar';\n\timport * as Badge from '$lib/components/ui/badge';`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Table from '$lib/components/ui/table';${styles}${parts}
</${'script'}>

<Table.Root aria-label="Patients"${props(values, controls)}>
	<Table.Header>
		<Table.Row>${head}
			<Table.Head id="name" rowHeader>Patient</Table.Head>
			<Table.Head id="status">Status</Table.Head>
			<Table.Head id="cycle" class="text-end">Cycle day</Table.Head>
			<Table.Head id="doctor">Doctor</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each patients as patient (patient.id)}
			<Table.Row id={patient.id}>${cell}
				<Table.Cell>
					<span class="flex items-center gap-2">
						<Avatar.Root name={patient.name} size="sm" decorative />
						{patient.name}
					</span>
				</Table.Cell>
				<Table.Cell><Badge.Root tone={patient.tone}>{patient.status}</Badge.Root></Table.Cell>
				<Table.Cell class="text-end tabular-nums">{patient.cycle}</Table.Cell>
				<Table.Cell class="text-ink-muted">{patient.doctor}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- Columns take their order as they register, so the checkbox column, which comes and goes, redraws the table. The modes themselves change in place. -->
		{#key values.selectionMode !== 'none'}
			<Table.Root
				aria-label="Patients"
				variant={values.variant as 'outline' | 'filled' | 'ghost'}
				selectionMode={values.selectionMode as TableSelectionMode}
				keyboardNavigation={values.keyboardNavigation as TableKeyboardNavigation}
				frameClass="w-lg max-w-full"
			>
				<Table.Header>
					<Table.Row>
						{#if values.selectionMode !== 'none'}
							<Table.Head id="select" width={40} class={tableStyles.check()}
								><Table.Checkbox /></Table.Head
							>
						{/if}
						<Table.Head id="name" rowHeader>Patient</Table.Head>
						<Table.Head id="status">Status</Table.Head>
						<Table.Head id="cycle" class="text-end">Cycle day</Table.Head>
						<Table.Head id="doctor">Doctor</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each PATIENTS as patient (patient.id)}
						<Table.Row id={patient.id}>
							{#if values.selectionMode !== 'none'}
								<Table.Cell class={tableStyles.check()}><Table.Checkbox /></Table.Cell>
							{/if}
							<Table.Cell>
								<span class="flex items-center gap-2">
									<Avatar.Root name={patient.name} size="sm" decorative />
									{patient.name}
								</span>
							</Table.Cell>
							<Table.Cell><Badge.Root tone={patient.tone}>{patient.status}</Badge.Root></Table.Cell>
							<Table.Cell class="text-end tabular-nums">{patient.cycle}</Table.Cell>
							<Table.Cell class="text-ink-muted">{patient.doctor}</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		{/key}
	{/snippet}
</Playground>
