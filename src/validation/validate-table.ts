import { normalizeRow } from "../source/normalizer/normalize-row.js";
import type { ParsedTsv, TableDefinition } from "../source/normalizer/types.js";

export type NormalizedRow = ReturnType<typeof normalizeRow>;

export type TableValidationIssue = {
	rowNumber: number;
	message: string;
};

export type TableValidationResult = {
	table: string;
	rowCount: number;
	validCount: number;
	invalidCount: number;
	issues: TableValidationIssue[];
};

export type TableValidationData = TableValidationResult & {
	rows: NormalizedRow[];
};

export function validateTable(
	table: string,
	parsed: ParsedTsv,
	definition: TableDefinition,
): TableValidationData {
	const issues: TableValidationIssue[] = [];
	const rows: NormalizedRow[] = [];

	for (const row of parsed.rows) {
		try {
			const normalized = normalizeRow(
				row,
				table,
				definition.schema,
				definition.normalization,
			);

			rows.push(normalized);
		} catch (error) {
			issues.push({
				rowNumber: row.rowNumber,
				message: error instanceof Error ? error.message : String(error),
			});
		}
	}

	return {
		table,
		rowCount: parsed.rows.length,
		validCount: rows.length,
		invalidCount: issues.length,
		issues,
		rows,
	};
}
