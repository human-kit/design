<script lang="ts">
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import * as DatePicker from '@registry/ui/date-picker';
</script>

<!-- The order of the day, the month and the year, and the calendar behind the button, follow
     the locale. -->
<div class="flex flex-wrap items-center justify-center gap-4">
	<LocaleProvider locale="en-US">
		<DatePicker.Root aria-label="Appointment day" defaultValue="2026-11-20" class="w-40" />
	</LocaleProvider>
	<LocaleProvider locale="es-CO">
		<DatePicker.Root aria-label="Día de la cita" defaultValue="2026-11-20" class="w-40" />
	</LocaleProvider>
	<LocaleProvider locale="ja-JP">
		<DatePicker.Root aria-label="予約日" defaultValue="2026-11-20" class="w-40" />
	</LocaleProvider>
</div>
