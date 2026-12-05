<script lang="ts">
	import * as Stepper from '@registry/ui/stepper';

	const steps = [
		{ label: 'Stimulation' },
		{ label: 'Retrieval' },
		{ label: 'Fertilisation' },
		{ label: 'Transfer' }
	];
</script>

<Stepper.Root {steps} current={2} class="max-w-xl" />
