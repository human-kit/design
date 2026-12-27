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

	// The halves are two boxes: a cut in a Hebrew or Arabic word draws it in two pieces.
	it('takes a Hebrew or Arabic word whole into the tail', () => {
		expect(splitMiddle('scan (final) - תוצאות v2.pdf')).toEqual({
			head: 'scan (final) - ',
			tail: 'תוצאות v2.pdf'
		});
		expect(splitMiddle('תוצאות בדיקות הדם של המטופלים.pdf')).toEqual({
			head: 'תוצאות בדיקות הדם של ',
			tail: 'המטופלים.pdf'
		});
		expect(splitMiddle('نتائج تحاليل الدم في المستشفى.pdf')).toEqual({
			head: 'نتائج تحاليل الدم في ',
			tail: 'المستشفى.pdf'
		});
	});

	it('cuts at the extension when the word is too long for the tail, or is the whole stem', () => {
		const long = 'א'.repeat(30);
		expect(splitMiddle(`דוח ${long}.pdf`)).toEqual({ head: `דוח ${long}`, tail: '.pdf' });
		expect(splitMiddle('המטופלים.pdf')).toEqual({ head: 'המטופלים', tail: '.pdf' });
		expect(splitMiddle(long)).toEqual({ head: long, tail: '' });
	});

	it('holds a word of 14 letters whole, and no longer: a narrow row must hold the tail', () => {
		const stem = (length: number) => `דוח ${'ש'.repeat(length)}`;
		expect(splitMiddle(`${stem(14)}.pdf`).tail).toBe(`${'ש'.repeat(14)}.pdf`);
		expect(splitMiddle(`${stem(15)}.pdf`)).toEqual({ head: stem(15), tail: '.pdf' });
	});

	// A run against the direction of the name changes the places of its two parts when cut.
	it('does not cut a run that reads against the direction of the name', () => {
		expect(splitMiddle('scan תוצאות בדיקה.pdf')).toEqual({
			head: 'scan ',
			tail: 'תוצאות בדיקה.pdf'
		});
		expect(splitMiddle('דוח scanned.pdf')).toEqual({ head: 'דוח ', tail: 'scanned.pdf' });
		expect(splitMiddle('תוצאות-20261231.pdf')).toEqual({ head: 'תוצאות-', tail: '20261231.pdf' });
	});

	// The extension alone in the tail would be drawn apart from the words that it ends.
	it('does not split when the extension is in one run with the end of the stem', () => {
		for (const name of ['דוח version 2 final.pdf', 'דוח the quarterly report.pdf'])
			expect(splitMiddle(name)).toEqual({ head: name, tail: '' });
	});

	// Digits after a Hebrew or Arabic word are ordered with it, also in a Latin name.
	it('takes a number with the Hebrew or Arabic word before it', () => {
		expect(splitMiddle('report תוצאות 2026.pdf')).toEqual({
			head: 'report ',
			tail: 'תוצאות 2026.pdf'
		});
		expect(splitMiddle('invoice فاتورة 12-27.pdf')).toEqual({
			head: 'invoice ',
			tail: 'فاتورة 12-27.pdf'
		});
		expect(splitMiddle('report תוצאות 20261231.pdf')).toEqual({
			head: 'report תוצאות 20261231',
			tail: '.pdf'
		});
		expect(splitMiddle('report final 20261231.pdf').tail).toBe('261231.pdf');
	});

	// A date after Arabic reads right to left: cut from its word, it would read left to right.
	it('does not take a number away from the Arabic word that orders it', () => {
		expect(splitMiddle('ملف فاتورة 12-27.pdf')).toEqual({
			head: 'ملف ',
			tail: 'فاتورة 12-27.pdf'
		});
		expect(splitMiddle('فاتورة 2026-12-27.pdf')).toEqual({
			head: 'فاتورة 2026-12-27',
			tail: '.pdf'
		});
	});

	// In a Hebrew name a number is a run of its own: a cut beside it keeps the order.
	it('cuts beside a number that stands apart in a Hebrew name', () => {
		expect(splitMiddle('דוח 12 final.pdf')).toEqual({ head: 'דוח 12', tail: ' final.pdf' });
		expect(splitMiddle('דוח 1234567890123456.pdf')).toEqual({
			head: 'דוח 1234567890123456',
			tail: '.pdf'
		});
	});

	// The two brackets of a pair take their direction together, and a sign takes its number's.
	it('keeps a pair of brackets, and a number with its sign, in one half', () => {
		expect(splitMiddle('ה (final).pdf')).toEqual({ head: 'ה ', tail: '(final).pdf' });
		expect(splitMiddle('דוח 50% done.pdf')).toEqual({ head: 'דוח ', tail: '50% done.pdf' });
		expect(splitMiddle('דוח #123456.pdf')).toEqual({ head: 'דוח ', tail: '#123456.pdf' });
	});

	it('leaves the cut where it was in a Latin name with a Hebrew word far from it', () => {
		expect(splitMiddle('contract תוצאות for the month of August.pdf')).toEqual({
			head: 'contract תוצאות for the month of ',
			tail: 'August.pdf'
		});
	});

	it('loses nothing at the join', () => {
		for (const name of ['Informe  final de Tucumán.docx', 'a', '', 'archivo.', 'x.y.z'])
			expect(joined(name)).toBe(name);
	});
});
