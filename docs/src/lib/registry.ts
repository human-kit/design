import manifest from '../../../registry/registry.json';

export type ComponentEntry = { name: string; title: string; description: string };

// Installed by the parts that use them, with no page of their own.
const INTERNAL = new Set(['picker-panel']);

export const components: ComponentEntry[] = Object.entries(manifest.items)
	.filter(([name, item]) => item.type === 'registry:ui' && !INTERNAL.has(name))
	.map(([name, item]) => ({ name, title: item.title, description: item.description }));

/** The package of the CLI. The pages run it with the reader's package manager (cli-command). */
export const PACKAGE = '@human-kit/design';

/** The command as plain text, where there is no picker: npm's runner, the one every Node has. */
export const CLI = `npx ${PACKAGE}`;
