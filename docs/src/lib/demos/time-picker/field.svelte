<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as TimePicker from '@registry/ui/time-picker';

	let start = $state<string | null>('07:30');
</script>

<!-- The wheels turn off the hours outside the shift, and step the minutes by a quarter. -->
<Field.Root
	label="Start of the shift"
	description="Between 7:00 and 19:00."
	error={start ? undefined : 'Choose when the shift starts.'}
	class="w-48"
>
	{#snippet children(control)}
		<TimePicker.Root
			{...control}
			bind:value={start}
			minValue="07:00"
			maxValue="19:00"
			minuteStep={15}
		/>
	{/snippet}
</Field.Root>
