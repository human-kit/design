// The content every fixture app renders. `scripts/generate.mjs` copies this file into each app,
// so the four apps draw the same labels and the same number of items.

export type Option = { id: string; label: string };
export type Row = { id: string; name: string; status: string; doctor: string; balance: string };

export const FRUITS: Option[] = ['Apple', 'Banana', 'Cherry', 'Grape', 'Mango'].map((label) => ({
	id: label.toLowerCase(),
	label
}));

export function makeOptions(count: number): Option[] {
	return Array.from({ length: count }, (_, index) => ({
		id: `o${index + 1}`,
		label: `Option ${String(index + 1).padStart(4, '0')}`
	}));
}

const STATUSES = ['Active', 'Pending', 'On hold', 'Closed'];
const DOCTORS = ['Dr. Ruiz', 'Dr. Vega', 'Dr. Luna'];

export function makeRows(count: number): Row[] {
	return Array.from({ length: count }, (_, index) => ({
		id: `r${index + 1}`,
		name: `Patient ${String(index + 1).padStart(3, '0')}`,
		status: STATUSES[index % STATUSES.length],
		doctor: DOCTORS[index % DOCTORS.length],
		balance: `$${(1000 + index * 37) % 9000}.00`
	}));
}

export function makeLabels(prefix: string, count: number): string[] {
	return Array.from({ length: count }, (_, index) => `${prefix} ${String(index + 1).padStart(3, '0')}`);
}
