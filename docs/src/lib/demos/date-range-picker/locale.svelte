<script lang="ts">
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
</script>

<!-- Both ends are written as the locale writes a date, and the calendars follow it too. -->
<div class="flex flex-wrap items-center justify-center gap-4">
	<LocaleProvider locale="en-US">
		<DateRangePicker.Root
			aria-label="Treatment dates"
			defaultValue={{ start: '2026-11-10', end: '2026-11-19' }}
			class="w-64"
		/>
	</LocaleProvider>
	<LocaleProvider locale="es-CO">
		<DateRangePicker.Root
			aria-label="Fechas del tratamiento"
			defaultValue={{ start: '2026-11-10', end: '2026-11-19' }}
			class="w-64"
		/>
	</LocaleProvider>
</div>
