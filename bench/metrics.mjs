// What the gate judges. The ids are those of lib/rows.mjs and the rest is what the core reads:
// `kind` picks the rule, `floor` is the smallest difference of a timing that counts, `noise` the
// growth that a leak measurement gives on its own, `gate: false` marks a metric that only
// explains another one, and `budget: true` the one that budgets.json limits.

import { BREAKING as TOOLS } from './core/index.mjs';

// A new major of one of these changes every number with no change in the components, so nothing
// stored is compared across it. Tailwind writes all of the CSS, so it counts here too.
export const BREAKING = [...TOOLS, 'tailwindcss'];

const m = (id, kind, unit, label, extra = {}) => ({
	id,
	group: id.split('.')[0],
	kind,
	unit,
	label,
	...extra
});

const timing = (id, label, floor, extra) => m(id, 'timing', 'ms', label, { floor, ...extra });
const part = (id, label) => timing(id, label, 1, { gate: false });

export const metrics = [
	m('weight.js.gzip', 'weight', 'B', 'JS (net gzip)', { budget: true }),
	m('weight.js.brotli', 'weight', 'B', 'JS (net brotli)'),
	m('weight.css.gzip', 'weight', 'B', 'CSS (net gzip)'),
	m('weight.css.brotli', 'weight', 'B', 'CSS (net brotli)'),
	m('dom.elements', 'count', '', 'elements of one copy'),
	m('ssr.html.bytes', 'output', 'B', 'server HTML'),
	m('ssr.html.gzip', 'output', 'B', 'server HTML (gzip)', { gate: false }),
	timing('ssr.render_ms', 'server render', 0.1),
	m('ram.heap_mount', 'heap', 'MB-from-B', 'heap of the mounted copies'),
	m('ram.listeners_mount', 'count', '', 'listeners of the mounted copies'),
	m('ram.nodes_mount', 'count', '', 'nodes of the mounted copies', { gate: false }),
	m('ram.heap_retained', 'leak', 'B', 'heap left after unmount', { noise: 100_000 }),
	m('ram.nodes_retained', 'leak', '', 'DOM nodes left after unmount', { noise: 2 }),
	m('ram.listeners_retained', 'leak', '', 'listeners left after unmount', { noise: 1 }),
	timing('cpu.mount_ms', 'mount', 2),
	part('cpu.mount.script_ms', 'mount: script'),
	part('cpu.mount.layout_ms', 'mount: layout'),
	part('cpu.mount.style_ms', 'mount: style'),
	timing('cpu.update_ms', 'update', 1),
	part('cpu.update.script_ms', 'update: script'),
	part('cpu.update.layout_ms', 'update: layout'),
	part('cpu.update.style_ms', 'update: style'),
	timing('cpu.interaction_ms', 'interaction (4x)', 8),
	timing('cpu.interaction.inp_ms', 'interaction: input to paint', 8, { gate: false }),
	part('cpu.interaction.script_ms', 'interaction: script'),
	part('cpu.interaction.layout_ms', 'interaction: layout'),
	part('cpu.interaction.style_ms', 'interaction: style'),
	timing('cpu.open_ms', 'open a long list', 8),
	timing('cpu.scroll_p95_ms', 'scroll frame (p95)', 4),
	timing('cpu.remount_ms', 'mount a stress page again', 8),
	timing('cpu.unmount_ms', 'unmount a stress page', 8),
	timing('load.fcp_ms', 'first contentful paint', 30),
	timing('load.hydration_ms', 'hydration', 20),
	timing('load.tbt_ms', 'total blocking time', 30),
	m('load.heap_mb', 'heap', '', 'heap after load (MB)', { gate: false })
];

// `dom` and `weight` are the same on every machine; the pull request judges only those.
export const GROUPS = ['weight', 'dom', 'ssr', 'ram', 'cpu', 'load'];
