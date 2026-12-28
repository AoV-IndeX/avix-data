import type { DatasetStore } from "./pipeline-store.js";

export type DatasetValidationIssue = {
	table: string;
	rowIndex: number;
	fields: string[];
	message: string;
};

export type DatasetValidationResult = {
	valid: boolean;
	issueCount: number;
	issues: DatasetValidationIssue[];
};

type PrimaryKeyResult =
	| {
			success: true;
			key: string;
	  }
	| {
			success: false;
			message: string;
	  };

function createPrimaryKey(
	row: Record<string, unknown>,
	fields: string[],
): PrimaryKeyResult {
	const values: (string | number)[] = [];

	for (const field of fields) {
		if (!Object.hasOwn(row, field)) {
			return {
				success: false,
				message: `Missing primary-key field "${field}".`,
			};
		}

		const value = row[field];

		if (typeof value === "string") {
			if (value.trim().length === 0) {
				return {
					success: false,
					message: `Primary-key field "${field}" is empty.`,
				};
			}

			values.push(value);
			continue;
		}

		if (typeof value === "number" && Number.isFinite(value)) {
			values.push(value);
			continue;
		}

		return {
			success: false,
			message:
				`Primary-key field "${field}" must be a non-empty string ` +
				"or finite number.",
		};
	}

	return {
		success: true,
		key: JSON.stringify(values),
	};
}

export function validateDataset(
	dataset: DatasetStore,
): DatasetValidationResult {
	const issues: DatasetValidationIssue[] = [];

	for (const [table, datasetTable] of dataset.tables) {
		const { primaryKey } = datasetTable.manifest;
		const seenKeys = new Map<string, number>();

		for (const [index, row] of datasetTable.rows.entries()) {
			// One-based position in the assembled table.
			const rowIndex = index + 1;
			const result = createPrimaryKey(row, primaryKey);

			if (!result.success) {
				issues.push({
					table,
					rowIndex,
					fields: primaryKey,
					message: result.message,
				});
				continue;
			}

			const firstRowIndex = seenKeys.get(result.key);

			if (firstRowIndex !== undefined) {
				issues.push({
					table,
					rowIndex,
					fields: primaryKey,
					message: `Duplicate primary key; first found at row ${firstRowIndex}.`,
				});
				continue;
			}

			seenKeys.set(result.key, rowIndex);
		}
	}

	return {
		valid: issues.length === 0,
		issueCount: issues.length,
		issues,
	};
}
