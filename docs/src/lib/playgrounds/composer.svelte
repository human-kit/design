<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: fieldVariants, default: 'default' },
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{
			type: 'choice',
			name: 'toolbar',
			title: 'Toolbar',
			options: ['bottom', 'top'],
			default: 'bottom',
			labels: { bottom: 'In the bar below', top: 'Above the text' }
		},
		{
			type: 'choice',
			name: 'submitOn',
			options: ['enter', 'mod+enter', 'none'],
			default: 'enter',
			labels: { enter: 'Enter', 'mod+enter': 'Ctrl or ⌘ + Enter', none: 'None' }
		},
		{ type: 'boolean', name: 'mentions', title: 'Mentions', default: true },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import { fromMarkdown } from '@human-kit/ui/composer/markdown';
	import * as Avatar from '@registry/ui/avatar';
	import * as Composer from '@registry/ui/composer';
	import * as Mention from '@registry/ui/mention';
	import type {
		ComposerContext,
		ComposerSize,
		ComposerSubmitOn,
		ComposerUpload,
		ComposerVariant
	} from '@registry/ui/composer';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const team = [
		{ id: 'lfernandez', label: 'Lucía Fernández', role: 'Design' },
		{ id: 'mgimenez', label: 'Martín Giménez', role: 'Engineering' },
		{ id: 'spereyra', label: 'Sofía Pereyra', role: 'Product' },
		{ id: 'tacosta', label: 'Tomás Acosta', role: 'Engineering' }
	];

	const VALUE = fromMarkdown(
		'Hola @[Lucía Fernández](lfernandez), the **turnos** for *Monday* are in. Can you check `Mendoza`?'
	);

	let composer = $state<ComposerContext>();

	const upload: ComposerUpload = (file, { onProgress, signal }) =>
		new Promise((resolve, reject) => {
			let sent = 0;
			const timer = setInterval(() => {
				sent = Math.min(1, sent + 0.2);
				onProgress(sent);
				if (sent === 1) {
					clearInterval(timer);
					resolve(URL.createObjectURL(file));
				}
			}, 150);
			signal.addEventListener('abort', () => (clearInterval(timer), reject(signal.reason)));
		});

	function code(values: Values) {
		const rest = props(values, controls, ['toolbar', 'mentions', 'submitOn']);
		const submit = values.submitOn === 'none' ? '' : ` submitOn="${values.submitOn}"`;
		const top = values.toolbar === 'top';
		const pad = values.mentions ? '\t' : '';
		const indent = (text: string) => (pad ? text.replace(/^/gm, pad) : text);
		const inner = `<Composer.Root${rest}${submit} placeholder="Write a message" {upload} {onSubmit}>${
			top ? '\n\t<Composer.Toolbar>\n\t\t<Composer.Formats />\n\t</Composer.Toolbar>' : ''
		}
	<Composer.Content aria-label="Message" />${values.mentions ? '\n\t<Composer.Mention />' : ''}
	<Composer.Attachments />
	<Composer.Bar>${
		top ? '' : `\n\t\t<Composer.Toolbar>\n\t\t\t<Composer.Formats />\n\t\t</Composer.Toolbar>`
	}
		<Composer.Actions>
			<Composer.UploadTrigger />
			<Composer.Send />
		</Composer.Actions>
	</Composer.Bar>
</Composer.Root>`;
		const body = values.mentions
			? `<Mention.Root triggers={[{ char: '@', items: team }]}>
${indent(inner)}
	<Mention.Popup>
		<Mention.List>
			{#snippet children(person)}
				<Mention.Item item={person}>{person.label}</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>`
			: inner;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Composer from '$lib/components/ui/composer';${
		values.mentions ? `\n\timport * as Mention from '$lib/components/ui/mention';` : ''
	}

	// upload(file, { onProgress, signal }) returns the URL; onSubmit({ value }) sends it.
</${'script'}>

${body}`;
	}
</script>

{#snippet box(values: Values)}
	<Composer.Root
		bind:context={composer}
		variant={values.variant as ComposerVariant}
		size={values.size as ComposerSize}
		submitOn={values.submitOn as ComposerSubmitOn}
		disabled={values.disabled as boolean}
		placeholder="Write a message"
		defaultValue={VALUE}
		{upload}
		onSubmit={({ isEmpty, attachments }) => {
			if (!isEmpty || attachments.length > 0) composer?.clear();
		}}
	>
		{#if values.toolbar === 'top'}
			<Composer.Toolbar>
				<Composer.Formats />
			</Composer.Toolbar>
		{/if}
		<Composer.Content aria-label="Message" />
		{#if values.mentions}<Composer.Mention />{/if}
		<Composer.Attachments />
		<Composer.Bar>
			{#if values.toolbar !== 'top'}
				<Composer.Toolbar>
					<Composer.Formats />
				</Composer.Toolbar>
			{/if}
			<Composer.Actions>
				<Composer.UploadTrigger />
				<Composer.Send />
			</Composer.Actions>
		</Composer.Bar>
	</Composer.Root>
{/snippet}

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="flex w-[28rem] max-w-full justify-center">
			{#key `${values.mentions}-${values.toolbar}`}
				<Mention.Root triggers={[{ char: '@', items: team }]}>
					{@render box(values)}
					<Mention.Popup>
						<Mention.Empty />
						<Mention.List aria-label="Team">
							{#snippet children(person)}
								<Mention.Item item={person} description={person.role}>
									{#snippet icon()}<Avatar.Root
											name={person.label}
											size="sm"
											decorative
										/>{/snippet}
									{person.label}
								</Mention.Item>
							{/snippet}
						</Mention.List>
					</Mention.Popup>
				</Mention.Root>
			{/key}
		</div>
	{/snippet}
</Playground>
