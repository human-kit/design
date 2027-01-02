<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Snowflake from '@lucide/svelte/icons/snowflake';
	import Dna from '@lucide/svelte/icons/dna';
	import Users from '@lucide/svelte/icons/users';
	import Microscope from '@lucide/svelte/icons/microscope';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import * as Button from '@registry/ui/button';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Sparkle from '@lucide/svelte/icons/flower-2';

	const slots = [
		['Lucía Fernández', 'First visit', 'Thu 8:30'],
		['Martín Sosa', 'Egg freezing', 'Thu 11:15'],
		['Julieta Acosta', 'FIV follow-up', 'Fri 9:00']
	];
</script>

<div class="text-body text-ink flex w-full max-w-3xl flex-col gap-8 text-left">
	<header class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<a class="flex items-center gap-2 py-1 font-semibold" href="#home">
			<span class="bg-ink text-surface grid size-7 place-items-center rounded-lg">
				<Sparkle class="size-4" aria-hidden="true" />
			</span>
			Aurora
		</a>
		<NavigationMenu.Root aria-label="Clinic">
			<NavigationMenu.List>
				<NavigationMenu.Item>
					<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
					<NavigationMenu.Content class="w-[30rem]">
						<div class="grid gap-1 sm:grid-cols-[11rem_1fr]">
							<NavigationMenu.Link
								href="#first-visit"
								featured
								description="45 minutes, in Rosario or online."
							>
								{#snippet media()}
									<!-- A blastocyst, day five: drawn in the theme's tones, so it turns with the dark. -->
									<span
										class="corner-control mb-auto block h-24 overflow-hidden rounded-[calc(var(--control-radius,0.5rem)-2px)] bg-[linear-gradient(135deg,var(--tone-violet-soft),var(--tone-pink-soft)_55%,var(--tone-amber-soft))]"
									>
										<svg
											viewBox="0 0 160 96"
											preserveAspectRatio="xMidYMid meet"
											class="size-full"
											aria-hidden="true"
										>
											<circle
												cx="80"
												cy="48"
												r="40"
												fill="var(--tone-violet-solid)"
												opacity="0.12"
											/>
											<circle
												cx="80"
												cy="48"
												r="34"
												fill="none"
												stroke="var(--tone-violet-solid)"
												stroke-width="3"
												opacity="0.45"
											/>
											<g fill="var(--tone-pink-solid)">
												<circle cx="92" cy="40" r="13" opacity="0.55" />
												<circle cx="84" cy="56" r="10" opacity="0.4" />
												<circle cx="99" cy="54" r="7" opacity="0.6" />
											</g>
											<g
												fill="none"
												stroke="var(--tone-violet-solid)"
												stroke-width="1.5"
												opacity="0.5"
											>
												<circle cx="62" cy="36" r="9" />
												<circle cx="58" cy="55" r="11" />
												<circle cx="73" cy="70" r="7" />
												<circle cx="76" cy="27" r="7" />
											</g>
										</svg>
									</span>
								{/snippet}
								First visit
							</NavigationMenu.Link>
							<div class="flex flex-col gap-px">
								<NavigationMenu.Link
									href="#fiv"
									icon={FlaskConical}
									description="In vitro fertilisation"
								>
									FIV
								</NavigationMenu.Link>
								<NavigationMenu.Link href="#iui" icon={Dna} description="Intrauterine insemination">
									Insemination
								</NavigationMenu.Link>
								<NavigationMenu.Link
									href="#eggs"
									icon={Snowflake}
									description="Keep your eggs for later"
								>
									Egg freezing
								</NavigationMenu.Link>
							</div>
						</div>
					</NavigationMenu.Content>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
					<NavigationMenu.Content>
						<NavigationMenu.Link href="#team" icon={Users} description="Eleven doctors, two shifts">
							Team
						</NavigationMenu.Link>
						<NavigationMenu.Link href="#laboratory" icon={Microscope} description="Open every day">
							Laboratory
						</NavigationMenu.Link>
						<NavigationMenu.Link href="#visit" icon={MapPin} description="Córdoba 1452, Rosario">
							Find us
						</NavigationMenu.Link>
					</NavigationMenu.Content>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link>
				</NavigationMenu.Item>
			</NavigationMenu.List>
		</NavigationMenu.Root>
	</header>

	<section class="flex flex-col gap-3 pt-4 sm:pt-10">
		<p class="text-small text-ink-muted">Fertility clinic in Rosario</p>
		<p class="max-w-lg text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
			Time is yours to choose.
		</p>
		<p class="text-ink-muted max-w-md">
			A first visit, the laboratory and every follow-up in one place, with the same team from start
			to finish.
		</p>
		<div class="flex gap-2 pt-2">
			<Button.Root size="lg">Book a visit<ArrowRight /></Button.Root>
			<Button.Root size="lg" variant="filled">See fees</Button.Root>
		</div>
	</section>

	<section class="flex flex-col gap-2">
		<p class="font-semibold">Next free slots</p>
		<ul class="bg-surface divide-line divide-y rounded-xl shadow-sm">
			{#each slots as [name, kind, when] (name)}
				<li class="flex items-center justify-between gap-3 px-3 py-2.5">
					<span class="min-w-0">
						<span class="block truncate">{name}</span>
						<span class="text-small text-ink-muted block">{kind}</span>
					</span>
					<span class="text-ink-muted tabular-nums">{when}</span>
				</li>
			{/each}
		</ul>
	</section>
</div>
