import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';

describe('toCsv', () => {
	it('joins fields with commas and rows with CRLF', () => {
		expect(toCsv([['a', 'b'], ['1', '2']])).toBe('a,b\r\n1,2\r\n');
	});

	it('quotes fields with commas, quotes and line breaks', () => {
		expect(toCsv([['Ann, B', 'say "hi"', 'two\nlines']])).toBe(
			'"Ann, B","say ""hi""","two\nlines"\r\n'
		);
	});

	it('stops a spreadsheet from running a name as a formula', () => {
		expect(toCsv([['=1+1', '+x', '-y', '@z']])).toBe("'=1+1,'+x,'-y,'@z\r\n");
	});
});
