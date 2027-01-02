// Import lines of the hk design specs, written the way the kit's docs import a component.

const from = (name) => `#lib/components/ui/${name}/index.ts`;

/** `import * as Alias from '<component>'` */
export const ns = (alias, name) => `import * as ${alias} from '${from(name)}';`;

/** `import { a, b } from '<component>'` */
export const named = (names, name) => `import { ${names} } from '${from(name)}';`;

export const icon = (alias, name) => `import ${alias} from '@lucide/svelte/icons/${name}';`;
