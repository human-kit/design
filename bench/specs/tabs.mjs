import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'tab', name: 'Treatments' },
		result: { visible: '[data-bench-probe="tab-treatments"]' }
	},
	hk: {
		imports: [ns('Tabs', 'tabs')],
		markup: `<Tabs.Root value="summary" class="w-full max-w-md">
	<Tabs.List aria-label="Patient record">
		<Tabs.Tab value="summary">Summary {tick}</Tabs.Tab>
		<Tabs.Tab value="treatments">Treatments</Tabs.Tab>
		<Tabs.Tab value="documents">Documents</Tabs.Tab>
		<Tabs.Tab value="billing">Billing</Tabs.Tab>
	</Tabs.List>
	<Tabs.Panel value="summary"><p>Last visit on 12 March.</p></Tabs.Panel>
	<Tabs.Panel value="treatments"><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></Tabs.Panel>
	<Tabs.Panel value="documents"><p>Twelve documents, all signed.</p></Tabs.Panel>
	<Tabs.Panel value="billing"><p>No invoices yet.</p></Tabs.Panel>
</Tabs.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Tabs from '#lib/components/ui/tabs/index.js';"],
		markup: `<Tabs.Root value="summary" class="w-full max-w-md">
	<Tabs.List aria-label="Patient record">
		<Tabs.Trigger value="summary">Summary {tick}</Tabs.Trigger>
		<Tabs.Trigger value="treatments">Treatments</Tabs.Trigger>
		<Tabs.Trigger value="documents">Documents</Tabs.Trigger>
		<Tabs.Trigger value="billing">Billing</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="summary"><p>Last visit on 12 March.</p></Tabs.Content>
	<Tabs.Content value="treatments"><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></Tabs.Content>
	<Tabs.Content value="documents"><p>Twelve documents, all signed.</p></Tabs.Content>
	<Tabs.Content value="billing"><p>No invoices yet.</p></Tabs.Content>
</Tabs.Root>`
	},
	'shadcn-react': {
		imports: ["import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';"],
		markup: `<Tabs defaultValue="summary" className="w-full max-w-md">
	<TabsList aria-label="Patient record">
		<TabsTrigger value="summary">Summary {tick}</TabsTrigger>
		<TabsTrigger value="treatments">Treatments</TabsTrigger>
		<TabsTrigger value="documents">Documents</TabsTrigger>
		<TabsTrigger value="billing">Billing</TabsTrigger>
	</TabsList>
	<TabsContent value="summary"><p>Last visit on 12 March.</p></TabsContent>
	<TabsContent value="treatments"><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></TabsContent>
	<TabsContent value="documents"><p>Twelve documents, all signed.</p></TabsContent>
	<TabsContent value="billing"><p>No invoices yet.</p></TabsContent>
</Tabs>`
	},
	'mui': {
		imports: ["import Box from '@mui/material/Box';", "import Tab from '@mui/material/Tab';", "import Tabs from '@mui/material/Tabs';"],
		hooks: `const [tab, setTab] = useState(0);`,
		markup: `<Box sx={{ width: '100%', maxWidth: 448 }}>
	<Tabs value={tab} onChange={(_, value) => setTab(value)} aria-label="Patient record">
		<Tab label={\`Summary \${tick}\`} id={\`\${uid}-tab-0\`} aria-controls={\`\${uid}-tabpanel-0\`} />
		<Tab label="Treatments" id={\`\${uid}-tab-1\`} aria-controls={\`\${uid}-tabpanel-1\`} />
		<Tab label="Documents" id={\`\${uid}-tab-2\`} aria-controls={\`\${uid}-tabpanel-2\`} />
		<Tab label="Billing" id={\`\${uid}-tab-3\`} aria-controls={\`\${uid}-tabpanel-3\`} />
	</Tabs>
	<div role="tabpanel" hidden={tab !== 0} id={\`\${uid}-tabpanel-0\`} aria-labelledby={\`\${uid}-tab-0\`}>{tab === 0 && <Box sx={{ p: 3 }}><p>Last visit on 12 March.</p></Box>}</div>
	<div role="tabpanel" hidden={tab !== 1} id={\`\${uid}-tabpanel-1\`} aria-labelledby={\`\${uid}-tab-1\`}>{tab === 1 && <Box sx={{ p: 3 }}><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></Box>}</div>
	<div role="tabpanel" hidden={tab !== 2} id={\`\${uid}-tabpanel-2\`} aria-labelledby={\`\${uid}-tab-2\`}>{tab === 2 && <Box sx={{ p: 3 }}><p>Twelve documents, all signed.</p></Box>}</div>
	<div role="tabpanel" hidden={tab !== 3} id={\`\${uid}-tabpanel-3\`} aria-labelledby={\`\${uid}-tab-3\`}>{tab === 3 && <Box sx={{ p: 3 }}><p>No invoices yet.</p></Box>}</div>
</Box>`
	}
};
