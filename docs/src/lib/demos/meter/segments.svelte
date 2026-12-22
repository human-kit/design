<script lang="ts">
	import * as Meter from '@registry/ui/meter';
	import * as Input from '@registry/ui/input';

	let password = $state('rosario-23');

	// A toy score: one step for each kind of character, and one for length.
	const score = $derived(
		[
			password.length >= 8,
			/[a-z]/.test(password),
			/\d/.test(password),
			/[^a-z\d]/i.test(password)
		].filter(Boolean).length
	);
	const words = ['Empty', 'Weak', 'Fair', 'Good', 'Strong'];
</script>

<div class="flex w-72 flex-col gap-2">
	<Input.Root bind:value={password} aria-label="Password" />
	<Meter.Root
		label="Strength"
		value={score}
		max={4}
		low={2}
		high={3}
		optimum={4}
		segments={4}
		format={{ maximumFractionDigits: 0 }}
		getValueText={() => words[score]}
		showValue={false}
	/>
	<span class="text-small text-ink-muted">{words[score]}</span>
</div>
