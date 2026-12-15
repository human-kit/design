// The code the page shows, also read by its server load, which colours it.
export const config = `{
	"registry": "https://design.human-kit.com/r",
	"css": "src/app.css",
	"font": true,
	"aliases": {
		"lib": "$lib",
		"ui": "$lib/components/ui"
	}
}`;

export const usage = `<script lang="ts">
	import * as Button from '$lib/components/ui/button';
</script>

<Button.Root variant="outline">Save</Button.Root>`;

export const subpathImports = `"imports": {
	"#lib": "./src/lib/index.js",
	"#lib/*": ["./src/lib/*", "./src/lib/*.js", "./src/lib/*/index.js"]
}`;

export const subpathUsage = `<script lang="ts">
	import * as Button from '#lib/components/ui/button';
	import { provideLabels } from '#lib/labels';
</script>`;

export const ownFont = `@import 'tailwindcss';
@import './human-kit-theme.css';
@import '@fontsource-variable/inter';

@theme inline {
	--font-sans: 'Inter Variable', ui-sans-serif, system-ui, sans-serif;
}`;

export const recipeUsage = `<script lang="ts">
	import { searchFieldVariants } from '$lib/components/ui/search-field/search-field-variants';

	const styles = searchFieldVariants({ size: 'sm' });
</script>

<div class={styles.root()}>…</div>`;

// The same tag as the touch guide's.
export { viewport } from '../touch/snippets';
