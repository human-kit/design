<script lang="ts">
	import * as Meter from '@registry/ui/meter';
	import * as Input from '@registry/ui/input';

	let password = $state('rosario-23');
	const score = $derived(
		[/.{8}/, /[a-z]/, /\d/, /[^a-z\d]/i].filter((rule) => rule.test(password)).length
	);
	const words = ['Empty', 'Weak', 'Fair', 'Good', 'Strong'];
</script>

<div class="flex w-72 max-w-full flex-col gap-2">
	<Input.Root bind:value={password} aria-label="Password" />
	<Meter.Root
		aria-label="Strength"
		value={score}
		max={4}
		low={2}
		high={3}
		optimum={4}
		segments={4}
		getValueText={() => words[score]}
		showValue={false}
	/>
	<p class="text-small text-ink-muted">{words[score]}</p>
</div>
