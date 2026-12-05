<script lang="ts">
	import * as Stepper from '@registry/ui/stepper';

	const steps = [
		{ label: 'Stimulation' },
		{ label: 'Retrieval' },
		{ label: 'Fertilisation' },
		{ label: 'Transfer' }
	];
</script>

<div class="flex w-full max-w-xl flex-col gap-8">
	<Stepper.Root {steps} current={1} aria-label="Outline" />
	<Stepper.Root {steps} current={1} variant="filled" aria-label="Filled" />
</div>
