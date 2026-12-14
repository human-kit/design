<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { settingsListVariants, type SettingsListVariant } from './settings-list-variants';
	import { setSettingsListContext } from './context';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
		class?: string;
		/** `outline`, `separated`, `filled` or `ghost`. */
		variant?: SettingsListVariant;
	};

	let { variant = 'outline', class: className, children, ...restProps }: Props = $props();

	setSettingsListContext({
		get variant() {
			return variant;
		}
	});

	const styles = $derived(settingsListVariants({ variant }));
</script>

<div
	data-settings-list
	data-variant={variant}
	class={styles.root({ class: className })}
	{...restProps}
>
	{@render children?.()}
</div>
