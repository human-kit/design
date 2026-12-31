<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline', 'filled'], default: 'ghost' },
		{
			type: 'choice',
			name: 'orientation',
			options: ['horizontal', 'vertical'],
			default: 'horizontal'
		},
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Menubar from '@registry/ui/menubar';
	import type { MenubarVariant } from '@registry/ui/menubar';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Menubar from '$lib/components/ui/menubar';
</${'script'}>

<Menubar.Root aria-label="Editor"${props(values, controls)}>
	<Menubar.Menu value="file">
		<Menubar.Trigger>File</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>New file</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Menubar.Root
			aria-label="Editor"
			variant={values.variant as MenubarVariant}
			orientation={values.orientation as 'horizontal' | 'vertical'}
			disabled={values.disabled as boolean}
		>
			{#each ['File', 'Edit', 'View'] as name (name)}
				<Menubar.Menu value={name}>
					<Menubar.Trigger>{name}</Menubar.Trigger>
					<Menubar.Content>
						<Menubar.Item>{name} one</Menubar.Item>
						<Menubar.Item>{name} two</Menubar.Item>
					</Menubar.Content>
				</Menubar.Menu>
			{/each}
		</Menubar.Root>
	{/snippet}
</Playground>
