import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'press',
		target: { css: '[role="treeitem"][aria-expanded="false"]' },
		key: 'ArrowRight',
		result: { visible: '[data-bench-probe="scan"]' }
	},
	hk: {
		imports: [ns('Tree', 'tree')],
		markup: `<Tree.Root aria-label="Patient files {tick}" class="w-64" defaultExpandedKeys={['labs']}>
	<Tree.Item id="labs" title="Lab results">
		<Tree.Item id="blood" title="Blood panel, March" />
		<Tree.Item id="hormones" title="Hormone levels" />
	</Tree.Item>
	<Tree.Item id="scans" title="Scans">
		<Tree.Item id="ultrasound" title="Ultrasound, week 8" data-bench-probe="scan" />
	</Tree.Item>
	<Tree.Item id="consent" title="Consent form" />
</Tree.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no tree view.' },
	'shadcn-react': { na: 'shadcn ships no tree view.' },
	mui: {
		imports: [`import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';`, `import { TreeItem } from '@mui/x-tree-view/TreeItem';`],
		markup: `<SimpleTreeView aria-label={\`Patient files \${tick}\`} defaultExpandedItems={[\`\${uid}-labs\`]} sx={{ width: 256 }}>
	<TreeItem itemId={\`\${uid}-labs\`} label="Lab results">
		<TreeItem itemId={\`\${uid}-blood\`} label="Blood panel, March" />
		<TreeItem itemId={\`\${uid}-hormones\`} label="Hormone levels" />
	</TreeItem>
	<TreeItem itemId={\`\${uid}-scans\`} label="Scans">
		<TreeItem itemId={\`\${uid}-ultrasound\`} label={<span data-bench-probe="scan">Ultrasound, week 8</span>} />
	</TreeItem>
	<TreeItem itemId={\`\${uid}-consent\`} label="Consent form" />
</SimpleTreeView>`
	}
};
