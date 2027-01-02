// Import lines of the comparison libraries, written the way each one's docs import a component.

/** shadcn/ui: `import { a, b } from '@/components/ui/<name>'` */
export const rx = (names, name) => `import { ${names} } from '@/components/ui/${name}';`;

/** shadcn/ui icons. */
export const lucide = (names) => `import { ${names} } from 'lucide-react';`;

/** shadcn-svelte: `import * as Alias from '<name>'` */
export const sv = (alias, name) => `import * as ${alias} from '#lib/components/ui/${name}/index.js';`;

/** shadcn-svelte: `import { a, b } from '<name>'` */
export const svn = (names, name) => `import { ${names} } from '#lib/components/ui/${name}/index.js';`;

/** shadcn-svelte icons. */
export const svIcon = (alias, name) => `import ${alias} from '@lucide/svelte/icons/${name}';`;

/** MUI, one path per component, the form that keeps the bundle small. */
export const m = (name) => `import ${name} from '@mui/material/${name}';`;

export const def = (name, from) => `import ${name} from '${from}';`;

/** What MUI X's date and time components need around them. */
export const pickers = [
	def('dayjs', 'dayjs'),
	`import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';`,
	`import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';`
];
