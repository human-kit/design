import { m, def } from './_compare.mjs';
import { icon, ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: { type: 'none', reason: 'Links to other pages.' },
	hk: {
		imports: [ns('NavList', 'nav-list'), icon('Calendar', 'calendar'), icon('Inbox', 'inbox'), icon('Users', 'users')],
		markup: `<NavList.Root class="w-56">
	<NavList.Group>
		<NavList.Item href="#inbox" icon={Inbox} count={tick + 4}>Inbox</NavList.Item>
		<NavList.Item href="#calendar" icon={Calendar} current>Calendar</NavList.Item>
		<NavList.Item href="#patients" icon={Users}>Patients</NavList.Item>
	</NavList.Group>
	<NavList.Group heading="Laboratory">
		<NavList.Item href="#cultures" count={12}>Cultures</NavList.Item>
	</NavList.Group>
</NavList.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships navigation rows only as part of Sidebar, measured there.' },
	'shadcn-react': { na: 'shadcn ships navigation rows only as part of Sidebar, measured there.' },
	mui: {
		imports: [m('List'), m('ListItemButton'), m('ListItemIcon'), m('ListItemText'), m('ListSubheader'), def('InboxIcon', '@mui/icons-material/Inbox'), def('EventIcon', '@mui/icons-material/Event'), def('PeopleIcon', '@mui/icons-material/People')],
		markup: `<List component="nav" sx={{ width: 224 }}>
	<ListItemButton component="a" href="#inbox"><ListItemIcon><InboxIcon /></ListItemIcon><ListItemText primary="Inbox" /><span>{tick + 4}</span></ListItemButton>
	<ListItemButton component="a" href="#calendar" selected aria-current="page"><ListItemIcon><EventIcon /></ListItemIcon><ListItemText primary="Calendar" /></ListItemButton>
	<ListItemButton component="a" href="#patients"><ListItemIcon><PeopleIcon /></ListItemIcon><ListItemText primary="Patients" /></ListItemButton>
	<ListSubheader>Laboratory</ListSubheader>
	<ListItemButton component="a" href="#cultures"><ListItemText primary="Cultures" /><span>12</span></ListItemButton>
</List>`
	}
};
