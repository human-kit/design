import { rx, sv, svn, pickers } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { css: 'button' },
		result: { visible: '[role="dialog"] [role="grid"]' }
	},
	hk: {
		imports: [ns('DatePicker', 'date-picker')],
		script: `let value = $state<string | null>('2026-06-10');`,
		markup: `<DatePicker.Root aria-label="Appointment day {tick}" bind:value class="w-40" />`
	},
	'shadcn-svelte': {
		imports: [sv('Popover', 'popover'), sv('Calendar', 'calendar'), svn('buttonVariants', 'button'), `import { CalendarDate } from '@internationalized/date';`],
		script: `let value = $state(new CalendarDate(2026, 6, 10));`,
		markup: `<Popover.Root>
	<Popover.Trigger class={buttonVariants({ variant: 'outline' })} aria-label="Appointment day {tick}">{value.toString()}</Popover.Trigger>
	<Popover.Content class="w-auto p-0">
		<Calendar.Calendar type="single" bind:value />
	</Popover.Content>
</Popover.Root>`
	},
	'shadcn-react': {
		imports: [rx('Popover, PopoverContent, PopoverTrigger', 'popover'), rx('Calendar', 'calendar'), rx('Button', 'button')],
		hooks: `const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 10));`,
		markup: `<Popover>
	<PopoverTrigger asChild>
		<Button variant="outline" aria-label={\`Appointment day \${tick}\`}>{date?.toDateString() ?? 'Pick a date'}</Button>
	</PopoverTrigger>
	<PopoverContent className="w-auto p-0">
		<Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={date} />
	</PopoverContent>
</Popover>`
	},
	mui: {
		imports: [...pickers, `import { DatePicker } from '@mui/x-date-pickers/DatePicker';`],
		hooks: `const [date, setDate] = useState<ReturnType<typeof dayjs> | null>(dayjs('2026-06-10'));`,
		markup: `<LocalizationProvider dateAdapter={AdapterDayjs}>
	<DatePicker label={\`Appointment day \${tick}\`} value={date} onChange={setDate} />
</LocalizationProvider>`
	}
};
