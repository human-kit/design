<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline', 'filled'], default: 'ghost' },
		{ type: 'choice', name: 'size', options: ['default', 'sm', 'lg'], default: 'default' },
		{ type: 'boolean', name: 'description', default: true }
	];
</script>

<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
	import type { NavigationMenuVariant } from '@registry/ui/navigation-menu';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const links = [
		{ href: '#fiv', label: 'FIV', description: 'In vitro fertilisation' },
		{ href: '#iui', label: 'Insemination', description: 'Intrauterine insemination' },
		{ href: '#eggs', label: 'Egg freezing', description: 'Keep your eggs for later' }
	];

	function code(values: Values) {
		const root = props(values, controls, ['size', 'description']) + ' aria-label="Clinic"';
		const size = values.size === 'default' ? '' : ` size="${values.size}"`;
		const rows = links
			.map((link) => {
				const description = values.description ? ` description="${link.description}"` : '';
				return `\t\t\t\t<NavigationMenu.Link href="${link.href}"${description}>${link.label}</NavigationMenu.Link>`;
			})
			.join('\n');
		return `<script lang="ts">
	import * as NavigationMenu from '$lib/components/ui/navigation-menu';
</${'script'}>

<NavigationMenu.Root${root}>
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger${size}>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content>
${rows}
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#fees"${size}>Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values: Values)}
		{@const size = values.size as 'default' | 'sm' | 'lg'}
		<NavigationMenu.Root variant={values.variant as NavigationMenuVariant} aria-label="Clinic">
			<NavigationMenu.List>
				<NavigationMenu.Item>
					<NavigationMenu.Trigger {size}>Treatments</NavigationMenu.Trigger>
					<NavigationMenu.Content>
						{#each links as link (link.href)}
							<NavigationMenu.Link
								href={link.href}
								description={values.description ? link.description : undefined}
							>
								{link.label}
							</NavigationMenu.Link>
						{/each}
					</NavigationMenu.Content>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<NavigationMenu.Link href="#fees" {size}>Fees</NavigationMenu.Link>
				</NavigationMenu.Item>
			</NavigationMenu.List>
		</NavigationMenu.Root>
	{/snippet}
</Playground>
