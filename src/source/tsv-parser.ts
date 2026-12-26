import type { ParsedTsv } from "./normalizer/types.js";

export function parseTsv(raw: string): ParsedTsv {
	const lines = raw.split(/\r?\n/);

	const headerLine = lines[0];

	if (headerLine === undefined || headerLine.trim() === "") {
		throw new Error("[parse] TSV is empty or has no header row.");
	}

	const headers = headerLine.split("\t").map((header) => header.trim());

	if (headers.some((header) => header === "")) {
		throw new Error("[parse] TSV contains an empty header.");
	}

	const uniqueHeaders = new Set(headers);

	if (uniqueHeaders.size !== headers.length) {
		throw new Error("[parse] TSV contains duplicate headers.");
	}

	const rows: ParsedTsv["rows"] = [];

	for (const [index, line] of lines.slice(1).entries()) {
		const rowNumber = index + 2;

		// Ignore completely blank spreadsheet rows.
		if (line === "") {
			continue;
		}

		const cells = line.split("\t").map((cell) => cell.trim());

		if (cells.length > headers.length) {
			throw new Error(
				`[parse] Row ${rowNumber} has ${cells.length} cells, ` +
					`expected at most ${headers.length}.`,
			);
		}

		const values: Record<string, string> = {};

		for (const [columnIndex, header] of headers.entries()) {
			values[header] = cells[columnIndex] ?? "";
		}

		rows.push({ rowNumber, values });
	}

	return { headers, rows };
}
