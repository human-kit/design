import type { BadgeTone } from '@registry/ui/badge';

/** The content of the landing's plate: the patients of a fertility clinic, as the demos' are. */
export type Status = 'Stimulation' | 'Transfer' | 'Beta pending' | 'Pregnant' | 'On hold';

export type Patient = {
	id: string;
	name: string;
	status: Status;
	doctor: string;
	/** A calendar day, `YYYY-MM-DD`: no hour, thus no time zone. */
	next: string | null;
	/** The day of the cycle, out of 28. */
	day: number;
	remind: boolean;
};

export const TONES: Record<Status, BadgeTone> = {
	Stimulation: 'blue',
	Transfer: 'violet',
	'Beta pending': 'amber',
	Pregnant: 'green',
	'On hold': 'gray'
};

export const STATUSES = (Object.keys(TONES) as Status[]).map((id) => ({ id, label: id }));

export const DOCTORS = [
	{ id: 'ruiz', label: 'Dr. Ruiz' },
	{ id: 'vega', label: 'Dr. Vega' },
	{ id: 'luna', label: 'Dr. Luna' }
];

// One patient per line: name, status, doctor, next visit and day of the cycle.
const DATA = `
Ana María Gómez|Stimulation|ruiz|2026-12-07|8
Lucía Pérez|Transfer|vega|2026-12-08|19
Marta Díaz Ocampo|Beta pending|ruiz|2026-12-09|27
Sofía Romero|Pregnant|luna|2026-12-14|28
Valentina Castro|Stimulation|vega|2026-12-07|6
Camila Rojas|On hold|luna|2026-12-21|2
Laura Fernández|Transfer|ruiz|2026-12-08|17
Paula Herrera|Stimulation|vega|2026-12-11|9
Isabella Moreno|Beta pending|luna|2026-12-10|25
Daniela Suárez|Stimulation|ruiz|2026-12-07|10
Gabriela Torres|Pregnant|vega|2026-12-18|28
Natalia Vargas|Stimulation|luna|2026-12-09|4
Carolina Mejía|Transfer|ruiz|2026-12-10|18
Juliana Ortiz|On hold|vega|2026-12-22|1
Andrea Salazar|Stimulation|luna|2026-12-11|7
Mariana Cárdenas|Pregnant|ruiz|2026-12-16|28
Catalina Restrepo|Beta pending|vega|2026-12-12|26
Manuela Giraldo|Stimulation|ruiz|2026-12-14|5
Sara Londoño|Transfer|luna|2026-12-15|20
Elena Navarro|Stimulation|vega|2026-12-14|11
Adriana Pardo|On hold|ruiz|2026-12-23|3
Mónica Beltrán|Pregnant|luna|2026-12-17|28
Verónica Cuesta|Stimulation|ruiz|2026-12-15|8
Tatiana Osorio|Beta pending|vega|2026-12-16|24
Lorena Pineda|Transfer|luna|2026-12-17|16
Patricia Acosta|Stimulation|vega|2026-12-18|12
Diana Zapata|On hold|luna|2026-12-28|2
Alejandra Marín|Stimulation|ruiz|2026-12-21|6`;

export const patients = (): Patient[] =>
	DATA.trim()
		.split('\n')
		.map((line, index) => {
			const [name, status, doctor, next, day] = line.split('|');
			return {
				id: `HC-0${1042 + index * 7}`,
				name,
				status: status as Status,
				doctor,
				next,
				day: Number(day),
				remind: index % 3 !== 2
			};
		});

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Mon 7 Dec", read from the parts of the day: the same on the server and in any time zone. */
export function formatDay(day: string | null) {
	const [year, month, date] = (day ?? '').split('-').map(Number);
	if (!year || !month || !date) return '';
	const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
	return `${WEEKDAYS[weekday]} ${date} ${MONTHS[month - 1]}`;
}
