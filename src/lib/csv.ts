// Turns rows of text into a CSV file that spreadsheets open correctly.

export function toCsv(rows: string[][]): string {
	return rows.map((row) => row.map(csvField).join(',')).join('\r\n') + '\r\n';
}

// Quote a field when it holds a comma, a quote or a line break, and double any quotes.
// A leading = + - or @ gets a ' in front, so a spreadsheet never runs a name as a formula.
function csvField(value: string): string {
	let field = value;
	if (/^[=+\-@]/.test(field)) field = `'${field}`;
	if (/[",\r\n]/.test(field)) field = `"${field.replaceAll('"', '""')}"`;
	return field;
}
