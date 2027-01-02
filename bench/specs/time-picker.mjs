import { pickers } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { css: 'button' },
		result: { visible: '[role="dialog"]' }
	},
	hk: {
		imports: [ns('TimePicker', 'time-picker')],
		script: `let value = $state<string | null>('09:30');`,
		markup: `<TimePicker.Root aria-label="Appointment time {tick}" bind:value class="w-32" />`
	},
	'shadcn-svelte': { na: 'shadcn ships no time picker.' },
	'shadcn-react': { na: 'shadcn ships no time picker.' },
	mui: {
		imports: [...pickers, `import { TimePicker } from '@mui/x-date-pickers/TimePicker';`],
		hooks: `const [time, setTime] = useState<ReturnType<typeof dayjs> | null>(dayjs('2026-06-10T09:30'));`,
		markup: `<LocalizationProvider dateAdapter={AdapterDayjs}>
	<TimePicker label={\`Appointment time \${tick}\`} value={time} onChange={setTime} ampm={false} />
</LocalizationProvider>`
	}
};
