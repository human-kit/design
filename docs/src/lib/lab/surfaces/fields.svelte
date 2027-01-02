<script lang="ts">
	import * as Composer from '@registry/ui/composer';
	import * as Dropzone from '@registry/ui/dropzone';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Mention from '@registry/ui/mention';
	import * as NumberField from '@registry/ui/number-field';
	import * as PinInput from '@registry/ui/pin-input';
	import * as SearchField from '@registry/ui/search-field';
	import * as TagsInput from '@registry/ui/tags-input';
	import * as Textarea from '@registry/ui/textarea';
	import { fieldVariants } from '@registry/lib/field-recipe';
	import FieldLooks from './field-looks.svelte';
	import Looks from './looks.svelte';
	import Piece from './piece.svelte';
	import State from './state.svelte';

	const note = {
		type: 'doc',
		content: [
			{ type: 'paragraph', content: [{ type: 'text', text: 'The transfer is on Monday at 9:30.' }] }
		]
	};
</script>

<Piece id="input" title="Input">
	<FieldLooks>
		{#snippet field(p)}
			<Input.Root
				variant={p.look}
				value={p.value ? 'Andes Lab S.A.' : ''}
				placeholder="Supplier"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Supplier, {p.name}"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="textarea" title="Textarea">
	<FieldLooks>
		{#snippet field(p)}
			<Textarea.Root
				variant={p.look}
				value={p.value ? 'Fasting from midnight. Bring the last ultrasound.' : ''}
				placeholder="Instructions for the patient"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Instructions, {p.name}"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="number-field" title="Number field">
	<FieldLooks>
		{#snippet field(p)}
			<!-- The root is a plain box: a wrapper keeps the input's own width inside the column. -->
			<div class="w-full min-w-0">
				<NumberField.Root
					variant={p.look}
					defaultValue={p.value ? 150 : null}
					placeholder="Units"
					invalid={p.invalid}
					disabled={p.disabled}
					readonly={p.readonly}
					aria-label="Dose, {p.name}"
				/>
			</div>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="search-field" title="Search field">
	<FieldLooks>
		{#snippet field(p)}
			<SearchField.Root
				variant={p.look}
				defaultValue={p.value ? 'Gómez' : ''}
				placeholder="Name or ID"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Search patients, {p.name}"
				class="w-full"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="pin-input" title="Pin input">
	<FieldLooks>
		{#snippet field(p)}
			<PinInput.Root
				variant={p.look}
				length={4}
				defaultValue={p.value ? '4417' : ''}
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Code, {p.name}"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="tags-input" title="Tags input">
	<FieldLooks>
		{#snippet field(p)}
			<TagsInput.Root
				variant={p.look}
				defaultValue={p.value ? ['FIV', 'Ovodonación'] : []}
				placeholder="Add a topic"
				invalid={p.invalid}
				disabled={p.disabled}
				readonly={p.readonly}
				aria-label="Topics, {p.name}"
				class="w-full"
			/>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="mention" title="Mention">
	<FieldLooks states={['placeholder', 'value', 'focused', 'invalid', 'disabled']}>
		{#snippet field(p)}
			<Mention.Root triggers={[{ char: '@', items: [{ id: 'lf', label: 'Lucía Fernández' }] }]}>
				<Mention.Input
					variant={p.look}
					defaultValue={p.value ? 'Ask the lab about the sample' : ''}
					placeholder="@ to mention"
					invalid={p.invalid}
					disabled={p.disabled}
					aria-label="Comment, {p.name}"
				/>
				<Mention.Popup>
					<Mention.List aria-label="Team">
						{#snippet children(person)}
							<Mention.Item item={person}>{person.label}</Mention.Item>
						{/snippet}
					</Mention.List>
				</Mention.Popup>
			</Mention.Root>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="composer" title="Composer">
	<FieldLooks states={['placeholder', 'value', 'focused', 'invalid', 'disabled']} min="16rem">
		{#snippet field(p)}
			<Composer.Root
				variant={p.look}
				placeholder="Leave a comment"
				defaultValue={p.value ? note : undefined}
				invalid={p.invalid}
				disabled={p.disabled}
			>
				<Composer.Content aria-label="Comment, {p.name}" />
			</Composer.Root>
		{/snippet}
	</FieldLooks>
</Piece>

<Piece id="field" title="Field">
	<Looks looks={fieldVariants}>
		{#snippet children(variant)}
			<State label="with a hint">
				<Field.Root label="Supplier" description="As on the invoice." required class="w-full">
					{#snippet children(control)}
						<Input.Root {...control} {variant} placeholder="Andes Lab S.A." />
					{/snippet}
				</Field.Root>
			</State>
			<State label="with an error">
				<Field.Root label="Tax ID" error="The tax ID needs 9 digits." class="w-full">
					{#snippet children(control)}
						<Input.Root {...control} {variant} value="900.123" />
					{/snippet}
				</Field.Root>
			</State>
			<State label="disabled">
				<Field.Root label="Branch" disabled class="w-full">
					{#snippet children(control)}
						<Input.Root {...control} {variant} value="Palermo" />
					{/snippet}
				</Field.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="dropzone" title="Dropzone">
	<Looks looks={['outline', 'ghost', 'inline'] as const}>
		{#snippet children(variant)}
			<State label="rest">
				<Dropzone.Root
					{variant}
					aria-label="Lab results, {variant}"
					hint="PDF or images, up to 10 MB"
					class="w-full"
				/>
			</State>
			<State label="disabled">
				<Dropzone.Root {variant} disabled aria-label="Off, {variant}" class="w-full" />
			</State>
		{/snippet}
	</Looks>
</Piece>
