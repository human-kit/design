<!--
	What the glass stands on, fixed behind the page and static, so it costs nothing per frame. A
	drawn scene with near black, near white and every hue; a dense list of words; or the plain page.
-->
<script lang="ts">
	let { variant }: { variant: 'colour' | 'text' | 'plain' } = $props();

	const patients = [
		['Sofía Giménez', 'Transfer, day 5', 'Palermo'],
		['Valentina Romero', 'Egg retrieval, 09:30', 'Córdoba'],
		['Martina Sosa', 'Ultrasound, follicles', 'Rosario'],
		['Camila Benítez', 'Results to review', 'Belgrano'],
		['Julieta Acosta', 'Consent signed', 'Mendoza'],
		['Agustina Herrera', 'Blood test, estradiol', 'La Plata'],
		['Florencia Molina', 'First visit', 'Salta'],
		['Milagros Quiroga', 'Embryo report ready', 'Neuquén']
	];
	const rows = Array.from({ length: 32 }, (_, index) => patients[index % patients.length]);
</script>

<div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
	{#if variant === 'colour'}
		<svg class="size-full" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice">
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0.3" y2="1">
					<stop offset="0" stop-color="#1e1b6b" />
					<stop offset="0.35" stop-color="#a0307f" />
					<stop offset="0.62" stop-color="#f4623a" />
					<stop offset="1" stop-color="#ffd166" />
				</linearGradient>
				<linearGradient id="sea" x1="0" y1="0" x2="0.4" y2="1">
					<stop offset="0" stop-color="#14b8a6" />
					<stop offset="0.6" stop-color="#2563eb" />
					<stop offset="1" stop-color="#312e81" />
				</linearGradient>
			</defs>
			<rect width="400" height="860" fill="url(#sky)" />
			<circle cx="292" cy="250" r="78" fill="#fff6d6" />
			<circle cx="70" cy="330" r="46" fill="#ff8fab" />
			<path d="M0 430 90 340l62 58 74-108 84 112 90-52v150H0Z" fill="#5b2a6e" />
			<path d="M0 500 70 432l88 70 96-96 68 72 78-46v90H0Z" fill="#171233" />
			<rect y="498" width="400" height="362" fill="url(#sea)" />
			<path d="M24 540h120M190 566h180M60 604h90M236 640h130" stroke="#fff" stroke-width="9" />
			<circle cx="104" cy="716" r="70" fill="#facc15" />
			<circle cx="318" cy="742" r="92" fill="#f43f5e" />
			<circle cx="236" cy="668" r="34" fill="#fff" />
			<path d="M0 786c70-40 130 20 208-8s130-6 192-26v108H0Z" fill="#0c0a1d" />
			<path d="M20 640l60-20 20 62-66 8Z" fill="#22c55e" />
			<text x="22" y="236" fill="#fff" font-size="54" font-weight="700">Bariloche</text>
		</svg>
	{:else if variant === 'text'}
		<div class="bg-surface text-ink text-body h-full">
			{#each rows as [name, note, place], index (index)}
				<div class="border-line flex items-center gap-2 border-b px-4 py-1.5">
					<span
						class="size-6 shrink-0 rounded-full"
						style:background="oklch(0.65 0.16 {(index * 47) % 360})"
					></span>
					<span class="shrink-0 font-semibold">{name}</span>
					<span class="min-w-0 flex-1 truncate">{note} · {place} · {place} · {note}</span>
					<span class="bg-ink text-surface rounded px-1.5 text-xs">{8 + (index % 11)}:30</span>
				</div>
			{/each}
		</div>
	{:else}
		<div class="bg-canvas h-full"></div>
	{/if}
</div>
