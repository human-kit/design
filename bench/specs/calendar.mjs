import { rx, sv, pickers } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'click',
		target: { css: '[data-date="2026-06-17"] [role="button"]' },
		result: { mutation: '[data-bench]' }
	},
	hk: {
		imports: [ns('Calendar', 'calendar')],
		script: `let value = $state<string | null>('2026-06-10');`,
		markup: `<Calendar.Root aria-label="Appointment day {tick}" bind:value />`
	},
	'shadcn-svelte': {
		imports: [sv('Calendar', 'calendar'), `import { CalendarDate } from '@internationalized/date';`],
		script: `let value = $state(new CalendarDate(2026, 6, 10));`,
		markup: `<Calendar.Calendar type="single" bind:value calendarLabel="Appointment day {tick}" />`,
		interaction: { type: 'click', target: { css: '[data-value="2026-06-17"][data-bits-day]' }, result: { mutation: '[data-bench]' } }
	},
	'shadcn-react': {
		imports: [rx('Calendar', 'calendar')],
		hooks: `const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 10));`,
		markup: `<Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={new Date(2026, 5)} aria-label={\`Appointment day \${tick}\`} />`,
		interaction: { type: 'click', target: { role: 'button', name: /June 17/ }, result: { mutation: '[data-bench]' } }
	},
	mui: {
		imports: [...pickers, `import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';`],
		hooks: `const [date, setDate] = useState(dayjs('2026-06-10'));`,
		markup: `<LocalizationProvider dateAdapter={AdapterDayjs}>
	<DateCalendar value={date} onChange={(next) => next && setDate(next)} aria-label={\`Appointment day \${tick}\`} />
</LocalizationProvider>`,
		interaction: { type: 'click', target: { role: 'gridcell', name: '17' }, result: { mutation: '[data-bench]' } }
	}
};
