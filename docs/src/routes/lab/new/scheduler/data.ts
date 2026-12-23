import type { SchedulerEvent } from '@registry/ui/scheduler';

export type Visit = SchedulerEvent & { place?: string; people?: string[]; note?: string };

type Row = [
	day: number,
	from: string,
	to: string,
	title: string,
	tone: Visit['tone'],
	place?: string,
	people?: string[],
	note?: string
];

// Days counted from today, so the page always has a today with a full day in it.
const rows: Row[] = [
	[0, '08:00', '08:45', 'Morning round', 'gray', 'Second floor', ['Dra. Ferreyra', 'Lic. Molina']],
	[
		0,
		'09:00',
		'10:30',
		'Scan: Martina Sosa',
		'blue',
		'Room 3',
		['Dr. Ibáñez', 'Martina Sosa'],
		'Day 8 of stimulation. Bring the last hormone panel.'
	],
	[0, '10:45', '11:15', 'Call the lab', 'amber', 'Phone'],
	[0, '10:00', '11:30', 'Consultation: Julieta Paz', 'teal', 'Office 2', ['Dra. Ferreyra']],
	[0, '12:00', '13:00', 'Team meeting', 'green', 'Library', ['Dr. Ibáñez', 'Lic. Molina']],
	[
		0,
		'14:00',
		'15:30',
		'Retrieval: Camila Ríos',
		'pink',
		'Operating room',
		['Dr. Ibáñez', 'Dra. Quiroga', 'Camila Ríos'],
		'Fasting since 6:00. Anaesthesia confirmed.'
	],
	[0, '14:30', '15:00', 'Embryology update', 'violet', 'Lab'],
	[0, '16:00', '17:00', 'Follow-up: Lucía Vera', 'teal', 'Office 2', ['Dra. Ferreyra']],
	[1, '09:00', '10:00', 'Transfer: Sofía Luna', 'pink', 'Operating room', ['Dra. Quiroga']],
	[1, '11:00', '11:45', 'Scan: Emilia Godoy', 'blue', 'Room 3'],
	[1, '14:00', '15:30', 'Lab review', 'gray', 'Lab'],
	[2, '08:30', '09:30', 'Retrieval: Ana Bustos', 'pink', 'Operating room'],
	[2, '10:00', '10:45', 'Consultation: Paula Ruiz', 'teal', 'Office 1'],
	[2, '15:00', '16:00', 'Scan: Rocío Peralta', 'blue', 'Room 3'],
	[-1, '09:30', '10:30', 'Consultation: Carla Ledesma', 'teal', 'Office 2'],
	[-1, '11:00', '12:00', 'Scan: Florencia Ortiz', 'blue', 'Room 3'],
	[-2, '09:00', '10:00', 'Morning round', 'gray', 'Second floor'],
	[-2, '14:00', '15:00', 'Billing', 'green'],
	[3, '10:00', '11:00', 'Transfer: Martina Sosa', 'pink', 'Operating room'],
	[4, '09:00', '09:45', 'Scan: Julieta Paz', 'blue', 'Room 3'],
	[7, '09:00', '10:00', 'Scan: Camila Ríos', 'blue', 'Room 3'],
	[8, '11:00', '12:00', 'Team meeting', 'green', 'Library'],
	[-7, '10:00', '11:00', 'Audit', 'orange'],
	[-9, '15:00', '16:00', 'Consultation: Sofía Luna', 'teal'],
	[11, '08:00', '09:00', 'Morning round', 'gray'],
	[15, '12:00', '13:00', 'Supplier visit', 'amber']
];

const allDay: [from: number, to: number, title: string, tone: Visit['tone']][] = [
	[0, 0, 'On call: Dr. Ibáñez', 'cyan'],
	[2, 4, 'Congress in Córdoba', 'violet'],
	[-12, -10, 'Vacation: Dr. Ferreyra', 'cyan']
];

export function agenda(timeZone: string): Visit[] {
	const now = new Intl.DateTimeFormat('en-CA', { timeZone, dateStyle: 'short' }).format(new Date());
	const date = (offset: number) =>
		new Date(Date.parse(`${now}T00:00:00Z`) + offset * 86_400_000).toISOString().slice(0, 10);
	// Argentina keeps one offset all year.
	const at = (offset: number, time: string) => `${date(offset)}T${time}:00-03:00`;
	return [
		...rows.map(([day, from, to, title, tone, place, people, note], id) => ({
			id,
			title,
			tone,
			place,
			people,
			note,
			start: at(day, from),
			end: at(day, to)
		})),
		...allDay.map(([from, to, title, tone], index) => ({
			id: 500 + index,
			title,
			tone,
			start: date(from),
			end: date(to)
		}))
	];
}
