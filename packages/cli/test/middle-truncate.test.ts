import { describe, expect, it } from 'vitest';
import { splitMiddle } from '../../../registry/src/lib/middle-truncate.ts';

// The split behind the kit's middle truncation: the tail keeps the stem's last characters and the
// extension, the head takes the rest and is the only part that shrinks.

const joined = (name: string) => {
	const { head, tail } = splitMiddle(name);
	return head + tail;
};

describe('splitMiddle', () => {
	it('keeps the last six characters of the stem and the extension in the tail', () => {
		expect(splitMiddle('1797288114184154961998410336580.jpg')).toEqual({
			head: '1797288114184154961998410',
			tail: '336580.jpg'
		});
	});

	it('puts a short name whole in the tail', () => {
		expect(splitMiddle('dni.pdf')).toEqual({ head: '', tail: 'dni.pdf' });
		expect(splitMiddle('receta.pdf')).toEqual({ head: '', tail: 'receta.pdf' });
	});

	it('cuts a name without an extension before its last six characters', () => {
		expect(splitMiddle('ecografia-hospital-italiano')).toEqual({
			head: 'ecografia-hospital-it',
			tail: 'aliano'
		});
	});

	it('takes a dotfile as a name, not an extension', () => {
		expect(splitMiddle('.env')).toEqual({ head: '', tail: '.env' });
		expect(splitMiddle('.env.produccion-buenos-aires')).toEqual({
			head: '.env.produccion-buenos',
			tail: '-aires'
		});
	});

	it('keeps only the last extension, the stem keeping the rest in sight', () => {
		expect(splitMiddle('historia-clinica-rosario.tar.gz')).toEqual({
			head: 'historia-clinica-rosar',
			tail: 'io.tar.gz'
		});
	});

	it('does not take a long run after the last dot for an extension', () => {
		expect(splitMiddle('notas.sobre la consulta en Cordoba')).toEqual({
			head: 'notas.sobre la consulta en C',
			tail: 'ordoba'
		});
	});

	it('never splits an emoji or an accented letter', () => {
		const family = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}';
		const { head, tail } = splitMiddle(`análisis-${family}-ñandú-Mendoza.png`);
		expect(tail).toBe('endoza.png');
		expect(head).toBe(`análisis-${family}-ñandú-M`);
		expect(splitMiddle(`${family}${family}ñandú.jpg`)).toEqual({
			head: family,
			tail: `${family}ñandú.jpg`
		});
		// A decomposed accent stays on its letter.
		const decomposed = 'cardiologi\u0301a-La-Plata-año-2026'.normalize('NFD');
		const split = splitMiddle(decomposed);
		expect(split.head + split.tail).toBe(decomposed);
		expect(/^\p{M}/u.test(split.tail)).toBe(false);
	});

	// Each half is ordered alone: with right-to-left text they can draw unlike the whole name.
	it('keeps only the extension in the tail of a stem that ends in a right-to-left letter', () => {
		for (const stem of [
			'תוצאות בדיקות הדם של המטופלים',
			'نتائج تحاليل الدم في المستشفى',
			'scan תוצאות',
			'המטופלים'
		])
			expect(splitMiddle(`${stem}.pdf`)).toEqual({ head: stem, tail: '.pdf' });
		const long = 'א'.repeat(30);
		expect(splitMiddle(long)).toEqual({ head: long, tail: '' });
	});

	it('does not split a name with right-to-left text whose stem ends in anything else', () => {
		for (const name of [
			'דוח version 2 final.pdf',
			'report תוצאות 20261231.pdf',
			'فاتورة 2026-12-27.pdf',
			'ה (final).pdf',
			'דוח 50% done.pdf',
			'contract תוצאות for the month of August.pdf',
			// Arabic digits read right to left without a letter beside them.
			'report ١٢٣٤٥٦٧٨.pdf'
		])
			expect(splitMiddle(name)).toEqual({ head: name, tail: '' });
	});

	// Alone in the tail, such an extension can draw in another order than at the end of the name.
	it('does not split off an extension that does not start with a left-to-right letter', () => {
		for (const name of [
			'report فاتورة.7z',
			'report דוח.7z',
			'report תוצאות.2026',
			'a دم.דוח',
			'تحاليل.#1'
		])
			expect(splitMiddle(name)).toEqual({ head: name, tail: '' });
		expect(splitMiddle('ecografia-hospital-italiano.3gp').tail).toBe('aliano.3gp');
	});

	it('loses nothing at the join', () => {
		for (const name of [
			'Informe  final de Tucumán.docx',
			'דוח 12.pdf',
			'a',
			'',
			'archivo.',
			'x.y.z'
		])
			expect(joined(name)).toBe(name);
	});
});
