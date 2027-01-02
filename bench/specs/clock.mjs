import { pickers } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'press',
		target: { css: '[role="slider"], [role="spinbutton"], [role="listbox"]' },
		key: 'ArrowDown',
		result: { mutation: '[data-bench]' }
	},
	hk: {
		imports: [ns('Clock', 'clock')],
		script: `let value = $state<string | null>('09:30');`,
		markup: `<Clock.Root label="Appointment {tick}" bind:value minuteStep={5} hourCycle={24} />`
	},
	'shadcn-svelte': { na: 'shadcn ships no clock.' },
	'shadcn-react': { na: 'shadcn ships no clock.' },
	mui: {
		imports: [...pickers, `import { TimeClock } from '@mui/x-date-pickers/TimeClock';`],
		hooks: `const [time, setTime] = useState(dayjs('2026-06-10T09:30'));`,
		markup: `<LocalizationProvider dateAdapter={AdapterDayjs}>
	<TimeClock value={time} onChange={(next) => next && setTime(next)} ampm={false} aria-label={\`Appointment \${tick}\`} />
</LocalizationProvider>`,
		interaction: { type: 'press', target: { css: '[role="listbox"]' }, key: 'ArrowUp', result: { mutation: '[data-bench]' } }
	}
};
