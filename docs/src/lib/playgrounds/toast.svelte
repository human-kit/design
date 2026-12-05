<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'type',
			// `none` is no type at all: a toast with no mark.
			options: ['none', 'success', 'error', 'warning', 'info', 'loading'],
			default: 'success'
		},
		{ type: 'choice', name: 'priority', options: ['low', 'high'], default: 'low' },
		{ type: 'text', name: 'title', default: 'Appointment booked' }
	];
</script>

<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Toast from '@registry/ui/toast';
	import { type ToastManager } from '@registry/ui/toast';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	const DESCRIPTION = 'Thursday 14 at 9:30, with Dr. Ramírez.';

	let manager = $state<ToastManager>();

	function options(values: Values) {
		return {
			type: values.type === 'none' ? undefined : (values.type as string),
			priority: values.priority as 'low' | 'high',
			title: values.title as string,
			description: DESCRIPTION
		};
	}

	function code(values: Values) {
		const lines = [
			values.type !== 'none' && `type: '${values.type}'`,
			values.priority !== 'low' && `priority: '${values.priority}'`,
			`title: '${values.title}'`,
			`description: '${DESCRIPTION}'`
		].filter(Boolean);
		// A closing script tag in this string would end this block, thus it is split.
		return `<!-- +layout.svelte: once, around the app -->
<Toast.Provider>
	{@render children()}
</Toast.Provider>

<!-- Any page under it -->
<script lang="ts">
	import { useToastManager } from '$lib/components/ui/toast';

	const toasts = useToastManager();

	function book() {
		toasts.add({
			${lines.join(',\n\t\t\t')}
		});
	}
</${'script'}>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Toast.Provider bind:manager>
			<Button.Root variant="outline" onclick={() => manager?.add(options(values))}
				>Show toast</Button.Root
			>
		</Toast.Provider>
	{/snippet}
</Playground>
