import { rx, sv, svn } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { css: 'button' },
		result: { visible: '[role="dialog"] [role="grid"]' }
	},
	hk: {
		imports: [ns('DateRangePicker', 'date-range-picker')],
		script: `let value = $state({ start: '2026-06-10', end: '2026-06-18' });`,
		markup: `<DateRangePicker.Root aria-label="Treatment dates {tick}" bind:value class="w-64" />`
	},
	'shadcn-svelte': {
		imports: [sv('Popover', 'popover'), sv('RangeCalendar', 'range-calendar'), svn('buttonVariants', 'button'), `import { CalendarDate } from '@internationalized/date';`],
		script: `let value = $state({ start: new CalendarDate(2026, 6, 10), end: new CalendarDate(2026, 6, 18) });`,
		markup: `<Popover.Root>
	<Popover.Trigger class={buttonVariants({ variant: 'outline' })} aria-label="Treatment dates {tick}">{value.start?.toString()} to {value.end?.toString()}</Popover.Trigger>
	<Popover.Content class="w-auto p-0">
		<RangeCalendar.RangeCalendar bind:value numberOfMonths={2} />
	</Popover.Content>
</Popover.Root>`
	},
	'shadcn-react': {
		imports: [rx('Popover, PopoverContent, PopoverTrigger', 'popover'), rx('Calendar', 'calendar'), rx('Button', 'button'), `import type { DateRange } from 'react-day-picker';`],
		hooks: `const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 5, 10), to: new Date(2026, 5, 18) });`,
		markup: `<Popover>
	<PopoverTrigger asChild>
		<Button variant="outline" aria-label={\`Treatment dates \${tick}\`}>{range?.from?.toDateString()} to {range?.to?.toDateString()}</Button>
	</PopoverTrigger>
	<PopoverContent className="w-auto p-0">
		<Calendar mode="range" selected={range} onSelect={setRange} defaultMonth={range?.from} numberOfMonths={2} />
	</PopoverContent>
</Popover>`
	},
	mui: { na: 'The range picker is in MUI X Pro, which is paid.' }
};
