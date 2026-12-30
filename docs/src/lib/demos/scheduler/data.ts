import type { SchedulerEvent } from '@registry/ui/scheduler';

/** A week at a clinic, written in its own time. */
const at = (day: number, time: string) =>
	`2026-03-${String(day).padStart(2, '0')}T${time}:00-03:00`;
const date = (day: number) => `2026-03-${String(day).padStart(2, '0')}`;

export const events: SchedulerEvent[] = [
	{ id: 1, title: 'Morning round', start: at(9, '08:00'), end: at(9, '09:00'), tone: 'gray' },
	{ id: 2, title: 'Scan: Martina Sosa', start: at(9, '09:30'), end: at(9, '11:00') },
	{ id: 3, title: 'Call the lab', start: at(9, '10:00'), end: at(9, '10:15'), tone: 'amber' },
	{
		id: 4,
		title: 'Consultation: Julieta Paz',
		start: at(9, '10:00'),
		end: at(9, '11:30'),
		tone: 'teal'
	},
	{ id: 5, title: 'Congress in Córdoba', start: date(10), end: date(12), tone: 'violet' },
	{
		id: 6,
		title: 'Retrieval: Camila Ríos',
		start: at(10, '09:00'),
		end: at(10, '10:30'),
		tone: 'pink'
	},
	{ id: 7, title: 'Team meeting', start: at(11, '12:00'), end: at(11, '13:00'), tone: 'green' },
	{ id: 8, title: 'Night shift', start: at(11, '22:00'), end: at(12, '06:00'), tone: 'gray' },
	{
		id: 9,
		title: 'Transfer: Sofía Luna',
		start: at(12, '09:00'),
		end: at(12, '09:45'),
		tone: 'pink'
	},
	{ id: 10, title: 'Audit', start: date(13), end: date(13), tone: 'orange' },
	{
		id: 11,
		title: 'Follow-up: Lucía Vera',
		start: at(13, '11:00'),
		end: at(13, '11:30'),
		tone: 'teal'
	},
	{ id: 12, title: 'Vacation: Dr. Ferreyra', start: date(5), end: date(10), tone: 'cyan' },
	{ id: 13, title: 'Scan: Emilia Godoy', start: at(9, '14:00'), end: at(9, '14:30') },
	{ id: 14, title: 'Holiday', start: date(23), end: date(24), tone: 'red' },
	{ id: 15, title: 'Billing', start: at(9, '15:00'), end: at(9, '16:00'), tone: 'green' }
];
