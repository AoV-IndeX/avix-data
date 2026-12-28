import type { WorkbookConfig } from "../config/workbooks.js";
import { loadValidationSources } from "../validation/source-loader.js";
import { loadSourceTables } from "../validation/source-validator.js";
import { createPipelineStore, type PipelineStore } from "./pipeline-store.js";

export type LoadCompilerStoreOptions = {
	workbooks?: readonly WorkbookConfig[];
	onlyTables?: readonly string[];
};

export async function loadCompilerStore(
	options: LoadCompilerStoreOptions = {},
): Promise<PipelineStore> {
	const sources = await loadValidationSources(options);
	const loadedTables = await loadSourceTables(sources);

	const invalidTables = loadedTables.filter(
		({ validation }) => validation.invalidCount > 0,
	);

	if (invalidTables.length > 0) {
		const details = invalidTables
			.map(({ validation }) => {
				const issues = validation.issues
					.map((issue) => `  Row ${issue.rowNumber}: ${issue.message}`)
					.join("\n");

				return (
					`- ${validation.table}: ` +
					`${validation.invalidCount}/${validation.rowCount} invalid rows\n` +
					issues
				);
			})
			.join("\n");

		throw new Error(
			`[compiler] Source validation failed. Compilation aborted.\n${details}`,
		);
	}

	return createPipelineStore(loadedTables);
}
