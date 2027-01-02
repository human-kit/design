import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'drag',
		target: { role: 'separator' },
		by: { x: 80, y: 0 },
		result: { attribute: '[role="separator"]', name: 'aria-valuenow', not: '40' }
	},
	hk: {
		imports: [ns('Resizable', 'resizable')],
		script: `let size = $state(40);`,
		markup: `<div class="bg-surface h-64 w-[640px] overflow-hidden rounded-xl shadow-sm">
	<Resizable.Root bind:size min={20} max={70} label="Resize the list {tick}" class="h-full">
		{#snippet start()}<p class="p-3">Patients</p>{/snippet}
		{#snippet end()}<p class="p-3">Details</p>{/snippet}
	</Resizable.Root>
</div>`
	},
	'shadcn-svelte': {
		imports: [sv('Resizable', 'resizable')],
		markup: `<div class="h-64 w-[640px]">
	<Resizable.PaneGroup direction="horizontal" class="rounded-xl border">
		<Resizable.Pane defaultSize={40} minSize={20} maxSize={70}><p class="p-3">Patients {tick}</p></Resizable.Pane>
		<Resizable.Handle withHandle />
		<Resizable.Pane defaultSize={60}><p class="p-3">Details</p></Resizable.Pane>
	</Resizable.PaneGroup>
</div>`
	},
	'shadcn-react': {
		imports: [rx('ResizableHandle, ResizablePanel, ResizablePanelGroup', 'resizable')],
		markup: `<div style={{ height: 256, width: 640 }}>
	<ResizablePanelGroup orientation="horizontal" className="rounded-xl border">
		<ResizablePanel defaultSize="40%" minSize="20%" maxSize="70%"><p className="p-3">Patients {tick}</p></ResizablePanel>
		<ResizableHandle withHandle />
		<ResizablePanel defaultSize="60%"><p className="p-3">Details</p></ResizablePanel>
	</ResizablePanelGroup>
</div>`
	},
	mui: { na: 'MUI ships no resizable panels.' }
};
