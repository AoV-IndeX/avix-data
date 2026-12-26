import type { z } from "zod";

import type { NormalizationRules, ParsedTsvRow } from "./types.js";

import { OMIT } from "./types.js";

export function normalizeRow<S extends z.ZodType>(
	row: ParsedTsvRow,
	table: string,
	schema: S,
	rules: NormalizationRules,
): z.output<S> {
	const normalized: Record<string, unknown> = {};

	for (const [field, rule] of Object.entries(rules)) {
		const raw = row.values[rule.column];

		if (raw === undefined) {
			throw new Error(
				`[normalize] ${table}, row ${row.rowNumber}: ` +
					`Missing source column "${rule.column}".`,
			);
		}

		const context = {
			table,
			rowNumber: row.rowNumber,
			column: rule.column,
		};

		try {
			const value = rule.parse(raw, context);
			const target = rule.target;

			if (target !== undefined) {
				normalized[target] ??= {};
				const nested = normalized[target] as Record<string, unknown>;

				if (value !== OMIT) {
					nested[field] = value;
				}
			} else if (value !== OMIT) {
				normalized[field] = value;
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);

			throw new Error(
				`[normalize] ${table}, row ${row.rowNumber}, ` +
					`column "${rule.column}": ${message}`,
				{ cause: error },
			);
		}
	}

	const result = schema.safeParse(normalized);

	if (!result.success) {
		const details = result.error.issues
			.map((issue) => {
				const path = issue.path.join(".");
				return `${path || "<root>"}: ${issue.message}`;
			})
			.join("; ");

		throw new Error(`[validate] ${table}, row ${row.rowNumber}: ${details}`, {
			cause: result.error,
		});
	}

	return result.data;
}
