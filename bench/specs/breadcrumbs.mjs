import { rx, sv, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'Links to other pages.' },
	hk: {
		imports: [ns('Breadcrumbs', 'breadcrumbs')],
		markup: `<Breadcrumbs.Root>
	<Breadcrumbs.List>
		<Breadcrumbs.Item>
			<Breadcrumbs.Link href="#patients">Patients</Breadcrumbs.Link>
			<Breadcrumbs.Separator />
		</Breadcrumbs.Item>
		<Breadcrumbs.Item>
			<Breadcrumbs.Link href="#ana">Ana María Ruiz</Breadcrumbs.Link>
			<Breadcrumbs.Separator />
		</Breadcrumbs.Item>
		<Breadcrumbs.Item>
			<Breadcrumbs.Link current>Treatment cycle {tick}</Breadcrumbs.Link>
		</Breadcrumbs.Item>
	</Breadcrumbs.List>
</Breadcrumbs.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Breadcrumb', 'breadcrumb')],
		markup: `<Breadcrumb.Root>
	<Breadcrumb.List>
		<Breadcrumb.Item><Breadcrumb.Link href="#patients">Patients</Breadcrumb.Link></Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item><Breadcrumb.Link href="#ana">Ana María Ruiz</Breadcrumb.Link></Breadcrumb.Item>
		<Breadcrumb.Separator />
		<Breadcrumb.Item><Breadcrumb.Page>Treatment cycle {tick}</Breadcrumb.Page></Breadcrumb.Item>
	</Breadcrumb.List>
</Breadcrumb.Root>`
	},
	'shadcn-react': {
		imports: [rx('Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator', 'breadcrumb')],
		markup: `<Breadcrumb>
	<BreadcrumbList>
		<BreadcrumbItem><BreadcrumbLink href="#patients">Patients</BreadcrumbLink></BreadcrumbItem>
		<BreadcrumbSeparator />
		<BreadcrumbItem><BreadcrumbLink href="#ana">Ana María Ruiz</BreadcrumbLink></BreadcrumbItem>
		<BreadcrumbSeparator />
		<BreadcrumbItem><BreadcrumbPage>Treatment cycle {tick}</BreadcrumbPage></BreadcrumbItem>
	</BreadcrumbList>
</Breadcrumb>`
	},
	mui: {
		imports: [m('Breadcrumbs'), m('Link'), m('Typography')],
		markup: `<Breadcrumbs aria-label="breadcrumb">
	<Link underline="hover" color="inherit" href="#patients">Patients</Link>
	<Link underline="hover" color="inherit" href="#ana">Ana María Ruiz</Link>
	<Typography sx={{ color: 'text.primary' }}>Treatment cycle {tick}</Typography>
</Breadcrumbs>`
	}
};
