<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import StepBlock from './reasoning-step-block.svelte';

	type Props = ComponentProps<typeof ReasoningPrimitive.StepInput> & {
		/** The header's words. */
		label?: string;
	};

	let { open = $bindable(), element = $bindable(null), ...restProps }: Props = $props();
</script>

<!-- The arguments of a tool call, in a collapsed code frame with its copy button. -->
<StepBlock bind:open bind:element block="input" {...restProps} />
