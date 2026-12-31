<script lang="ts">
	import { toolbarVariants } from './toolbar-variants';
	import { travellingPill } from '@registry/lib/motion';
	import { Toolbar as ToolbarPrimitive } from '@human-kit/ui/toolbar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof ToolbarPrimitive.Group>, 'class'> & {
		class?: string;
		/**
		 * For a choice of one among toggles: one fill, which travels to the toggle that is on.
		 */
		pill?: boolean;
		/**
		 * Given, the group comes and goes: `true` shuts it, and what stands beside it slides over.
		 * For the controls of a selection, say.
		 */
		collapsed?: boolean;
	};

	let {
		class: className,
		element = $bindable(null),
		pill = false,
		collapsed,
		children,
		...restProps
	}: Props = $props();

	const styles = toolbarVariants();
</script>

{#snippet controls()}
	{#if pill}
		<span
			aria-hidden="true"
			data-toolbar-pill
			class={styles.pill()}
			{@attach travellingPill('button[data-selected]', { spring: 'quick' })}
		></span>
	{/if}
	{@render children?.()}
{/snippet}

{#if collapsed === undefined}
	<ToolbarPrimitive.Group
		bind:element
		class={styles.group({
			class: [pill && 'isolate [&_button[data-selected]]:before:hidden', className]
		})}
		children={controls}
		{...restProps}
	/>
{:else}
	<ToolbarPrimitive.Group
		bind:element
		class={styles.collapsible()}
		data-collapsed={collapsed || undefined}
		data-toolbar-collapsible
		inert={collapsed}
		{...restProps}
	>
		<div
			class={styles.collapsibleRow({
				class: [pill && 'relative isolate [&_button[data-selected]]:before:hidden', className]
			})}
		>
			{@render controls()}
		</div>
	</ToolbarPrimitive.Group>
{/if}
