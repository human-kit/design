import type { GanttDependency, GanttRow, GanttTask } from '@registry/ui/gantt';

/** A new embryology lab, from the plans to the first patient. */
export const tasks: GanttTask[] = [
	{ id: 'plans', title: 'Plans', tone: 'violet' },
	{
		id: 1,
		title: 'Floor plan',
		parentId: 'plans',
		start: '2026-03-02',
		end: '2026-03-06',
		progress: 100,
		tone: 'violet'
	},
	{
		id: 2,
		title: 'City permit',
		parentId: 'plans',
		start: '2026-03-09',
		end: '2026-03-18',
		progress: 60,
		tone: 'violet'
	},
	{ id: 'works', title: 'Works', tone: 'blue' },
	{
		id: 3,
		title: 'Demolition',
		parentId: 'works',
		start: '2026-03-12',
		end: '2026-03-17',
		progress: 30
	},
	{ id: 4, title: 'Electrical', parentId: 'works', start: '2026-03-19', end: '2026-03-27' },
	{ id: 5, title: 'Clean room', parentId: 'works', start: '2026-03-30', end: '2026-04-10' },
	{ id: 'equipment', title: 'Equipment', tone: 'teal' },
	{
		id: 6,
		title: 'Incubators from Córdoba',
		parentId: 'equipment',
		start: '2026-03-16',
		end: '2026-04-03',
		progress: 20,
		tone: 'teal'
	},
	{
		id: 7,
		title: 'Calibration',
		parentId: 'equipment',
		start: '2026-04-13',
		end: '2026-04-17',
		tone: 'teal'
	},
	{ id: 8, title: 'First patient', start: '2026-04-20', milestone: true, tone: 'pink' }
];

export const dependencies: GanttDependency[] = [
	{ from: 1, to: 2 },
	// The permit ends after the demolition starts: this one is late.
	{ from: 2, to: 3 },
	{ from: 3, to: 4 },
	{ from: 4, to: 5 },
	{ from: 5, to: 7 },
	{ from: 6, to: 7 },
	{ from: 7, to: 8 }
];

export const rooms: GanttRow[] = [
	{ id: 'or1', title: 'Operating room' },
	{ id: 'transfer', title: 'Transfer room' },
	{ id: 'scan', title: 'Ultrasound' }
];

const at = (day: number, time: string) =>
	`2026-03-${String(day).padStart(2, '0')}T${time}:00-03:00`;

export const bookings: GanttTask[] = [
	{ id: 1, rowId: 'or1', title: 'Sosa', start: at(9, '08:00'), end: at(9, '09:30'), tone: 'pink' },
	{ id: 2, rowId: 'or1', title: 'Ríos', start: at(9, '10:00'), end: at(9, '11:30'), tone: 'pink' },
	{
		id: 3,
		rowId: 'or1',
		title: 'Cleaning',
		start: at(9, '11:00'),
		end: at(9, '12:00'),
		tone: 'gray'
	},
	{
		id: 4,
		rowId: 'transfer',
		title: 'Luna',
		start: at(9, '09:00'),
		end: at(9, '10:00'),
		tone: 'violet'
	},
	{
		id: 5,
		rowId: 'transfer',
		title: 'Paz',
		start: at(9, '12:00'),
		end: at(9, '13:00'),
		tone: 'violet'
	},
	{ id: 6, rowId: 'scan', title: 'Godoy', start: at(9, '08:30'), end: at(9, '09:00') },
	{ id: 7, rowId: 'scan', title: 'Vera', start: at(9, '10:30'), end: at(9, '11:15') }
];
