// The part of the gate that is of this repository. The core has its own tests.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseAccepted, parseBudgets } from './core/index.mjs';
import { metrics } from './metrics.mjs';
import { buildCells, confirm, notable, suspects } from './lib/gate.mjs';
import { calibrationOf, entryOf } from './lib/history.mjs';
import { clean } from './lib/meta.mjs';
import { limits, releaseCheck } from './lib/release.mjs';
import { METRICS } from './lib/rows.mjs';
import { REPO } from './lib/versions.mjs';

const run = (rows, errors = []) => ({ rows, errors });
const absent = (base = {}, head = {}) => ({
	base: new Map(Object.entries(base)),
	head: new Map(Object.entries(head))
});
const weight = (value) => ({ 'weight.js.gzip': { value } });
const statuses = (cells) => cells.map((cell) => `${cell.component} ${cell.status}`);

test('every judged metric is one that a run measures', () => {
	for (const metric of metrics) assert.ok(METRICS[metric.id], metric.id);
});

test('a component that got heavier fails, and an equal one does not', () => {
	const base = run({ a: weight(10_000), b: weight(10_000) });
	const head = run({ a: weight(11_000), b: weight(10_000) });
	const cells = buildCells(['a', 'b'], ['weight'], base, head, absent());
	assert.deepEqual(statuses(notable(cells)), ['a fail']);
});

test('new, removed, broken and not comparable components are told apart', () => {
	const head = run({ added: weight(10), old: {} }, [
		{ subject: 'broke', group: 'weight', message: `${REPO}/x failed` }
	]);
	const base = run({ gone: weight(10), broke: weight(10) });
	const cells = buildCells(
		['added', 'gone', 'broke', 'unrunnable'],
		['weight'],
		base,
		head,
		absent(
			{ added: 'not shipped by this version', unrunnable: 'its spec uses added' },
			{ gone: 'not shipped by this version' }
		)
	);
	assert.deepEqual(statuses(cells), [
		'added new',
		'gone missing',
		'broke broken',
		'unrunnable missing'
	]);
	assert.ok(!cells[2].error.includes(REPO), 'the path of the machine is not stored');
});

test('a timing or a memory failure needs a second measurement to fail', () => {
	const samples = (ms) => ({ value: ms, samples: Array.from({ length: 7 }, (_, i) => ms + i / 10) });
	const rows = (ms, heap) => ({
		a: { 'cpu.mount_ms': samples(ms), 'ram.heap_mount': { value: heap } }
	});
	const groups = ['ram', 'cpu'];
	const first = buildCells(['a'], groups, run(rows(10, 1e6)), run(rows(20, 2e6)), absent());
	assert.deepEqual(suspects(first), { subjects: ['a'], groups: ['ram', 'cpu'] });
	const same = buildCells(['a'], groups, run(rows(10, 1e6)), run(rows(10, 1e6)), absent());
	assert.ok(confirm(first, same).every((cell) => cell.status !== 'fail'));
	assert.equal(confirm(first, first).filter((cell) => cell.status === 'fail').length, 2);
});

test('the history entry keeps the measured groups, and scales a timing by the calibration', () => {
	const measured = run(
		{
			_calibration: { 'cpu.ms': { value: 100, samples: [100, 120, 110] } },
			a: {
				'weight.js.gzip': { value: 5 },
				'cpu.mount_ms': { value: 20, samples: [20, 22, 30] },
				'ssr.html.bytes': { value: 7 }
			}
		},
		[{ subject: 'a', group: 'cpu', message: 'no' }]
	);
	const calibration = calibrationOf(measured);
	assert.equal(calibration, 110);
	assert.deepEqual(entryOf(measured, 'a', ['weight', 'cpu'], calibration), {
		values: { 'weight.js.gzip': 5, 'cpu.mount_ms': { value: 22, relative: 0.2 } },
		errors: { cpu: 'no' }
	});
});

test('an error keeps no path of the machine', () => {
	assert.equal(clean(new Error(`cannot read ${join(REPO, 'x.js')}`)).includes(REPO), false);
});

const history = (extra = {}) => ({
	version: '1.1.0',
	components: { a: { values: { 'weight.js.gzip': 11_000 } } },
	verdict: {
		against: '1.0.0',
		complete: true,
		sourceTree: 'tree',
		cells: [
			{ component: 'a', metric: 'weight.js.gzip', status: 'fail', base: 10_000, head: 11_000 }
		],
		...extra
	}
});
const check = (options) =>
	releaseCheck({
		history: history(),
		version: '1.1.0',
		sourceTree: 'tree',
		budgets: {},
		accepted: [],
		...options
	});
const entry = {
	component: 'a',
	metric: 'weight',
	version: '1.1.0',
	upTo: '10%',
	reason: 'a test',
	approvedBy: 'the owner'
};

test('a release needs a complete result of the same source with every loss accepted', () => {
	assert.equal(check({}).ok, false);
	assert.equal(check({ accepted: [entry] }).ok, true);
	assert.equal(check({ history: null }).ok, false);
	assert.equal(check({ history: history({ complete: false }), accepted: [entry] }).ok, false);
	assert.equal(check({ history: history({ fromHistory: true }), accepted: [entry] }).ok, false);
	assert.equal(check({ sourceTree: 'other', accepted: [entry] }).ok, false);
	assert.equal(check({ accepted: [entry], budgets: { a: 10_500 } }).ok, false);
});

test('a budget of another toolchain fails until the owner sets it again', () => {
	const budgets = { a: 20_000 };
	const of = (tailwindcss) => ({
		history: { ...history(), toolchain: { vite: '8.0.0', svelte: '5.0.0', tailwindcss } },
		budgets,
		budgetLine: 'vite 8, svelte 5, tailwindcss 4',
		accepted: [entry]
	});
	assert.equal(check(of('4.3.0')).ok, true);
	assert.equal(check(of('5.0.0')).ok, false);
});

test("the owner's files are valid", () => {
	const { budgets, accepted } = limits();
	assert.deepEqual(parseBudgets(budgets), budgets);
	assert.deepEqual(parseAccepted({ accepted }, metrics), accepted);
});

// The jobs of CI that merge results and publish install nothing. Each command runs here with a
// hook that refuses every import of a package; without arguments it stops at its usage line.
test('the commands that run without an install import no package', () => {
	const hook = `export async function resolve(specifier, context, next) {
		if (!/^(node:|file:|[.])/.test(specifier)) throw new Error('needs an install: ' + specifier);
		return next(specifier, context);
	}`;
	const url = `data:text/javascript,${encodeURIComponent(hook)}`;
	const preload = `data:text/javascript,${encodeURIComponent(`import{register}from'node:module';register(${JSON.stringify(url)});`)}`;
	const bench = dirname(fileURLToPath(import.meta.url));
	for (const command of ['history.mjs', 'check-release.mjs']) {
		const result = spawnSync(process.execPath, ['--import', preload, join(bench, command)], {
			encoding: 'utf8'
		});
		assert.match(result.stderr, /usage:/, result.stderr);
		assert.equal(result.status, 2);
	}
});
