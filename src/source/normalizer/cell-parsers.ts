import { type CellContext, type CellParser, OMIT } from "./types.js";

export function stringCell(raw: string): string {
	return raw.trim();
}

export function numberCell(raw: string, _context: CellContext): number {
	const value = raw.trim();

	if (value === "") {
		throw new Error("Expected a number, received an empty cell.");
	}

	// Accept ordinary decimal and scientific notation.
	if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) {
		throw new Error(`Invalid number: "${value}".`);
	}

	const parsed = Number(value);

	if (!Number.isFinite(parsed)) {
		throw new Error(`Number is outside the supported range: "${value}".`);
	}

	return parsed;
}

export function booleanCell(raw: string, _context: CellContext): boolean {
	switch (raw.trim().toUpperCase()) {
		case "TRUE":
			return true;
		case "FALSE":
			return false;
		default:
			throw new Error(`Expected TRUE or FALSE, received "${raw}".`);
	}
}

export function jsonArrayCell(raw: string, _context: CellContext): unknown {
	const value = raw.trim();

	if (value === "") {
		throw new Error("Expected a JSON array, received an empty cell.");
	}

	let parsed: unknown;

	try {
		parsed = JSON.parse(value);
	} catch (error) {
		throw new Error(
			"Invalid JSON: " +
				(error instanceof Error ? error.message : String(error)),
			{ cause: error },
		);
	}

	if (!Array.isArray(parsed)) {
		throw new Error("Expected a JSON array.");
	}

	return parsed;
}

export function optionalCell(parser: CellParser): CellParser {
	return (raw, context) => {
		if (raw.trim() === "") {
			return OMIT;
		}

		return parser(raw, context);
	};
}
