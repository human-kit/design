<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';
	import * as CheckboxGroup from '@registry/ui/checkbox-group';
	import * as Field from '@registry/ui/field';
	import * as RadioGroup from '@registry/ui/radio-group';
	import * as Rating from '@registry/ui/rating';
	import * as Slider from '@registry/ui/slider';
	import * as Switch from '@registry/ui/switch';
	import Piece from './piece.svelte';
	import { showFocus } from './show-focus';
	import State from './state.svelte';
</script>

<Piece id="checkbox" title="Checkbox">
	<State label="off, on, some">
		<Checkbox.Root label="HIV" />
		<Checkbox.Root label="Hepatitis B" checked />
		<Checkbox.Root label="All tests" indeterminate />
	</State>
	<State label="focused">
		<div class="contents" {@attach showFocus}>
			<Checkbox.Root aria-label="Focused" />
		</div>
	</State>
	<State label="invalid">
		<Checkbox.Root label="I accept the terms of the treatment" invalid />
	</State>
	<State label="disabled">
		<Checkbox.Root label="Off" disabled />
		<Checkbox.Root label="On" disabled checked />
	</State>
</Piece>

<Piece id="checkbox-group" title="Checkbox group">
	<Field.Root label="Screening tests" description="Pick every test the lab will run." group>
		{#snippet children(control)}
			<CheckboxGroup.Root {...control} defaultValue={['hiv']}>
				<Checkbox.Root value="hiv" label="HIV" />
				<Checkbox.Root value="hepatitis-b" label="Hepatitis B" />
				<Checkbox.Root value="syphilis" label="Syphilis" />
			</CheckboxGroup.Root>
		{/snippet}
	</Field.Root>
	<Field.Root label="Consents" error="Pick at least one." group>
		{#snippet children(control)}
			<CheckboxGroup.Root {...control}>
				<Checkbox.Root value="transfer" label="Frozen transfer" />
				<Checkbox.Root value="biopsy" label="Embryo biopsy" />
			</CheckboxGroup.Root>
		{/snippet}
	</Field.Root>
</Piece>

<Piece id="radio-group" title="Radio group">
	<RadioGroup.Root aria-label="Who pays" defaultValue="insurer">
		<RadioGroup.Item value="patient" label="The patient" />
		<RadioGroup.Item
			value="insurer"
			label="The insurer"
			description="It is billed at the end of the month."
		/>
		<RadioGroup.Item value="clinic" label="The clinic" disabled />
	</RadioGroup.Root>
	<Field.Root label="Is the patient allergic to penicillin" error="Answer first." group>
		{#snippet children(control)}
			<RadioGroup.Root {...control}>
				<RadioGroup.Item value="yes" label="Yes" />
				<RadioGroup.Item value="no" label="No" />
			</RadioGroup.Root>
		{/snippet}
	</Field.Root>
</Piece>

<Piece id="switch" title="Switch">
	<State label="off and on">
		<Switch.Root label="Remind by email" />
		<Switch.Root label="Show the prices" checked />
	</State>
	<State label="focused">
		<div class="contents" {@attach showFocus}>
			<Switch.Root aria-label="Focused, off" />
			<Switch.Root aria-label="Focused, on" checked />
		</div>
	</State>
	<State label="sizes">
		<Switch.Root size="sm" aria-label="Small" checked />
		<Switch.Root aria-label="Default" checked />
	</State>
	<State label="invalid">
		<Switch.Root label="Accept the terms" invalid />
	</State>
	<State label="disabled">
		<Switch.Root label="Off" disabled />
		<Switch.Root label="On" disabled checked />
	</State>
</Piece>

<Piece id="slider" title="Slider">
	<State label="one value and a range">
		<Slider.Root class="w-72 max-w-full" label="Weight" defaultValue={72} min={30} max={150} />
		<Slider.Root class="w-72 max-w-full" label="Age" defaultValue={[28, 39]} min={18} max={50} />
	</State>
	<State label="disabled">
		<Slider.Root class="w-72 max-w-full" label="Dose" defaultValue={40} disabled />
	</State>
</Piece>

<Piece id="rating" title="Rating">
	<State label="rest, read-only and disabled">
		<Rating.Root label="How was the visit?" defaultValue={4} showValue />
		<Rating.Root label="Clinic score" defaultValue={3.5} precision={0.5} readonly />
		<Rating.Root label="Not asked yet" disabled />
	</State>
</Piece>
