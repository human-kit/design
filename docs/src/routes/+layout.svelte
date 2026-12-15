<script lang="ts">
	// The face of design's large titles. Roboto Serif, the serif of the family, is for its logo.
	import '@fontsource/dm-serif-display/400.css';
	import '@fontsource/dm-serif-display/400-italic.css';
	import '../app.css';
	// The faces of the first screen, inlined in the page. A preload lost the race to the first paint
	// now and then, and the page painted in the stand-ins, then swapped: the title in Georgia, the
	// eyebrow in Consolas. Each is its own family, first in its stack (app.css), thus the file of the
	// same range in the @fontsource family is never fetched.
	// The body face, the latin range of @fontsource-variable/geist as it ships.
	import geistLatin from '../../../registry/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline';
	// The mono (the eyebrow, the outline's numbers, the inline code) and the display face (every
	// page's title, italic; the home's titles, upright) are cut to BASIC below, about half their
	// latin files. Any other character falls to the full @fontsource face. Cut with:
	//   pyftsubset <latin file> --unicodes=<BASIC> --layout-features='*' --flavor=woff2
	// and --no-hinting for DM Serif, set at 28px and more, where hinting is not drawn.
	import geistMono from '$lib/fonts/geist-mono-basic-wght-normal.woff2?inline';
	import serifItalic from '$lib/fonts/dm-serif-display-basic-400-italic.woff2?inline';
	import serifUpright from '$lib/fonts/dm-serif-display-basic-400-normal.woff2?inline';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { ORIGIN } from '$lib/site';

	let { children } = $props();

	// Set once the whole page has hydrated: a page whose scripts threw on load never gets it, and
	// the end-to-end tests of the production build wait for it.
	onMount(() => {
		document.documentElement.dataset.hydrated = '';
	});

	// The range and descriptors of @fontsource-variable/geist's latin face.
	const GEIST_RANGE =
		'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
	// The cut of the mono and the display face: ASCII, the letters and marks of Spanish (the demos'
	// names are, and the code shows them), the no-break space, the middle dot, the dashes, the
	// curly quotes, the ellipsis and the minus sign.
	const BASIC =
		'U+0020-007E,U+00A0-00A1,U+00B7,U+00BF,U+00C1,U+00C9,U+00CD,U+00D1,U+00D3,U+00DA,U+00DC,U+00E1,U+00E9,U+00ED,U+00F1,U+00F3,U+00FA,U+00FC,U+2013-2014,U+2018-2019,U+201C-201D,U+2026,U+2212';

	// [family, file, range, style, weight, display]. The display face blocks: without JS (below),
	// a title invisible for a moment beats a title in Georgia.
	const FACES = [
		['Geist Latin Inline', geistLatin, GEIST_RANGE, 'normal', '100 900', 'swap'],
		['Geist Mono Latin Inline', geistMono, BASIC, 'normal', '100 900', 'swap'],
		['DM Serif Display Inline', serifItalic, BASIC, 'italic', '400', 'block'],
		['DM Serif Display Inline', serifUpright, BASIC, 'normal', '400', 'block']
	];

	// Only the home sets the display face upright: the other pages leave its face out.
	const faces = $derived(
		FACES.filter(([, file]) => file !== serifUpright || page.route.id === '/')
			.map(
				([family, file, range, style, weight, display]) =>
					`@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:${display};src:url(${file}) format('woff2');unicode-range:${range}}`
			)
			.join('')
	);

	// A face in a data URL is not ready as the CSS is parsed: Chrome starts it at the first layout
	// that needs it and decodes it in a task of its own, thus on a busy main thread (a slow phone)
	// the first paint drew the title in its stand-in, or not at all under 'block'. A FontFace built
	// from bytes is decoded as it is built, thus this script, run as the head is parsed, adds the
	// same faces from the rules above, ready before the first layout. They are added after the
	// rules, thus they are the ones matched; without JS the rules load as before.
	const LOAD =
		`<script>try{for(const r of document.currentScript.previousElementSibling.sheet.cssRules){const s=r.style,b=atob(s.getPropertyValue('src').match(/base64,([^")]+)/)[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);document.fonts.add(new FontFace(s.getPropertyValue('font-family').replace(/["']/g,''),a,{style:s.getPropertyValue('font-style'),weight:s.getPropertyValue('font-weight'),unicodeRange:s.getPropertyValue('unicode-range'),display:s.getPropertyValue('font-display')}))}}catch{}</` +
		'script>';
</script>

<a
	href="#main"
	class="bg-primary text-on-primary sr-only z-50 rounded-md px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
>
	Skip to the content
</a>

<!-- The tags every page shares. Each page writes its own title and description. -->
<svelte:head>
	<link rel="canonical" href="{ORIGIN}{page.url.pathname}" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="human-kit design" />
	<meta property="og:url" content="{ORIGIN}{page.url.pathname}" />
	<meta property="og:image" content="{ORIGIN}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@humankit_" />
	<meta name="twitter:image" content="{ORIGIN}/og.png" />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own faces, built from files of the repo -->
	{@html `<style>${faces}</style>${LOAD}`}
</svelte:head>

{@render children()}
