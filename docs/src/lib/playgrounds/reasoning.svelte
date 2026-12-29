<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline', 'filled'], default: 'ghost' },
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' },
		{ type: 'boolean', name: 'streaming', default: false, own: true },
		{ type: 'boolean', name: 'open', default: true, own: true },
		// Not props: what the content holds.
		{ type: 'boolean', name: 'steps', default: true },
		{ type: 'boolean', name: 'error', default: false, when: (values) => values.steps === true },
		{ type: 'boolean', name: 'sources', default: true }
	];

	const TEXT =
		'The guards of the Hospital de Clínicas are published each month as a PDF. I will look for December and check the night guards.';
</script>

<script lang="ts">
	import * as Reasoning from '@registry/ui/reasoning';
	import type { ReasoningSize, ReasoningVariant } from '@registry/ui/reasoning';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const SOURCES = [
		{
			title: 'Guardias de Clínica Médica, diciembre 2026',
			url: 'https://www.hospitaldeclinicas.uba.ar/guardias/diciembre-2026'
		},
		{
			title: 'Hospital de Clínicas José de San Martín',
			url: 'https://www.hospitaldeclinicas.uba.ar/'
		}
	];
	const INPUT = '{ "service": "clinica-medica", "shift": "night" }';
	const endedAt = Date.UTC(2026, 11, 18, 13, 30, 12);
	const startedAt = endedAt - 12_000;

	function code(values: Values) {
		const root = props(values, controls, ['open', 'steps', 'error', 'sources']);
		const open = values.open ? ' defaultOpen' : '';
		const last = values.streaming ? 'running' : values.error ? 'error' : 'done';
		const steps = values.steps
			? `
		<Reasoning.Steps aria-label="Steps">
			<Reasoning.Step kind="search" label="Searching the guard schedule" duration={2400}>
				<Reasoning.StepTrigger />
			</Reasoning.Step>
			<Reasoning.Step kind="tool" status="${last}" label="Checking the free slots"${values.error ? ' onRetry={retry}' : ''}>
				<Reasoning.StepTrigger />${values.error ? '\n\t\t\t\t<Reasoning.StepRetry />' : ''}
				<Reasoning.StepContent>
					<Reasoning.StepInput value={input} />
				</Reasoning.StepContent>
			</Reasoning.Step>
		</Reasoning.Steps>`
			: '';
		const sources = values.sources ? '\n\t\t<Reasoning.Sources {sources} />' : '';
		// A closing script tag in this string would end this block, thus it is split.
		const data = [
			values.steps ? `\n\tconst input = '${INPUT}';` : '',
			values.steps && values.error ? '\n\tconst retry = () => {};' : '',
			values.sources
				? `\n\tconst sources = [\n${SOURCES.map((s) => `\t\t{ title: '${s.title}', url: '${s.url}' }`).join(',\n')}\n\t];`
				: ''
		].join('');
		return `<script lang="ts">
	import * as Reasoning from '$lib/components/ui/reasoning';${data}
</${'script'}>

<Reasoning.Root${root}${open}>
	<Reasoning.Trigger />
	<Reasoning.Content>
		<p>${TEXT}</p>${steps}${sources}
		<Reasoning.JumpToLatest />
	</Reasoning.Content>
</Reasoning.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- Bound both ways: the content opened in the preview is open in the toolbar too. -->
		<Reasoning.Root
			class="w-96 max-w-full"
			variant={values.variant as ReasoningVariant}
			size={values.size as ReasoningSize}
			streaming={values.streaming as boolean}
			bind:open={() => values.open as boolean, (open) => (values.open = open ?? false)}
		>
			<Reasoning.Trigger
				startedAt={values.streaming ? undefined : startedAt}
				endedAt={values.streaming ? undefined : endedAt}
			/>
			<Reasoning.Content>
				<p>{TEXT}</p>
				{#if values.steps}
					<Reasoning.Steps aria-label="Steps">
						<Reasoning.Step kind="search" label="Searching the guard schedule" duration={2400}>
							<Reasoning.StepTrigger />
							<Reasoning.StepContent>
								<Reasoning.Sources sources={SOURCES} />
							</Reasoning.StepContent>
						</Reasoning.Step>
						<Reasoning.Step
							kind="tool"
							status={values.streaming ? 'running' : values.error ? 'error' : 'done'}
							label="Checking the free slots"
							duration={values.streaming ? undefined : 1400}
						>
							<Reasoning.StepTrigger />
							<Reasoning.StepRetry />
							<Reasoning.StepContent>
								<Reasoning.StepInput value={INPUT} />
							</Reasoning.StepContent>
						</Reasoning.Step>
						{#if values.streaming}
							<Reasoning.Step kind="read" status="pending" label="Reading the December PDF">
								<Reasoning.StepTrigger />
							</Reasoning.Step>
						{/if}
					</Reasoning.Steps>
				{/if}
				{#if values.sources}
					<Reasoning.Sources sources={SOURCES} />
				{/if}
				<Reasoning.JumpToLatest />
			</Reasoning.Content>
		</Reasoning.Root>
	{/snippet}
</Playground>
