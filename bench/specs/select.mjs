import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'combobox' },
		result: { visible: '[role="listbox"]' }
	},
	hk: {
		imports: [ns('Select', 'select')],
		data: ['FRUITS'],
		script: `let fruit = $state<string | number | null>('apple');`,
		markup: `<Select.Root bind:value={fruit} name="fruit-{uid}" items={FRUITS} class="w-64">
	<Select.Label>Fruit {tick}</Select.Label>
	<Select.Trigger />
	<Select.Content>
		{#each FRUITS as option (option.id)}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Select from '#lib/components/ui/select/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		data: ['FRUITS'],
		script: `let fruit = $state('apple');
const fruitLabel = $derived(FRUITS.find((option) => option.id === fruit)?.label ?? 'Choose a fruit');`,
		markup: `<div style="display:flex;flex-direction:column;gap:4px">
	<Label id={\`\${uid}-fruit\`}>Fruit {tick}</Label>
	<Select.Root type="single" name="fruit" bind:value={fruit}>
		<Select.Trigger class="w-64" aria-labelledby={\`\${uid}-fruit\`}>{fruitLabel}</Select.Trigger>
		<Select.Content>
			{#each FRUITS as option (option.id)}
				<Select.Item value={option.id} label={option.label}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';", "import { Label } from '@/components/ui/label';"],
		data: ['FRUITS'],
		hooks: `const [fruit, setFruit] = useState('apple');`,
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
	<Label id={\`\${uid}-fruit\`}>Fruit {tick}</Label>
	<Select name="fruit" value={fruit} onValueChange={setFruit}>
		<SelectTrigger className="w-64" aria-labelledby={\`\${uid}-fruit\`}>
			<SelectValue placeholder="Choose a fruit" />
		</SelectTrigger>
		<SelectContent>
			<SelectGroup>
				{FRUITS.map((option) => (
					<SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>
				))}
			</SelectGroup>
		</SelectContent>
	</Select>
</div>`
	},
	'mui': {
		imports: ["import FormControl from '@mui/material/FormControl';", "import InputLabel from '@mui/material/InputLabel';", "import MenuItem from '@mui/material/MenuItem';", "import Select from '@mui/material/Select';"],
		data: ['FRUITS'],
		hooks: `const [fruit, setFruit] = useState('apple');`,
		markup: `<FormControl sx={{ width: 256 }}>
	<InputLabel id={\`\${uid}-fruit\`}>Fruit {tick}</InputLabel>
	<Select labelId={\`\${uid}-fruit\`} label="Fruit" name="fruit" value={fruit} onChange={(event) => setFruit(event.target.value)}>
		{FRUITS.map((option) => (
			<MenuItem key={option.id} value={option.id}>{option.label}</MenuItem>
		))}
	</Select>
</FormControl>`
	}
};
