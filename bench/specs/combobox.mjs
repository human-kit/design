import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'combobox' },
		result: { visible: '[role="listbox"]' }
	},
	hk: {
		imports: [ns('Combobox', 'combobox')],
		data: ['FRUITS'],
		script: `let pick = $state<string | number | null | (string | number)[]>(null);`,
		markup: `<Combobox.Root class="w-64" aria-label="Fruit" placeholder="Search a fruit {tick}" bind:value={pick}>
	{#each FRUITS as option (option.id)}
		<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
	{/each}
</Combobox.Root>`
	},
	'shadcn-svelte': {
		imports: ["import CheckIcon from '@lucide/svelte/icons/check';", "import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';", "import { tick as nextTick } from 'svelte';", "import * as Command from '#lib/components/ui/command/index.js';", "import * as Popover from '#lib/components/ui/popover/index.js';", "import { Button } from '#lib/components/ui/button/index.js';", "import { cn } from '#lib/utils.js';"],
		data: ['FRUITS'],
		script: `let pickOpen = $state(false);
let pick = $state('');
let pickTrigger = $state<HTMLButtonElement>(null!);
const pickLabel = $derived(FRUITS.find((option) => option.id === pick)?.label);
function pickClose() {
	pickOpen = false;
	nextTick().then(() => pickTrigger.focus());
}`,
		markup: `<Popover.Root bind:open={pickOpen}>
	<Popover.Trigger bind:ref={pickTrigger}>
		{#snippet child({ props })}
			<Button {...props} variant="outline" class="w-64 justify-between" role="combobox" aria-expanded={pickOpen}>
				{pickLabel || 'Search a fruit'}
				<ChevronsUpDownIcon class="opacity-50" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-64 p-0">
		<Command.Root>
			<Command.Input placeholder="Search a fruit" />
			<Command.List>
				<Command.Empty>No results.</Command.Empty>
				<Command.Group>
					{#each FRUITS as option (option.id)}
						<Command.Item value={option.label} onSelect={() => { pick = option.id; pickClose(); }}>
							<CheckIcon class={cn(pick !== option.id && 'text-transparent')} />
							{option.label}
						</Command.Item>
					{/each}
				</Command.Group>
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>`
	},
	'shadcn-react': {
		imports: ["import { Check, ChevronsUpDown } from 'lucide-react';", "import { cn } from '@/lib/utils';", "import { Button } from '@/components/ui/button';", "import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';", "import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';"],
		data: ['FRUITS'],
		hooks: `const [pickOpen, setPickOpen] = useState(false);
const [pick, setPick] = useState('');`,
		markup: `<Popover open={pickOpen} onOpenChange={setPickOpen}>
	<PopoverTrigger asChild>
		<Button variant="outline" role="combobox" aria-expanded={pickOpen} className="w-64 justify-between">
			{pick ? FRUITS.find((option) => option.id === pick)?.label : 'Search a fruit'}
			<ChevronsUpDown className="opacity-50" />
		</Button>
	</PopoverTrigger>
	<PopoverContent className="w-64 p-0">
		<Command>
			<CommandInput placeholder="Search a fruit" className="h-9" />
			<CommandList>
				<CommandEmpty>No results.</CommandEmpty>
				<CommandGroup>
					{FRUITS.map((option) => (
						<CommandItem
							key={option.id}
							value={option.label}
							onSelect={() => {
								setPick(option.id === pick ? '' : option.id);
								setPickOpen(false);
							}}
						>
							{option.label}
							<Check className={cn('ml-auto', pick === option.id ? 'opacity-100' : 'opacity-0')} />
						</CommandItem>
					))}
				</CommandGroup>
			</CommandList>
		</Command>
	</PopoverContent>
</Popover>`
	},
	'mui': {
		imports: ["import Autocomplete from '@mui/material/Autocomplete';", "import TextField from '@mui/material/TextField';"],
		data: ['FRUITS'],
		markup: `<Autocomplete
	options={FRUITS}
	sx={{ width: 256 }}
	renderInput={(params) => <TextField {...params} label="Fruit" placeholder={\`Search a fruit \${tick}\`} />}
/>`
	}
};
