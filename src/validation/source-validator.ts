import { normalizationRegistry } from "../registry/normalization-registry.js";
import { fetchTsv } from "../source/fetcher.js";
import { parseTsv } from "../source/tsv-parser.js";
import type { ValidationSource } from "./source-loader.js";
import type {
	TableValidationData,
	TableValidationResult,
} from "./validate-table.js";
import { validateTable } from "./validate-table.js";

export type LoadedSourceTable = {
	source: ValidationSource;
	validation: TableValidationData;
};

function validateHeaders(
	source: ValidationSource,
	actualHeaders: string[],
): void {
	const expectedHeaders = source.manifest.headers;

	const matches =
		expectedHeaders.length === actualHeaders.length &&
		expectedHeaders.every((header, index) => header === actualHeaders[index]);

	if (!matches) {
		throw new Error(
			`[source-validator] Header mismatch in "${source.manifest.table}".\n` +
				`Expected: ${expectedHeaders.join(", ")}\n` +
				`Actual: ${actualHeaders.join(", ")}`,
		);
	}
}

export async function loadSourceTables(
	sources: ValidationSource[],
): Promise<LoadedSourceTable[]> {
	const results: LoadedSourceTable[] = [];

	for (const source of sources) {
		const { table, gid } = source.manifest;
		const definition = normalizationRegistry[table];

		if (!definition) {
			throw new Error(
				`[source-validator] No normalization registration found for "${table}".`,
			);
		}

		let raw: string;

		try {
			raw = await fetchTsv(source.url, source.workbookName, table);
		} catch (error) {
			throw new Error(
				`[source-validator] Failed to fetch "${table}" ` +
					`(workbook "${source.workbookName}", gid "${gid}").`,
				{ cause: error },
			);
		}

		let parsed: ReturnType<typeof parseTsv>;

		try {
			parsed = parseTsv(raw);
		} catch (error) {
			throw new Error(`[source-validator] Failed to parse "${table}".`, {
				cause: error,
			});
		}

		validateHeaders(source, parsed.headers);

		results.push({
			source,
			validation: validateTable(table, parsed, definition),
		});
	}

	return results;
}

export async function validateSourceTables(
	sources: ValidationSource[],
): Promise<TableValidationResult[]> {
	const loaded = await loadSourceTables(sources);

	return loaded.map(({ validation }) => ({
		table: validation.table,
		rowCount: validation.rowCount,
		validCount: validation.validCount,
		invalidCount: validation.invalidCount,
		issues: validation.issues,
	}));
}
