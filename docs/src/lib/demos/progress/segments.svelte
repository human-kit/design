<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Progress from '@registry/ui/progress';

	const STEPS = 4;
	let step = $state(2);
</script>

<div class="flex w-72 flex-col gap-3">
	<Progress.Root
		label="Patient intake"
		value={step}
		max={STEPS}
		segments={STEPS}
		showValue={false}
		getValueText={(_, value) => `Step ${value} of ${STEPS}`}
	/>
	<div class="flex items-center gap-2">
		<!-- The bar already tells a screen reader the step. -->
		<span class="text-small text-ink-muted me-auto tabular-nums" aria-hidden="true">
			Step {step} of {STEPS}
		</span>
		<Button.Root variant="outline" size="sm" disabled={step === 0} onclick={() => step--}>
			Back
		</Button.Root>
		<Button.Root size="sm" disabled={step === STEPS} onclick={() => step++}>Next</Button.Root>
	</div>
</div>
