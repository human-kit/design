<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'bottom'];

	const controls: Control[] = [
		{ type: 'choice', name: 'side', options: ['right', 'left', 'bottom', 'top'], default: 'right' },
		{ type: 'choice', name: 'size', options: ['sm', 'md', 'lg'], default: 'md' },
		{ type: 'boolean', name: 'showCloseButton', default: true },
		{ type: 'boolean', name: 'dismissible', default: true }
	];
</script>

<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const visits = [
		{ date: '12 Nov', reason: 'Follow-up', doctor: 'Dr. Ramírez' },
		{ date: '28 Oct', reason: 'Lab results', doctor: 'Dr. Ramírez' },
		{ date: '03 Oct', reason: 'First visit', doctor: 'Dr. Ortega' }
	];

	function code(values: Values) {
		// The root owns the gesture and the content owns the look: both take the side.
		const side = ` side="${values.side}"`;
		const root = props(values, controls, ['side', 'size', 'showCloseButton']);
		const content = props(values, controls, ['side', 'dismissible']);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import { buttonVariants } from '$lib/components/ui/button';
	import * as Drawer from '$lib/components/ui/drawer';
</${'script'}>

<Drawer.Root${side}${root}>
	<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Open patient</Drawer.Trigger>
	<Drawer.Content${side}${content}>
		<Drawer.Header>
			<Drawer.Title>Laura Gómez</Drawer.Title>
			<Drawer.Description>34 years · ID 1 020 455 781</Drawer.Description>
		</Drawer.Header>
		<Drawer.Body>…</Drawer.Body>
		<Drawer.Footer>
			<Drawer.Close class={buttonVariants({ variant: 'outline' })}>Close</Drawer.Close>
			<Drawer.Close class={buttonVariants({})}>Book a visit</Drawer.Close>
		</Drawer.Footer>
	</Drawer.Content>
</Drawer.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Drawer.Root
			side={values.side as Drawer.DrawerSide}
			dismissible={values.dismissible as boolean}
		>
			<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Open patient</Drawer.Trigger>
			<Drawer.Content
				side={values.side as Drawer.DrawerSide}
				size={values.size as Drawer.DrawerSize}
				showCloseButton={values.showCloseButton as boolean}
			>
				<Drawer.Header>
					<Drawer.Title>Laura Gómez</Drawer.Title>
					<Drawer.Description>34 years · ID 1 020 455 781</Drawer.Description>
				</Drawer.Header>
				<Drawer.Body>
					<ul class="flex flex-col">
						{#each visits as visit (visit.date)}
							<li class="border-line text-body flex items-baseline justify-between border-b py-2">
								<span class="text-ink">{visit.reason}</span>
								<span class="text-ink-muted">{visit.date} · {visit.doctor}</span>
							</li>
						{/each}
					</ul>
				</Drawer.Body>
				<Drawer.Footer>
					<Drawer.Close class={buttonVariants({ variant: 'outline' })}>Close</Drawer.Close>
					<Drawer.Close class={buttonVariants({})}>Book a visit</Drawer.Close>
				</Drawer.Footer>
			</Drawer.Content>
		</Drawer.Root>
	{/snippet}
</Playground>
