import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Actions' },
		exact: false,
		result: { visible: '[role="menu"]' }
	},
	hk: {
		imports: [ns('Menu', 'menu')],
		markup: `<Menu.Root>
	<Menu.Trigger>Actions {tick}</Menu.Trigger>
	<Menu.Content>
		<Menu.Item>Edit</Menu.Item>
		<Menu.Item>Duplicate</Menu.Item>
		<Menu.Item>Print</Menu.Item>
		<Menu.Separator />
		<Menu.Item intent="danger">Delete</Menu.Item>
	</Menu.Content>
</Menu.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';", "import { buttonVariants } from '#lib/components/ui/button/index.js';"],
		markup: `<DropdownMenu.Root>
	<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline' })}>Actions {tick}</DropdownMenu.Trigger>
	<DropdownMenu.Content>
		<DropdownMenu.Item>Edit</DropdownMenu.Item>
		<DropdownMenu.Item>Duplicate</DropdownMenu.Item>
		<DropdownMenu.Item>Print</DropdownMenu.Item>
		<DropdownMenu.Separator />
		<DropdownMenu.Item variant="destructive">Delete</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>`
	},
	'shadcn-react': {
		imports: ["import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';", "import { Button } from '@/components/ui/button';"],
		markup: `<DropdownMenu>
	<DropdownMenuTrigger asChild>
		<Button variant="outline">Actions {tick}</Button>
	</DropdownMenuTrigger>
	<DropdownMenuContent>
		<DropdownMenuItem>Edit</DropdownMenuItem>
		<DropdownMenuItem>Duplicate</DropdownMenuItem>
		<DropdownMenuItem>Print</DropdownMenuItem>
		<DropdownMenuSeparator />
		<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
	</DropdownMenuContent>
</DropdownMenu>`
	},
	'mui': {
		imports: ["import Button from '@mui/material/Button';", "import Divider from '@mui/material/Divider';", "import Menu from '@mui/material/Menu';", "import MenuItem from '@mui/material/MenuItem';"],
		hooks: `const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
const closeMenu = () => setMenuAnchor(null);`,
		markup: `<>
	<Button
		variant="outlined"
		id={\`\${uid}-actions\`}
		aria-controls={menuAnchor ? \`\${uid}-actions-menu\` : undefined}
		aria-haspopup="true"
		aria-expanded={menuAnchor ? 'true' : undefined}
		onClick={(event) => setMenuAnchor(event.currentTarget)}
	>
		Actions {tick}
	</Button>
	<Menu id={\`\${uid}-actions-menu\`} anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} slotProps={{ list: { 'aria-labelledby': \`\${uid}-actions\` } }}>
		<MenuItem onClick={closeMenu}>Edit</MenuItem>
		<MenuItem onClick={closeMenu}>Duplicate</MenuItem>
		<MenuItem onClick={closeMenu}>Print</MenuItem>
		<Divider />
		<MenuItem onClick={closeMenu} sx={{ color: 'error.main' }}>Delete</MenuItem>
	</Menu>
</>`
	}
};
