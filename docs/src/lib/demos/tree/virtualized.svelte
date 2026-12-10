<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '@registry/lib/density';
	import * as Tree from '@registry/ui/tree';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Circle from '@lucide/svelte/icons/circle';

	type Node = { id: string; title: string; children?: Node[] };

	const grades = ['AA', 'AB', 'BA', 'BB', 'BC', 'CB'];

	// Six hundred cycles with eight embryos each, the same on every load: 5,400 rows once open.
	const cycles: Node[] = Array.from({ length: 600 }, (_, cycleIndex) => {
		const cycle = String(cycleIndex + 1).padStart(3, '0');
		return {
			id: `cycle-${cycle}`,
			title: `Cycle ${cycle}`,
			children: Array.from({ length: 8 }, (_, embryoIndex) => {
				const grade = grades[(cycleIndex + embryoIndex * 5) % grades.length];
				return {
					id: `embryo-${cycle}-${embryoIndex + 1}`,
					title: `Embryo ${cycle}-${embryoIndex + 1} · day ${5 + (embryoIndex % 2)} · ${grade}`
				};
			})
		};
	});

	// The rows grow on a touch device: the virtualizer is told the height the page draws.
	let rowHeight = $state(24);
	onMount(() => (rowHeight = densityHeight('--row-height', 24)));
</script>

{#snippet cycleIcon()}<FlaskConical />{/snippet}
{#snippet embryoIcon()}<Circle />{/snippet}

<!-- The tree is the element that scrolls: it needs a height. Every row is `rowHeight` tall: 24px,
     40 on a touch device. -->
<Tree.Root
	aria-label="Cycles"
	class="h-72 w-80"
	items={cycles}
	defaultExpandedKeys={['cycle-001']}
	virtualizer={{ rowHeight }}
>
	{#snippet children(cycle: Node)}
		<Tree.Item id={cycle.id} title={cycle.title} icon={cycleIcon}>
			{#each cycle.children ?? [] as embryo (embryo.id)}
				<Tree.Item id={embryo.id} title={embryo.title} icon={embryoIcon} />
			{/each}
		</Tree.Item>
	{/snippet}
</Tree.Root>
