import { m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'press',
		target: { css: '[role="radio"]:checked, [role="radio"][aria-checked="true"], input[type="radio"]:checked, [role="slider"]' },
		key: 'ArrowRight',
		result: { text: '[data-bench-probe="score"]' }
	},
	hk: {
		imports: [ns('Rating', 'rating')],
		script: `let score = $state(3);`,
		markup: `<Rating.Root label="How was visit {tick}?" name="visit-{uid}" bind:value={score} showValue />
<p data-bench-probe="score">{score}</p>`
	},
	'shadcn-svelte': { na: 'shadcn ships no rating.' },
	'shadcn-react': { na: 'shadcn ships no rating.' },
	mui: {
		imports: [m('Rating'), m('Typography')],
		hooks: `const [score, setScore] = useState<number | null>(3);`,
		markup: `<>
	<Typography component="legend">How was visit {tick}?</Typography>
	<Rating name={\`\${uid}-visit\`} value={score} onChange={(_, value) => setScore(value)} />
	<p data-bench-probe="score">{score}</p>
</>`
	}
};
