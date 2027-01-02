import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Show more' },
		result: { visible: '[data-bench-probe="morphed"]' }
	},
	hk: {
		imports: [ns('Button', 'button'), ns('Morph', 'morph')],
		script: `let open = $state(false);`,
		markup: `<div class="flex w-80 flex-col items-start gap-2">
	<Button.Root variant="outline" onclick={() => (open = !open)}>Show more</Button.Root>
	<Morph.Root watch={open}>
		<div class="rounded-xl border p-3">
			<p>Consent form missing {tick}.</p>
			{#if open}
				<p data-bench-probe="morphed">The patient has not signed it for the frozen transfer.</p>
			{/if}
		</div>
	</Morph.Root>
</div>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
