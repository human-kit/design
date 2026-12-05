<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Toast from '@registry/ui/toast';
	import { type ToastManager } from '@registry/ui/toast';

	let manager = $state<ToastManager>();

	// Stands in for a request: the lab answers after two seconds.
	const send = () => new Promise<number>((resolve) => setTimeout(() => resolve(4), 2000));
</script>

<Toast.Provider bind:manager>
	<Button.Root
		variant="outline"
		onclick={() =>
			manager?.promise(send(), {
				loading: 'Sending the results to the lab',
				success: (count) => ({
					title: 'Results sent',
					description: `${count} files reached the lab.`
				}),
				error: 'The lab did not answer'
			})}>Send results</Button.Root
	>
</Toast.Provider>
