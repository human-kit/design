<script lang="ts">
	import * as Meter from '@registry/ui/meter';

	// Less is better: the good part of the range is the low one.
	const disks = [
		{ name: 'Documents', value: 212 },
		{ name: 'Imaging', value: 431 },
		{ name: 'Backups', value: 488 }
	];
</script>

<div class="flex w-72 flex-col gap-4">
	{#each disks as disk (disk.name)}
		<Meter.Root
			label={disk.name}
			value={disk.value}
			max={512}
			low={384}
			high={461}
			optimum={0}
			format={{ style: 'unit', unit: 'gigabyte' }}
		/>
	{/each}
</div>
