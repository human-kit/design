import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Treatments' },
		exact: false,
		result: { visible: '[data-bench-probe="fiv"]' }
	},
	hk: {
		imports: [ns('NavigationMenu', 'navigation-menu')],
		markup: `<NavigationMenu.Root aria-label="Clinic {tick}">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#fiv" description="In vitro fertilisation"><span data-bench-probe="fiv">FIV</span></NavigationMenu.Link>
				<NavigationMenu.Link href="#eggs" description="Keep your eggs for later">Egg freezing</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#team">Team</NavigationMenu.Link>
				<NavigationMenu.Link href="#visit">Find us in Rosario</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('NavigationMenu', 'navigation-menu')],
		markup: `<NavigationMenu.Root aria-label="Clinic {tick}">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#fiv"><span data-bench-probe="fiv">FIV</span></NavigationMenu.Link>
				<NavigationMenu.Link href="#eggs">Egg freezing</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#team">Team</NavigationMenu.Link>
				<NavigationMenu.Link href="#visit">Find us in Rosario</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>`
	},
	'shadcn-react': {
		imports: [rx('NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger', 'navigation-menu')],
		markup: `<NavigationMenu aria-label={\`Clinic \${tick}\`}>
	<NavigationMenuList>
		<NavigationMenuItem>
			<NavigationMenuTrigger>Treatments</NavigationMenuTrigger>
			<NavigationMenuContent>
				<NavigationMenuLink href="#fiv"><span data-bench-probe="fiv">FIV</span></NavigationMenuLink>
				<NavigationMenuLink href="#eggs">Egg freezing</NavigationMenuLink>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<NavigationMenuItem>
			<NavigationMenuTrigger>Clinic</NavigationMenuTrigger>
			<NavigationMenuContent>
				<NavigationMenuLink href="#team">Team</NavigationMenuLink>
				<NavigationMenuLink href="#visit">Find us in Rosario</NavigationMenuLink>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<NavigationMenuItem>
			<NavigationMenuLink href="#fees">Fees</NavigationMenuLink>
		</NavigationMenuItem>
	</NavigationMenuList>
</NavigationMenu>`
	},
	mui: { na: 'MUI ships no navigation menu.' }
};
