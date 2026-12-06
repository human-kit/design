<script lang="ts">
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Checkbox from '@registry/ui/checkbox';
	import * as Progress from '@registry/ui/progress';
	import * as Switch from '@registry/ui/switch';
	import { resolve } from '$app/paths';
	import CliCommand from '$lib/components/cli-command.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import FamilyLogo from '$lib/components/family-logo.svelte';
	import CommandLine from '$lib/landing/command-line.svelte';
	import { primaryToken } from '$lib/landing/hues';
	import Measure from '$lib/landing/measure.svelte';
	import Motion from '$lib/landing/motion.svelte';
	import Note from '$lib/landing/note.svelte';
	import Plate from '$lib/landing/plate.svelte';
	import Repaint from '$lib/landing/repaint.svelte';
	import { nav } from '$lib/nav';
	import Header from '$lib/shell/header.svelte';
	import { usage } from './docs/installation/snippets';

	// The index names every part, by group: the first group of the sidebar is the guides. The
	// groups come in the order that fills its columns evenly, two of them or three.
	const ORDER = ['Form', 'Feedback', 'Pickers', 'Overlays', 'Navigation', 'Layout', 'Data display'];
	const place = (label: string) => (ORDER.indexOf(label) + 1 || ORDER.length + 1) - 1;
	const groups = nav.slice(1).toSorted((a, b) => place(a.label) - place(b.label));
	// The number the page gives is the number of parts the index names, one for one.
	const total = groups.reduce((sum, group) => sum + group.items.length, 0);

	let hue = $state(277);
	const tokens = $derived(primaryToken(hue));

	// What a search engine reads about the site: the registry, where its code lives, its family.
	const LD = {
		'@context': 'https://schema.org',
		'@type': 'SoftwareSourceCode',
		name: 'human-kit design',
		alternateName: ['humankit design', '@human-kit/design'],
		description: 'Styled, accessible Svelte 5 components that you copy into your project and own.',
		url: 'https://design.human-kit.com/',
		codeRepository: 'https://github.com/human-kit/design',
		programmingLanguage: ['Svelte', 'TypeScript'],
		license: 'https://opensource.org/licenses/MIT',
		isPartOf: { '@type': 'WebSite', name: 'human-kit', url: 'https://human-kit.com/' }
	};

	const eyebrow = 'text-caption text-ink-subtle font-mono tracking-[0.15em] uppercase';
	const link = 'text-ink whitespace-nowrap underline decoration-1 underline-offset-4';
</script>

<svelte:head>
	<title>human-kit design</title>
	<meta
		name="description"
		content="Styled, accessible Svelte 5 components that you copy into your project and own."
	/>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- a fixed object, nothing from a reader -->
	{@html `<script type="application/ld+json">${JSON.stringify(LD)}</` + 'script>'}
</svelte:head>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<!-- The whole page hangs from one left edge: the logo, every title and every sheet start on it. -->
<div class="bg-canvas min-h-dvh px-3 py-2 sm:px-8">
	<div class="mx-auto max-w-[1120px]">
		<Header />
	</div>

	<main id="main" class="mx-auto max-w-[1120px] px-3">
		<section class="pt-16 pb-12 sm:pt-28 sm:pb-16">
			<p class={eyebrow}>{total} parts for Svelte 5</p>
			<h1
				class="font-display mt-5 text-[clamp(2.75rem,7vw,4.5rem)] leading-[1.02] tracking-[-0.02em]"
			>
				Parts that look <i>finished</i>
			</h1>
			<p class="text-ink-muted mt-6 max-w-[31rem] text-[1.0625rem] leading-[1.55] text-pretty">
				Styled, accessible components that you copy into your project. From then on the code is
				yours.
			</p>
			<div class="mt-8 flex flex-wrap items-center gap-2">
				<a href={resolve('/docs/installation')} class={buttonVariants({ size: 'lg' })}
					>Get started</a
				>
				<CommandLine args="init" />
			</div>
		</section>

		<!-- The plate: one screen made of the parts, to prove they look finished together. -->
		<section id="plate" class="scroll-mt-6 pb-14 sm:pb-20" aria-labelledby="plate-title">
			<h2 id="plate-title" class="sr-only">One screen, built with the kit</h2>
			<Plate />
			<div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pt-4">
				<p class="text-small text-ink-muted">
					One screen, fifteen parts, nothing else. All of it works, with a pointer or with the
					keyboard.
				</p>
				<Repaint bind:hue label="Primary" />
			</div>
		</section>

		<Note number="01">
			{#snippet title()}One <i>measure</i>{/snippet}
			{#snippet text()}
				<p>
					A button and the field beside it share one height. It is 24, 26 or 30 pixels, and no part
					has a size of its own.
				</p>
				<p>
					Rows keep the same rule, 24 in a menu and 32 in a table. Every field comes in the same
					four looks.
				</p>
			{/snippet}
			<Measure />
		</Note>

		<Note number="02">
			{#snippet title()}One <i>motion</i>{/snippet}
			{#snippet text()}
				<p>
					What travels across the screen rides one spring. It runs a hair past its mark and settles
					back in 600 milliseconds.
				</p>
				<p>
					The curve is a token, as a colour is. Ask the system for less motion and nothing travels.
				</p>
			{/snippet}
			<Motion />
		</Note>

		<Note number="03">
			{#snippet title()}One <i>colour</i>{/snippet}
			{#snippet text()}
				<p>
					The greys carry no tint, so one hue sets the tone of the whole kit. Change it and every
					part follows, in light and in dark.
				</p>
				<p>
					Pick a hue here. The screen above takes it too.
					<a class={link} href={resolve('/docs/theming')}>Read about theming</a>
				</p>
			{/snippet}
			<div class="flex h-11 items-center px-5">
				<Repaint bind:hue />
			</div>
			<div class="flex flex-wrap items-center gap-x-5 gap-y-3 p-5">
				<Button.Root>Save changes</Button.Root>
				<Checkbox.Root checked aria-label="Signed" />
				<Switch.Root checked aria-label="Reminders" />
				<Progress.Root
					value={62}
					showValue={false}
					aria-label="Cycle, 62 percent done"
					class="min-w-24 flex-1"
				/>
			</div>
			<div class="p-2 [--block:transparent]">
				<CodeBlock code={tokens} label="The token of the primary" lang="css" />
			</div>
		</Note>

		<Note number="04">
			{#snippet title()}One <i>command</i>{/snippet}
			{#snippet text()}
				<p>
					The command writes each part into your project as source. There is no package to update
					and no wrapper to work around.
				</p>
				<p>
					The behaviour and the accessibility come from
					<a class={link} href="https://ui.human-kit.com">human-kit ui</a>. The look is a file of
					yours.
				</p>
			{/snippet}
			<div class="p-2 [--block:transparent]"><CliCommand args="init" /></div>
			<div class="p-2 [--block:transparent]"><CliCommand args="add button dialog select" /></div>
			<div class="p-2 [--block:transparent]">
				<CodeBlock code={usage} label="A part, used" lang="svelte" />
			</div>
		</Note>

		<!-- Every part, by group, on the columns of the notes. -->
		<section
			id="parts"
			class="border-line grid scroll-mt-6 gap-x-8 gap-y-8 border-t py-14 sm:py-20 lg:grid-cols-12"
		>
			<div class="lg:col-span-5">
				<p class={eyebrow}>Index</p>
				<h2 class="font-display mt-4 text-[2rem] leading-[1.1] tracking-[-0.01em] sm:text-[2.5rem]">
					All {total} <i>parts</i>
				</h2>
				<p class="text-ink-muted mt-4 max-w-[23rem] text-[0.9375rem] leading-[1.65]">
					Each with its demos, its code and its props.
				</p>
			</div>
			<div class="columns-2 gap-x-8 sm:columns-3 lg:col-span-7">
				{#each groups as group (group.label)}
					<div class="mb-8 break-inside-avoid">
						<h3 class="text-small text-ink-subtle border-line border-b pb-2">{group.label}</h3>
						<ul class="text-body mt-1.5">
							{#each group.items as item (item.href)}
								<li>
									<a
										href={item.href}
										class="text-ink-muted hover:text-ink focus-visible:shadow-focus transition-ink block rounded-sm py-[3px] outline-hidden"
									>
										{item.title}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</section>
	</main>

	<footer
		class="border-line text-small text-ink-muted mx-3 flex max-w-[1096px] flex-wrap items-center justify-between gap-x-12 gap-y-4 border-t py-8 min-[1144px]:mx-auto"
	>
		<p>
			Free under the MIT licence.
			<a class="hover:text-ink underline underline-offset-4" href={resolve('/docs/installation')}
				>Docs</a
			>,
			<a class="hover:text-ink underline underline-offset-4" href="https://ui.human-kit.com"
				>human-kit ui</a
			>,
			<a
				class="hover:text-ink underline underline-offset-4"
				href="https://github.com/human-kit/design">GitHub</a
			>.
		</p>
		<a
			href="https://human-kit.com"
			class="focus-visible:shadow-focus flex items-center gap-2.5 rounded-sm outline-hidden"
		>
			A product of <FamilyLogo class="text-ink h-[1.125rem] w-auto" />
			<span class="sr-only">human-kit</span>
		</a>
	</footer>
</div>
